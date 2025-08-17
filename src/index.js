#!/usr/bin/env node

/**
 * DataCorp Big Data Solution - Main Entry Point
 * 
 * Esta aplicación orchestrates the entire Big Data pipeline:
 * - Data ingestion from multiple sources
 * - Processing with MapReduce implementations
 * - Storage management (NoSQL + HDFS simulation)
 * - Real-time analytics and visualization
 */

const express = require('express');
const path = require('path');
const fs = require('fs-extra');

// Import our custom modules
const DataIngestion = require('./data-ingestion/ingestion-manager');
const DataProcessing = require('./data-processing/mapreduce-manager');
const StorageManager = require('./storage/storage-manager');
const AnalyticsEngine = require('./analytics/analytics-engine');

class DataCorpPlatform {
    constructor() {
        this.app = express();
        this.port = process.env.PORT || 3000;
        
        // Initialize components in proper order
        this.storageManager = new StorageManager();
        this.dataIngestion = new DataIngestion(this.storageManager);
        this.dataProcessing = new DataProcessing();
        this.analyticsEngine = new AnalyticsEngine();
        
        this.setupMiddleware();
        this.setupRoutes();
    }

    setupMiddleware() {
        this.app.use(express.json());
        this.app.use(express.static(path.join(__dirname, 'dashboard', 'public')));
        
        // CORS for development
        this.app.use((req, res, next) => {
            res.header('Access-Control-Allow-Origin', '*');
            res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
            next();
        });
    }

    setupRoutes() {
        // Health check
        this.app.get('/health', (req, res) => {
            res.json({ 
                status: 'OK', 
                timestamp: new Date().toISOString(),
                components: {
                    ingestion: 'active',
                    processing: 'active',
                    storage: 'active',
                    analytics: 'active'
                }
            });
        });

        // Data ingestion endpoints
        this.app.post('/api/data/ingest', async (req, res) => {
            try {
                const result = await this.dataIngestion.ingestData(req.body);
                res.json({ success: true, result });
            } catch (error) {
                res.status(500).json({ success: false, error: error.message });
            }
        });

        // Data processing endpoints
        this.app.post('/api/data/process', async (req, res) => {
            try {
                const result = await this.dataProcessing.runMapReduce(req.body);
                res.json({ success: true, result });
            } catch (error) {
                res.status(500).json({ success: false, error: error.message });
            }
        });

        // Analytics endpoints
        this.app.get('/api/analytics/trends', async (req, res) => {
            try {
                const trends = await this.analyticsEngine.getCustomerTrends();
                res.json({ success: true, data: trends });
            } catch (error) {
                res.status(500).json({ success: false, error: error.message });
            }
        });

        // Storage endpoints
        this.app.get('/api/storage/status', async (req, res) => {
            try {
                const status = await this.storageManager.getStorageStatus();
                res.json({ success: true, data: status });
            } catch (error) {
                res.status(500).json({ success: false, error: error.message });
            }
        });

        // Dashboard route
        this.app.get('/', (req, res) => {
            res.sendFile(path.join(__dirname, 'dashboard', 'public', 'index.html'));
        });
    }

    async initialize() {
        console.log('🚀 Initializing DataCorp Big Data Platform...');
        
        try {
            // Initialize storage
            await this.storageManager.initialize();
            console.log('✅ Storage Manager initialized');

            // Initialize data ingestion
            await this.dataIngestion.initialize();
            console.log('✅ Data Ingestion initialized');

            // Initialize processing engine
            await this.dataProcessing.initialize();
            console.log('✅ Data Processing initialized');

            // Initialize analytics
            await this.analyticsEngine.initialize();
            console.log('✅ Analytics Engine initialized');

            console.log('🎉 All components initialized successfully!');
        } catch (error) {
            console.error('❌ Initialization failed:', error.message);
            process.exit(1);
        }
    }

    async start() {
        await this.initialize();
        
        this.server = this.app.listen(this.port, () => {
            console.log(`
🌐 DataCorp Platform running on http://localhost:${this.port}

📊 Available endpoints:
   • Health Check: GET /health
   • Data Ingestion: POST /api/data/ingest
   • Data Processing: POST /api/data/process
   • Analytics: GET /api/analytics/trends
   • Storage Status: GET /api/storage/status
   • Dashboard: GET /

🎯 Next steps:
   1. Generate sample data: npm run data:generate
   2. Run MapReduce example: npm run mapreduce:example
   3. Visit dashboard: http://localhost:${this.port}
            `);
        });
    }

    async stop() {
        if (this.server) {
            this.server.close();
            console.log('🛑 DataCorp Platform stopped');
        }
    }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
    console.log('Received SIGTERM, shutting down gracefully...');
    if (global.dataCorpPlatform) {
        await global.dataCorpPlatform.stop();
    }
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('Received SIGINT, shutting down gracefully...');
    if (global.dataCorpPlatform) {
        await global.dataCorpPlatform.stop();
    }
    process.exit(0);
});

// Start the platform if this file is run directly
if (require.main === module) {
    global.dataCorpPlatform = new DataCorpPlatform();
    global.dataCorpPlatform.start().catch(error => {
        console.error('Failed to start DataCorp Platform:', error);
        process.exit(1);
    });
}

module.exports = DataCorpPlatform;
