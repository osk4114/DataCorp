#!/usr/bin/env node

/**
 * DataCorp Sample Data Generator
 * 
 * This script generates sample data for testing and demonstration purposes.
 * It creates realistic datasets for all DataCorp data sources.
 */

const DataIngestion = require('./ingestion-manager');
const path = require('path');
const fs = require('fs-extra');

class SampleDataGenerator {
    constructor() {
        this.dataIngestion = new DataIngestion();
        this.outputDir = path.join(process.cwd(), 'data', 'samples');
    }

    async initialize() {
        console.log('🎯 Initializing Sample Data Generator...');
        
        // Ensure output directory exists
        await fs.ensureDir(this.outputDir);
        
        // Initialize data ingestion
        await this.dataIngestion.initialize();
        
        console.log('✅ Sample Data Generator initialized');
    }

    async generateSampleDatasets() {
        console.log('🏭 Generating sample datasets for DataCorp...');
        
        const datasets = [
            {
                name: 'social_media_sample',
                source: 'socialMedia',
                batchSize: 5000,
                description: 'Social media posts with sentiment analysis'
            },
            {
                name: 'ecommerce_transactions',
                source: 'ecommerce',
                batchSize: 3000,
                description: 'E-commerce transaction records'
            },
            {
                name: 'iot_sensor_data',
                source: 'iot',
                batchSize: 10000,
                description: 'IoT sensor readings from various locations'
            },
            {
                name: 'customer_profiles',
                source: 'customers',
                batchSize: 2000,
                description: 'Customer profile and preference data'
            }
        ];

        const results = [];

        for (const dataset of datasets) {
            console.log(`\n📊 Generating ${dataset.name}...`);
            console.log(`   Description: ${dataset.description}`);
            console.log(`   Records: ${dataset.batchSize}`);
            
            try {
                const startTime = Date.now();
                
                const result = await this.dataIngestion.ingestData({
                    source: dataset.source,
                    batchSize: dataset.batchSize,
                    duration: 30000, // 30 seconds max
                    format: 'json'
                });

                const duration = Date.now() - startTime;
                
                console.log(`   ✅ Generated ${result.result.recordCount} records in ${duration}ms`);
                
                results.push({
                    ...dataset,
                    ...result.result,
                    generationTime: duration
                });

            } catch (error) {
                console.error(`   ❌ Failed to generate ${dataset.name}:`, error.message);
                results.push({
                    ...dataset,
                    error: error.message
                });
            }
        }

        // Save generation summary
        const summary = {
            timestamp: new Date().toISOString(),
            totalDatasets: datasets.length,
            successfulDatasets: results.filter(r => !r.error).length,
            totalRecords: results.reduce((sum, r) => sum + (r.recordCount || 0), 0),
            datasets: results
        };

        const summaryFile = path.join(this.outputDir, 'generation_summary.json');
        await fs.writeJson(summaryFile, summary, { spaces: 2 });

        console.log('\n🎉 Sample data generation completed!');
        console.log(`📋 Summary saved to: ${summaryFile}`);
        console.log(`📊 Total records generated: ${summary.totalRecords}`);
        console.log(`✅ Successful datasets: ${summary.successfulDatasets}/${summary.totalDatasets}`);

        return summary;
    }

    async generateRealTimeDemo() {
        console.log('\n🌊 Starting real-time data generation demo...');
        console.log('Press Ctrl+C to stop');

        // Set up event listeners
        this.dataIngestion.on('stream', (event) => {
            console.log(`📡 [${event.source}] ${JSON.stringify(event.record).substring(0, 100)}...`);
        });

        // Start streaming
        this.dataIngestion.startStreaming(['socialMedia', 'iot']);

        // Stop after 60 seconds or on interrupt
        setTimeout(() => {
            this.dataIngestion.stopStreaming();
            console.log('\n✅ Real-time demo completed');
            process.exit(0);
        }, 60000);
    }

    async generateAnalyticsDataset() {
        console.log('\n🧮 Generating analytics-ready dataset...');
        
        // Generate correlated data for analytics demonstrations
        const analyticsData = {
            customerPurchases: [],
            socialMediaActivity: [],
            iotReadings: []
        };

        // Generate 1000 customers with correlated purchases and social activity
        for (let i = 0; i < 1000; i++) {
            const customer = await this.dataIngestion.sources.customers.generateRecord();
            
            // Generate 1-5 purchases per customer
            const numPurchases = Math.floor(Math.random() * 5) + 1;
            for (let j = 0; j < numPurchases; j++) {
                const purchase = await this.dataIngestion.sources.ecommerce.generateRecord();
                purchase.customerId = customer.customerId;
                // Correlate purchases with customer preferences
                if (customer.preferredCategories.length > 0) {
                    purchase.category = customer.preferredCategories[
                        Math.floor(Math.random() * customer.preferredCategories.length)
                    ];
                }
                analyticsData.customerPurchases.push(purchase);
            }

            // Generate 2-8 social media posts per customer
            const numPosts = Math.floor(Math.random() * 7) + 2;
            for (let j = 0; j < numPosts; j++) {
                const post = await this.dataIngestion.sources.socialMedia.generateRecord();
                post.userId = customer.customerId;
                post.location = customer.location;
                analyticsData.socialMediaActivity.push(post);
            }
        }

        // Generate IoT data for the last 7 days
        const daysBack = 7;
        const intervalsPerDay = 24 * 4; // Every 15 minutes
        
        for (let day = 0; day < daysBack; day++) {
            for (let interval = 0; interval < intervalsPerDay; interval++) {
                const timestamp = new Date(Date.now() - (day * 24 * 60 * 60 * 1000) - (interval * 15 * 60 * 1000));
                
                for (let sensor = 0; sensor < 20; sensor++) { // 20 sensors
                    const reading = await this.dataIngestion.sources.iot.generateRecord();
                    reading.timestamp = timestamp.toISOString();
                    analyticsData.iotReadings.push(reading);
                }
            }
        }

        // Save analytics dataset
        const analyticsFile = path.join(this.outputDir, 'analytics_dataset.json');
        await fs.writeJson(analyticsFile, analyticsData, { spaces: 2 });

        console.log(`✅ Analytics dataset generated: ${analyticsFile}`);
        console.log(`   Customers: ${analyticsData.customerPurchases.length > 0 ? 1000 : 0}`);
        console.log(`   Purchases: ${analyticsData.customerPurchases.length}`);
        console.log(`   Social Posts: ${analyticsData.socialMediaActivity.length}`);
        console.log(`   IoT Readings: ${analyticsData.iotReadings.length}`);

        return analyticsFile;
    }

    async generateHadoopTestData() {
        console.log('\n🐘 Generating Hadoop/MapReduce test data...');
        
        // Generate large dataset for MapReduce testing
        const batchSize = 50000;
        const testData = [];

        console.log(`   Generating ${batchSize} records for MapReduce testing...`);
        
        for (let i = 0; i < batchSize; i++) {
            // Mix of different data types
            const sources = ['socialMedia', 'ecommerce', 'iot', 'customers'];
            const source = sources[i % sources.length];
            
            const record = await this.dataIngestion.sources[source].generateRecord();
            record.dataSource = source;
            record.batchId = Math.floor(i / 1000); // Group into batches of 1000
            
            testData.push(record);
            
            if (i % 10000 === 0) {
                console.log(`   Progress: ${i}/${batchSize} (${Math.round(i/batchSize*100)}%)`);
            }
        }

        // Save as JSONL for Hadoop processing
        const hadoopFile = path.join(this.outputDir, 'hadoop_test_data.jsonl');
        const writeStream = fs.createWriteStream(hadoopFile);
        
        for (const record of testData) {
            writeStream.write(JSON.stringify(record) + '\n');
        }
        writeStream.end();

        console.log(`✅ Hadoop test data generated: ${hadoopFile}`);
        console.log(`   Records: ${testData.length}`);
        console.log(`   File size: ${(await fs.stat(hadoopFile)).size} bytes`);

        return hadoopFile;
    }
}

// CLI interface
async function main() {
    const args = process.argv.slice(2);
    const command = args[0] || 'all';

    const generator = new SampleDataGenerator();
    await generator.initialize();

    try {
        switch (command) {
            case 'samples':
                await generator.generateSampleDatasets();
                break;
            
            case 'realtime':
                await generator.generateRealTimeDemo();
                break;
            
            case 'analytics':
                await generator.generateAnalyticsDataset();
                break;
            
            case 'hadoop':
                await generator.generateHadoopTestData();
                break;
            
            case 'all':
                await generator.generateSampleDatasets();
                await generator.generateAnalyticsDataset();
                await generator.generateHadoopTestData();
                break;
            
            default:
                console.log(`
Usage: node generate-sample-data.js [command]

Commands:
  samples   - Generate basic sample datasets
  realtime  - Run real-time data generation demo
  analytics - Generate analytics-ready correlated dataset
  hadoop    - Generate large dataset for Hadoop/MapReduce testing
  all       - Generate all datasets (default)

Examples:
  npm run data:generate
  node src/data-ingestion/generate-sample-data.js samples
  node src/data-ingestion/generate-sample-data.js realtime
                `);
                break;
        }
    } catch (error) {
        console.error('❌ Generation failed:', error.message);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Stopping data generation...');
    process.exit(0);
});

// Run if called directly
if (require.main === module) {
    main();
}

module.exports = SampleDataGenerator;
