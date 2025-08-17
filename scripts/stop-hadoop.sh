#!/bin/bash

# DataCorp Hadoop Stop Script
# Stops all Hadoop services

echo "🛑 Stopping DataCorp Hadoop Services"
echo "===================================="

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Set Hadoop environment
export HADOOP_HOME=/opt/hadoop
export HADOOP_CONF_DIR=$HADOOP_HOME/etc/hadoop
export PATH=$PATH:$HADOOP_HOME/bin:$HADOOP_HOME/sbin

# Stop YARN
echo -e "${YELLOW}🧵 Stopping YARN services...${NC}"
$HADOOP_HOME/sbin/stop-yarn.sh

# Stop HDFS
echo -e "${YELLOW}🗃️  Stopping HDFS services...${NC}"
$HADOOP_HOME/sbin/stop-dfs.sh

# Wait for services to stop
sleep 5

# Check if any Hadoop processes are still running
echo -e "${YELLOW}🔍 Checking for remaining processes...${NC}"
REMAINING=$(jps | grep -E "(NameNode|DataNode|ResourceManager|NodeManager|SecondaryNameNode)" | wc -l)

if [ $REMAINING -eq 0 ]; then
    echo -e "${GREEN}✅ All Hadoop services stopped successfully${NC}"
else
    echo -e "${YELLOW}⚠️  Some processes may still be running:${NC}"
    jps | grep -E "(NameNode|DataNode|ResourceManager|NodeManager|SecondaryNameNode)"
    
    echo -e "${YELLOW}🔧 Attempting to force stop remaining processes...${NC}"
    # Force kill any remaining Hadoop processes
    pkill -f "org.apache.hadoop"
    
    sleep 2
    
    STILL_REMAINING=$(jps | grep -E "(NameNode|DataNode|ResourceManager|NodeManager|SecondaryNameNode)" | wc -l)
    if [ $STILL_REMAINING -eq 0 ]; then
        echo -e "${GREEN}✅ All processes stopped${NC}"
    else
        echo -e "${RED}❌ Some processes could not be stopped. Manual intervention may be required.${NC}"
    fi
fi

echo ""
echo -e "${GREEN}🎉 Hadoop services shutdown completed!${NC}"
echo ""
echo "To start services again, run: npm run hadoop:start"
