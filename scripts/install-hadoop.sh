#!/bin/bash

# DataCorp Hadoop Installation Script
# This script installs and configures Hadoop for the DataCorp Big Data solution

set -e  # Exit on any error

echo "🚀 DataCorp Hadoop Installation Script"
echo "======================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
HADOOP_VERSION="3.3.6"
JAVA_VERSION="11"
HADOOP_HOME="/opt/hadoop"
HADOOP_CONF_DIR="$HADOOP_HOME/etc/hadoop"
PROJECT_DIR="$(pwd)"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
check_root() {
    if [[ $EUID -eq 0 ]]; then
        print_error "This script should not be run as root for security reasons"
        print_status "Please run as a regular user with sudo privileges"
        exit 1
    fi
}

# Check system requirements
check_requirements() {
    print_status "Checking system requirements..."
    
    # Check if Linux
    if [[ "$OSTYPE" != "linux-gnu"* ]]; then
        print_error "This script is designed for Linux systems"
        exit 1
    fi
    
    # Check available disk space (at least 5GB)
    available_space=$(df / | awk 'NR==2 {print $4}')
    required_space=5000000  # 5GB in KB
    
    if [[ $available_space -lt $required_space ]]; then
        print_error "Insufficient disk space. At least 5GB required."
        exit 1
    fi
    
    print_success "System requirements check passed"
}

# Install Java if not present
install_java() {
    print_status "Checking Java installation..."
    
    if command -v java &> /dev/null; then
        java_version=$(java -version 2>&1 | awk -F '"' '/version/ {print $2}' | cut -d'.' -f1)
        if [[ $java_version -ge $JAVA_VERSION ]]; then
            print_success "Java $java_version is already installed"
            return
        fi
    fi
    
    print_status "Installing OpenJDK $JAVA_VERSION..."
    
    # Detect package manager and install Java
    if command -v apt-get &> /dev/null; then
        sudo apt-get update
        sudo apt-get install -y openjdk-$JAVA_VERSION-jdk
    elif command -v yum &> /dev/null; then
        sudo yum install -y java-$JAVA_VERSION-openjdk-devel
    elif command -v dnf &> /dev/null; then
        sudo dnf install -y java-$JAVA_VERSION-openjdk-devel
    else
        print_error "Unsupported package manager. Please install Java $JAVA_VERSION manually."
        exit 1
    fi
    
    print_success "Java installed successfully"
}

# Download and install Hadoop
install_hadoop() {
    print_status "Installing Hadoop $HADOOP_VERSION..."
    
    # Create hadoop directory
    sudo mkdir -p $HADOOP_HOME
    
    # Download Hadoop if not already present
    cd /tmp
    HADOOP_TAR="hadoop-$HADOOP_VERSION.tar.gz"
    HADOOP_URL="https://archive.apache.org/dist/hadoop/common/hadoop-$HADOOP_VERSION/$HADOOP_TAR"
    
    if [[ ! -f $HADOOP_TAR ]]; then
        print_status "Downloading Hadoop $HADOOP_VERSION..."
        wget $HADOOP_URL || {
            print_error "Failed to download Hadoop"
            exit 1
        }
    fi
    
    # Extract Hadoop
    print_status "Extracting Hadoop..."
    sudo tar -xzf $HADOOP_TAR -C $HADOOP_HOME --strip-components=1
    
    # Set permissions
    sudo chown -R $USER:$USER $HADOOP_HOME
    
    print_success "Hadoop installed to $HADOOP_HOME"
}

# Configure Hadoop
configure_hadoop() {
    print_status "Configuring Hadoop..."
    
    # Set JAVA_HOME in hadoop-env.sh
    JAVA_HOME_PATH=$(readlink -f /usr/bin/java | sed "s:bin/java::")
    echo "export JAVA_HOME=$JAVA_HOME_PATH" >> $HADOOP_CONF_DIR/hadoop-env.sh
    
    # Configure core-site.xml
    cat > $HADOOP_CONF_DIR/core-site.xml << EOF
<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="configuration.xsl"?>
<configuration>
    <property>
        <name>fs.defaultFS</name>
        <value>hdfs://localhost:9000</value>
    </property>
    <property>
        <name>hadoop.tmp.dir</name>
        <value>$PROJECT_DIR/hadoop/tmp</value>
    </property>
</configuration>
EOF

    # Configure hdfs-site.xml
    cat > $HADOOP_CONF_DIR/hdfs-site.xml << EOF
<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="configuration.xsl"?>
<configuration>
    <property>
        <name>dfs.replication</name>
        <value>1</value>
    </property>
    <property>
        <name>dfs.namenode.name.dir</name>
        <value>file://$PROJECT_DIR/hadoop/namenode</value>
    </property>
    <property>
        <name>dfs.datanode.data.dir</name>
        <value>file://$PROJECT_DIR/hadoop/datanode</value>
    </property>
</configuration>
EOF

    # Configure mapred-site.xml
    cat > $HADOOP_CONF_DIR/mapred-site.xml << EOF
<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="configuration.xsl"?>
<configuration>
    <property>
        <name>mapreduce.framework.name</name>
        <value>yarn</value>
    </property>
    <property>
        <name>mapreduce.application.classpath</name>
        <value>\$HADOOP_MAPRED_HOME/share/hadoop/mapreduce/*:\$HADOOP_MAPRED_HOME/share/hadoop/mapreduce/lib/*</value>
    </property>
</configuration>
EOF

    # Configure yarn-site.xml
    cat > $HADOOP_CONF_DIR/yarn-site.xml << EOF
<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/xsl" href="configuration.xsl"?>
<configuration>
    <property>
        <name>yarn.nodemanager.aux-services</name>
        <value>mapreduce_shuffle</value>
    </property>
    <property>
        <name>yarn.nodemanager.env-whitelist</name>
        <value>JAVA_HOME,HADOOP_COMMON_HOME,HADOOP_HDFS_HOME,HADOOP_CONF_DIR,CLASSPATH_PREPEND_DISTCACHE,HADOOP_YARN_HOME,HADOOP_MAPRED_HOME</value>
    </property>
</configuration>
EOF

    # Create Hadoop directories
    mkdir -p $PROJECT_DIR/hadoop/{tmp,namenode,datanode,logs}
    
    print_success "Hadoop configuration completed"
}

# Setup environment variables
setup_environment() {
    print_status "Setting up environment variables..."
    
    # Add to bashrc if not already present
    if ! grep -q "HADOOP_HOME" ~/.bashrc; then
        cat >> ~/.bashrc << EOF

# Hadoop Environment Variables
export HADOOP_HOME=$HADOOP_HOME
export HADOOP_CONF_DIR=\$HADOOP_HOME/etc/hadoop
export PATH=\$PATH:\$HADOOP_HOME/bin:\$HADOOP_HOME/sbin
export JAVA_HOME=$JAVA_HOME_PATH
EOF
    fi
    
    # Export for current session
    export HADOOP_HOME=$HADOOP_HOME
    export HADOOP_CONF_DIR=$HADOOP_HOME/etc/hadoop
    export PATH=$PATH:$HADOOP_HOME/bin:$HADOOP_HOME/sbin
    
    print_success "Environment variables configured"
}

# Setup SSH keys for Hadoop
setup_ssh() {
    print_status "Setting up SSH for Hadoop..."
    
    # Generate SSH key if it doesn't exist
    if [[ ! -f ~/.ssh/id_rsa ]]; then
        ssh-keygen -t rsa -P '' -f ~/.ssh/id_rsa
    fi
    
    # Add to authorized keys
    cat ~/.ssh/id_rsa.pub >> ~/.ssh/authorized_keys
    chmod 0600 ~/.ssh/authorized_keys
    
    print_success "SSH configuration completed"
}

# Format HDFS namenode
format_namenode() {
    print_status "Formatting HDFS namenode..."
    
    # Source environment
    export HADOOP_HOME=$HADOOP_HOME
    export PATH=$PATH:$HADOOP_HOME/bin
    
    # Format namenode
    $HADOOP_HOME/bin/hdfs namenode -format -force
    
    print_success "HDFS namenode formatted"
}

# Create convenience scripts
create_scripts() {
    print_status "Creating convenience scripts..."
    
    # Start Hadoop script
    cat > $PROJECT_DIR/scripts/start-hadoop.sh << 'EOF'
#!/bin/bash
echo "🚀 Starting Hadoop services..."

# Source environment
export HADOOP_HOME=/opt/hadoop
export PATH=$PATH:$HADOOP_HOME/bin:$HADOOP_HOME/sbin

# Start HDFS
$HADOOP_HOME/sbin/start-dfs.sh

# Start YARN
$HADOOP_HOME/sbin/start-yarn.sh

echo "✅ Hadoop services started"
echo "🌐 NameNode Web UI: http://localhost:9870"
echo "🌐 ResourceManager Web UI: http://localhost:8088"
EOF

    # Stop Hadoop script
    cat > $PROJECT_DIR/scripts/stop-hadoop.sh << 'EOF'
#!/bin/bash
echo "🛑 Stopping Hadoop services..."

# Source environment
export HADOOP_HOME=/opt/hadoop
export PATH=$PATH:$HADOOP_HOME/bin:$HADOOP_HOME/sbin

# Stop YARN
$HADOOP_HOME/sbin/stop-yarn.sh

# Stop HDFS
$HADOOP_HOME/sbin/stop-dfs.sh

echo "✅ Hadoop services stopped"
EOF

    # Make scripts executable
    chmod +x $PROJECT_DIR/scripts/start-hadoop.sh
    chmod +x $PROJECT_DIR/scripts/stop-hadoop.sh
    
    print_success "Convenience scripts created"
}

# Main installation function
main() {
    echo ""
    print_status "Starting Hadoop installation for DataCorp..."
    echo ""
    
    check_root
    check_requirements
    install_java
    install_hadoop
    configure_hadoop
    setup_environment
    setup_ssh
    format_namenode
    create_scripts
    
    echo ""
    print_success "🎉 Hadoop installation completed successfully!"
    echo ""
    echo "Next steps:"
    echo "1. Restart your terminal or run: source ~/.bashrc"
    echo "2. Start Hadoop: npm run hadoop:start"
    echo "3. Check status: npm run hadoop:status"
    echo "4. Access Web UIs:"
    echo "   - NameNode: http://localhost:9870"
    echo "   - ResourceManager: http://localhost:8088"
    echo ""
    print_warning "Please restart your terminal to load the new environment variables"
}

# Run main function
main "$@"
