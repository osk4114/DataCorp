#!/bin/bash

# DataCorp Hadoop Start Script
# Starts all Hadoop services for the DataCorp Big Data platform

echo "🚀 Starting DataCorp Hadoop Services"
echo "===================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Hadoop is installed
if [ ! -d "/opt/hadoop" ]; then
    echo -e "${RED}❌ Hadoop not found. Please run 'npm run install:hadoop' first${NC}"
    exit 1
fi

# Set Hadoop environment
export HADOOP_HOME=/opt/hadoop
export HADOOP_CONF_DIR=$HADOOP_HOME/etc/hadoop
export PATH=$PATH:$HADOOP_HOME/bin:$HADOOP_HOME/sbin

echo -e "${YELLOW}🔧 Setting up environment...${NC}"

# Create logs directory if it doesn't exist
mkdir -p $(pwd)/hadoop/logs

# Start HDFS
echo -e "${YELLOW}🗃️  Starting HDFS services...${NC}"
$HADOOP_HOME/sbin/start-dfs.sh

# Wait a moment for HDFS to start
sleep 5

# Start YARN
echo -e "${YELLOW}🧵 Starting YARN services...${NC}"
$HADOOP_HOME/sbin/start-yarn.sh

# Wait for services to start
sleep 10

# Check if services are running
echo -e "${YELLOW}🔍 Checking service status...${NC}"

# Check NameNode
if curl -s http://localhost:9870 > /dev/null; then
    echo -e "${GREEN}✅ NameNode is running (http://localhost:9870)${NC}"
else
    echo -e "${RED}❌ NameNode is not responding${NC}"
fi

# Check ResourceManager
if curl -s http://localhost:8088 > /dev/null; then
    echo -e "${GREEN}✅ ResourceManager is running (http://localhost:8088)${NC}"
else
    echo -e "${RED}❌ ResourceManager is not responding${NC}"
fi

# Show running Java processes
echo -e "${YELLOW}📋 Hadoop processes:${NC}"
jps | grep -E "(NameNode|DataNode|ResourceManager|NodeManager|SecondaryNameNode)"

echo ""
echo -e "${GREEN}🎉 Hadoop services startup completed!${NC}"
echo ""
echo "Web UIs available at:"
echo "• NameNode Web UI: http://localhost:9870"
echo "• ResourceManager Web UI: http://localhost:8088"
echo "• DataNode Web UI: http://localhost:9864"
echo ""
echo "To stop services, run: npm run hadoop:stop"
