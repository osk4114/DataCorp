/**
 * DataCorp Storage Manager
 * 
 * Manages different storage systems:
 * - Real MongoDB database operations
 * - HDFS simulation for Hadoop integration
 * - Cloud storage integration
 * - Data lifecycle management
 */

const fs = require('fs-extra');
const path = require('path');
const EventEmitter = require('events');
const { MongoClient, ObjectId } = require('mongodb');

class StorageManager extends EventEmitter {
    constructor() {
        super();
        this.storageDir = path.join(process.cwd(), 'data', 'storage');
        this.hdfsDir = path.join(this.storageDir, 'hdfs');
        this.cacheDir = path.join(this.storageDir, 'cache');
        
        // MongoDB configuration
        this.mongoUrl = 'mongodb://localhost:27017';
        this.dbName = 'datacorp';
        this.client = null;
        this.db = null;
        
        this.storageStats = {
            totalSize: 0,
            fileCount: 0,
            collections: {}
        };
        
        this.config = {
            maxFileSize: 100 * 1024 * 1024, // 100MB
            replicationFactor: 3,
            blockSize: 64 * 1024 * 1024, // 64MB blocks
            compressionEnabled: true,
            mongodb: {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            }
        };
    }

    async initialize() {
        console.log('🔄 Initializing Storage Manager...');
        
        // Create storage directories (for HDFS simulation)
        await fs.ensureDir(this.storageDir);
        await fs.ensureDir(this.hdfsDir);
        await fs.ensureDir(this.cacheDir);
        
        // Initialize MongoDB connection
        await this.initializeMongoDB();
        
        // Initialize HDFS simulation
        await this.initializeHDFS();
        
        // Initialize MongoDB collections
        await this.initializeMongoCollections();
        
        // Load storage statistics
        await this.updateStorageStats();
        
        console.log('✅ Storage Manager initialized');
        console.log(`   MongoDB Database: ${this.dbName}`);
        console.log(`   HDFS Directory: ${this.hdfsDir}`);
        console.log(`   Collections: ${Object.keys(this.storageStats.collections).length}`);
    }

    async initializeMongoDB() {
        console.log('🔧 Connecting to MongoDB...');
        
        try {
            this.client = new MongoClient(this.mongoUrl, {
                maxPoolSize: this.config.mongodb.maxPoolSize,
                serverSelectionTimeoutMS: this.config.mongodb.serverSelectionTimeoutMS,
                socketTimeoutMS: this.config.mongodb.socketTimeoutMS,
            });
            
            await this.client.connect();
            this.db = this.client.db(this.dbName);
            
            // Test connection
            await this.db.admin().ping();
            
            console.log('✅ MongoDB connected successfully');
        } catch (error) {
            console.error('❌ MongoDB connection failed:', error.message);
            throw error;
        }
    }

    async initializeMongoCollections() {
        console.log('🔧 Initializing MongoDB collections...');
        
        // Define collections for different data types
        const collections = [
            'customers',
            'transactions', 
            'social_media',
            'iot_sensors',
            'analytics_results'
        ];

        for (const collectionName of collections) {
            // Create collection if it doesn't exist
            const existingCollections = await this.db.listCollections({ name: collectionName }).toArray();
            
            if (existingCollections.length === 0) {
                await this.db.createCollection(collectionName);
                console.log(`   Created collection: ${collectionName}`);
                
                // Create basic indexes for performance
                await this.createCollectionIndexes(collectionName);
            } else {
                console.log(`   Collection exists: ${collectionName}`);
            }
        }

        console.log('✅ MongoDB collections initialized');
    }

    async createCollectionIndexes(collectionName) {
        const collection = this.db.collection(collectionName);
        
        // Create common indexes based on collection type
        switch (collectionName) {
            case 'customers':
                await collection.createIndex({ email: 1 }, { unique: true });
                await collection.createIndex({ customerId: 1 });
                await collection.createIndex({ registrationDate: 1 });
                break;
                
            case 'transactions':
                await collection.createIndex({ customerId: 1 });
                await collection.createIndex({ timestamp: 1 });
                await collection.createIndex({ amount: 1 });
                break;
                
            case 'social_media':
                await collection.createIndex({ platform: 1 });
                await collection.createIndex({ timestamp: 1 });
                await collection.createIndex({ userId: 1 });
                break;
                
            case 'iot_sensors':
                await collection.createIndex({ deviceId: 1 });
                await collection.createIndex({ timestamp: 1 });
                await collection.createIndex({ sensorType: 1 });
                break;
                
            case 'analytics_results':
                await collection.createIndex({ analysisType: 1 });
                await collection.createIndex({ timestamp: 1 });
                break;
        }
    }

    async initializeHDFS() {
        console.log('🔧 Initializing HDFS simulation...');
        
        // Create HDFS directory structure
        const hdfsStructure = [
            'namenode',
            'datanode',
            'user/datacorp/input',
            'user/datacorp/output',
            'user/datacorp/temp',
            'system/metadata'
        ];

        for (const dir of hdfsStructure) {
            await fs.ensureDir(path.join(this.hdfsDir, dir));
        }

        // Create metadata file
        const metadataFile = path.join(this.hdfsDir, 'system/metadata', 'cluster_info.json');
        await fs.writeJson(metadataFile, {
            clusterId: 'datacorp-hdfs-cluster',
            namenode: 'localhost:9000',
            datanodes: ['localhost:50010', 'localhost:50011', 'localhost:50012'],
            replicationFactor: this.config.replicationFactor,
            blockSize: this.config.blockSize,
            initialized: new Date().toISOString()
        }, { spaces: 2 });

        console.log('✅ HDFS simulation initialized');
    }

    async initializeNoSQL() {
        // Legacy method - kept for compatibility
        // MongoDB initialization is now handled by initializeMongoCollections
        console.log('✅ NoSQL (MongoDB) collections ready');
    }

    // MongoDB Operations (replacing file-based NoSQL simulation)
    async insertDocument(collectionName, document) {
        console.log(`📝 Inserting document into ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            
            // Add metadata
            const docWithMetadata = {
                ...document,
                _created: new Date(),
                _updated: new Date()
            };

            const result = await collection.insertOne(docWithMetadata);

            this.emit('documentInserted', { 
                collection: collectionName, 
                docId: result.insertedId 
            });
            
            console.log(`✅ Document inserted with ID: ${result.insertedId}`);
            return result.insertedId;
        } catch (error) {
            console.error(`❌ Failed to insert document into ${collectionName}:`, error.message);
            throw error;
        }
    }

    async insertManyDocuments(collectionName, documents) {
        console.log(`📝 Inserting ${documents.length} documents into ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            
            // Add metadata to all documents
            const docsWithMetadata = documents.map(doc => ({
                ...doc,
                _created: new Date(),
                _updated: new Date()
            }));

            const result = await collection.insertMany(docsWithMetadata);

            this.emit('documentsInserted', { 
                collection: collectionName, 
                count: result.insertedCount 
            });
            
            console.log(`✅ ${result.insertedCount} documents inserted`);
            return result.insertedIds;
        } catch (error) {
            console.error(`❌ Failed to insert documents into ${collectionName}:`, error.message);
            throw error;
        }
    }

    async findDocuments(collectionName, query = {}, options = {}) {
        console.log(`🔍 Finding documents in ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            
            const {
                limit = 1000,
                sort = {},
                projection = {}
            } = options;

            const cursor = collection.find(query, { projection });
            
            if (Object.keys(sort).length > 0) {
                cursor.sort(sort);
            }
            
            if (limit > 0) {
                cursor.limit(limit);
            }

            const results = await cursor.toArray();

            console.log(`   Found ${results.length} documents`);
            return results;
        } catch (error) {
            console.error(`❌ Failed to find documents in ${collectionName}:`, error.message);
            throw error;
        }
    }

    async findOneDocument(collectionName, query) {
        console.log(`🔍 Finding one document in ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            const result = await collection.findOne(query);
            
            console.log(`   Document ${result ? 'found' : 'not found'}`);
            return result;
        } catch (error) {
            console.error(`❌ Failed to find document in ${collectionName}:`, error.message);
            throw error;
        }
    }

    async updateDocument(collectionName, query, updates) {
        console.log(`📝 Updating document in ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            
            const updateDoc = {
                $set: {
                    ...updates,
                    _updated: new Date()
                }
            };

            const result = await collection.updateOne(query, updateDoc);

            this.emit('documentUpdated', { 
                collection: collectionName, 
                matchedCount: result.matchedCount 
            });
            
            console.log(`✅ ${result.modifiedCount} document updated`);
            return result;
        } catch (error) {
            console.error(`❌ Failed to update document in ${collectionName}:`, error.message);
            throw error;
        }
    }

    async updateManyDocuments(collectionName, query, updates) {
        console.log(`📝 Updating multiple documents in ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            
            const updateDoc = {
                $set: {
                    ...updates,
                    _updated: new Date()
                }
            };

            const result = await collection.updateMany(query, updateDoc);

            this.emit('documentsUpdated', { 
                collection: collectionName, 
                matchedCount: result.matchedCount 
            });
            
            console.log(`✅ ${result.modifiedCount} documents updated`);
            return result;
        } catch (error) {
            console.error(`❌ Failed to update documents in ${collectionName}:`, error.message);
            throw error;
        }
    }

    async deleteDocument(collectionName, query) {
        console.log(`🗑️  Deleting document from ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            const result = await collection.deleteOne(query);

            this.emit('documentDeleted', { 
                collection: collectionName, 
                deletedCount: result.deletedCount 
            });
            
            console.log(`✅ ${result.deletedCount} document deleted`);
            return result;
        } catch (error) {
            console.error(`❌ Failed to delete document from ${collectionName}:`, error.message);
            throw error;
        }
    }

    async deleteManyDocuments(collectionName, query) {
        console.log(`🗑️  Deleting multiple documents from ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            const result = await collection.deleteMany(query);

            this.emit('documentsDeleted', { 
                collection: collectionName, 
                deletedCount: result.deletedCount 
            });
            
            console.log(`✅ ${result.deletedCount} documents deleted`);
            return result;
        } catch (error) {
            console.error(`❌ Failed to delete documents from ${collectionName}:`, error.message);
            throw error;
        }
    }

    async countDocuments(collectionName, query = {}) {
        try {
            const collection = this.db.collection(collectionName);
            return await collection.countDocuments(query);
        } catch (error) {
            console.error(`❌ Failed to count documents in ${collectionName}:`, error.message);
            throw error;
        }
    }

    async aggregateDocuments(collectionName, pipeline) {
        console.log(`📊 Running aggregation on ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            const results = await collection.aggregate(pipeline).toArray();
            
            console.log(`   Aggregation returned ${results.length} results`);
            return results;
        } catch (error) {
            console.error(`❌ Failed to aggregate documents in ${collectionName}:`, error.message);
            throw error;
        }
    }

    // HDFS Operations
    async writeToHDFS(filePath, data, options = {}) {
        const {
            replication = this.config.replicationFactor,
            blockSize = this.config.blockSize,
            overwrite = false
        } = options;

        console.log(`📝 Writing to HDFS: ${filePath}`);

        const fullPath = path.join(this.hdfsDir, 'user/datacorp', filePath);
        
        // Check if file exists
        if (!overwrite && await fs.pathExists(fullPath)) {
            throw new Error(`File already exists: ${filePath}`);
        }

        // Ensure directory exists
        await fs.ensureDir(path.dirname(fullPath));

        // Simulate block splitting for large files
        const dataString = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
        const dataSize = Buffer.byteLength(dataString, 'utf8');

        if (dataSize > blockSize) {
            // Split into blocks
            const blocks = this.splitIntoBlocks(dataString, blockSize);
            
            // Write blocks with replication
            const blockMetadata = [];
            
            for (let i = 0; i < blocks.length; i++) {
                const blockId = `${path.basename(filePath)}_block_${i}`;
                const blockInfo = await this.writeBlock(blockId, blocks[i], replication);
                blockMetadata.push(blockInfo);
            }

            // Write file metadata
            const metadataFile = `${fullPath}.metadata`;
            await fs.writeJson(metadataFile, {
                fileName: filePath,
                totalSize: dataSize,
                blockSize: blockSize,
                replication: replication,
                blocks: blockMetadata,
                created: new Date().toISOString()
            }, { spaces: 2 });

        } else {
            // Small file, write directly
            await fs.writeFile(fullPath, dataString);
        }

        console.log(`✅ Written to HDFS: ${filePath} (${this.formatBytes(dataSize)})`);
        
        this.emit('fileWritten', { path: filePath, size: dataSize });
        await this.updateStorageStats();

        return {
            path: filePath,
            size: dataSize,
            blocks: dataSize > blockSize ? Math.ceil(dataSize / blockSize) : 1
        };
    }

    async readFromHDFS(filePath) {
        console.log(`📖 Reading from HDFS: ${filePath}`);

        const fullPath = path.join(this.hdfsDir, 'user/datacorp', filePath);
        const metadataFile = `${fullPath}.metadata`;

        if (await fs.pathExists(metadataFile)) {
            // Large file with blocks
            const metadata = await fs.readJson(metadataFile);
            let content = '';

            for (const blockInfo of metadata.blocks) {
                const blockContent = await this.readBlock(blockInfo.blockId);
                content += blockContent;
            }

            return content;
        } else {
            // Small file
            return await fs.readFile(fullPath, 'utf8');
        }
    }

    splitIntoBlocks(data, blockSize) {
        const blocks = [];
        for (let i = 0; i < data.length; i += blockSize) {
            blocks.push(data.substring(i, i + blockSize));
        }
        return blocks;
    }

    async writeBlock(blockId, data, replication) {
        const blockInfo = {
            blockId: blockId,
            size: Buffer.byteLength(data, 'utf8'),
            replicas: []
        };

        // Simulate writing to multiple datanodes
        for (let i = 0; i < replication; i++) {
            const datanodeDir = path.join(this.hdfsDir, `datanode/replica_${i}`);
            await fs.ensureDir(datanodeDir);
            
            const blockFile = path.join(datanodeDir, `${blockId}.block`);
            await fs.writeFile(blockFile, data);
            
            blockInfo.replicas.push({
                replica: i,
                datanode: `localhost:5001${i}`,
                path: blockFile
            });
        }

        return blockInfo;
    }

    async readBlock(blockId) {
        // Read from first available replica
        const replica0Dir = path.join(this.hdfsDir, 'datanode/replica_0');
        const blockFile = path.join(replica0Dir, `${blockId}.block`);
        
        if (await fs.pathExists(blockFile)) {
            return await fs.readFile(blockFile, 'utf8');
        } else {
            throw new Error(`Block not found: ${blockId}`);
        }
    }

    // Storage Analytics
    async getStorageStatus() {
        await this.updateStorageStats();

        return {
            summary: {
                totalSize: this.storageStats.totalSize,
                totalSizeFormatted: this.formatBytes(this.storageStats.totalSize),
                fileCount: this.storageStats.fileCount,
                collections: Object.keys(this.storageStats.collections).length
            },
            hdfs: await this.getHDFSStats(),
            mongodb: await this.getMongoDBStats(),
            config: this.config
        };
    }

    async getMongoDBStats() {
        const mongoStats = {
            collections: {},
            totalDocuments: 0,
            totalSize: 0,
            indexes: 0
        };

        try {
            const collections = await this.db.listCollections().toArray();
            
            for (const collectionInfo of collections) {
                const collectionName = collectionInfo.name;
                const collection = this.db.collection(collectionName);
                
                // Get collection stats
                const stats = await this.db.command({ collStats: collectionName });
                const documentCount = await collection.countDocuments();
                const indexes = await collection.indexes();
                
                mongoStats.collections[collectionName] = {
                    documentCount: documentCount,
                    size: stats.size || 0,
                    storageSize: stats.storageSize || 0,
                    indexCount: indexes.length,
                    avgObjSize: stats.avgObjSize || 0
                };
                
                mongoStats.totalDocuments += documentCount;
                mongoStats.totalSize += (stats.size || 0);
                mongoStats.indexes += indexes.length;
            }
        } catch (error) {
            console.warn('Failed to calculate MongoDB stats:', error.message);
        }

        return mongoStats;
    }

    async getHDFSStats() {
        const hdfsStats = {
            totalSize: 0,
            fileCount: 0,
            blockCount: 0,
            directories: []
        };

        try {
            await this.calculateDirectoryStats(this.hdfsDir, hdfsStats);
        } catch (error) {
            console.warn('Failed to calculate HDFS stats:', error.message);
        }

        return hdfsStats;
    }

    async getNoSQLStats() {
        // Legacy method - redirect to MongoDB stats
        return await this.getMongoDBStats();
    }

    async updateStorageStats() {
        this.storageStats.totalSize = 0;
        this.storageStats.fileCount = 0;

        await this.calculateDirectoryStats(this.storageDir, this.storageStats);
    }

    async calculateDirectoryStats(dirPath, stats) {
        try {
            const items = await fs.readdir(dirPath);
            
            for (const item of items) {
                const itemPath = path.join(dirPath, item);
                const itemStats = await fs.stat(itemPath);
                
                if (itemStats.isDirectory()) {
                    await this.calculateDirectoryStats(itemPath, stats);
                } else {
                    stats.totalSize += itemStats.size;
                    stats.fileCount += 1;
                }
            }
        } catch (error) {
            // Directory might not exist or be accessible
        }
    }

    // Utility methods
    formatBytes(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Data Migration and Backup
    async backupCollection(collectionName, backupPath) {
        console.log(`💾 Backing up collection: ${collectionName}`);

        try {
            const collection = this.db.collection(collectionName);
            const documents = await collection.find({}).toArray();
            
            await fs.ensureDir(backupPath);
            const backupFile = path.join(backupPath, `${collectionName}_backup.json`);
            
            await fs.writeJson(backupFile, {
                collection: collectionName,
                timestamp: new Date().toISOString(),
                documentCount: documents.length,
                documents: documents
            }, { spaces: 2 });

            console.log(`✅ Collection ${collectionName} backed up to ${backupFile}`);
            return backupFile;
        } catch (error) {
            console.error(`❌ Failed to backup collection ${collectionName}:`, error.message);
            throw error;
        }
    }

    async restoreCollection(collectionName, backupFile) {
        console.log(`📥 Restoring collection: ${collectionName}`);

        try {
            if (!(await fs.pathExists(backupFile))) {
                throw new Error(`Backup file not found: ${backupFile}`);
            }

            const backupData = await fs.readJson(backupFile);
            const collection = this.db.collection(collectionName);
            
            // Clear existing collection
            await collection.deleteMany({});
            
            // Restore documents
            if (backupData.documents && backupData.documents.length > 0) {
                await collection.insertMany(backupData.documents);
            }

            console.log(`✅ Collection ${collectionName} restored from ${backupFile}`);
            console.log(`   Restored ${backupData.documents.length} documents`);
            
            return backupData.documents.length;
        } catch (error) {
            console.error(`❌ Failed to restore collection ${collectionName}:`, error.message);
            throw error;
        }
    }

    // Connection management
    async disconnect() {
        console.log('🔌 Disconnecting from MongoDB...');
        
        if (this.client) {
            await this.client.close();
            this.client = null;
            this.db = null;
            console.log('✅ MongoDB disconnected');
        }
    }

    async reconnect() {
        console.log('🔄 Reconnecting to MongoDB...');
        
        await this.disconnect();
        await this.initializeMongoDB();
        
        console.log('✅ MongoDB reconnected');
    }

    // Cleanup operations
    async cleanup() {
        console.log('🧹 Cleaning up storage...');
        
        // Remove temporary files
        const tempDir = path.join(this.storageDir, 'temp');
        if (await fs.pathExists(tempDir)) {
            await fs.emptyDir(tempDir);
        }

        // Clean cache
        if (await fs.pathExists(this.cacheDir)) {
            await fs.emptyDir(this.cacheDir);
        }

        // Close MongoDB connection
        await this.disconnect();

        console.log('✅ Storage cleanup completed');
    }
}

module.exports = StorageManager;
