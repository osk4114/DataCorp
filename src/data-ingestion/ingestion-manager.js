/**
 * DataCorp Data Ingestion Manager
 * 
 * Handles ingestion of data from multiple sources:
 * - Social Media (simulated)
 * - E-commerce transactions
 * - IoT sensors
 * - Customer records
 */

const fs = require('fs-extra');
const path = require('path');
const EventEmitter = require('events');

class DataIngestion extends EventEmitter {
    constructor(storageManager = null) {
        super();
        this.dataDir = path.join(process.cwd(), 'data');
        this.storageManager = storageManager;
        this.sources = {
            socialMedia: new SocialMediaSource(),
            ecommerce: new EcommerceSource(),
            iot: new IoTSource(),
            customers: new CustomerSource()
        };
        this.isRunning = false;
    }

    async initialize() {
        console.log('🔄 Initializing Data Ingestion Manager...');
        
        // Ensure data directory exists
        await fs.ensureDir(this.dataDir);
        await fs.ensureDir(path.join(this.dataDir, 'raw'));
        await fs.ensureDir(path.join(this.dataDir, 'processed'));
        await fs.ensureDir(path.join(this.dataDir, 'streaming'));

        // Initialize all sources
        for (const [name, source] of Object.entries(this.sources)) {
            await source.initialize();
            console.log(`✅ ${name} source initialized`);
        }

        console.log('✅ Data Ingestion Manager initialized');
    }

    async ingestData(config = {}) {
        const {
            source = 'all',
            batchSize = 1000,
            duration = 60000, // 1 minute
            format = 'json'
        } = config;

        console.log(`🚀 Starting data ingestion from ${source}...`);

        if (source === 'all') {
            // Ingest from all sources
            const results = await Promise.all(
                Object.entries(this.sources).map(([name, sourceInstance]) =>
                    this.ingestFromSource(name, sourceInstance, { batchSize, duration, format })
                )
            );
            return { success: true, results };
        } else {
            // Ingest from specific source
            if (!this.sources[source]) {
                throw new Error(`Unknown data source: ${source}`);
            }
            const result = await this.ingestFromSource(source, this.sources[source], { batchSize, duration, format });
            return { success: true, result };
        }
    }

    async ingestFromSource(sourceName, sourceInstance, config) {
        const { batchSize, duration, format } = config;
        const startTime = Date.now();
        
        console.log(`📊 Ingesting from ${sourceName}...`);
        
        const data = [];
        let recordCount = 0;

        while (Date.now() - startTime < duration && recordCount < batchSize) {
            const record = await sourceInstance.generateRecord();
            data.push(record);
            recordCount++;

            // Emit real-time event
            this.emit('data', { source: sourceName, record });
        }

        // Save to MongoDB if storage manager is available
        if (this.storageManager) {
            try {
                const collectionName = this.getCollectionName(sourceName);
                await this.storageManager.insertManyDocuments(collectionName, data);
                console.log(`✅ ${data.length} records from ${sourceName} saved to MongoDB`);
            } catch (error) {
                console.warn(`⚠️  Failed to save to MongoDB, falling back to file: ${error.message}`);
                await this.saveToFile(sourceName, data, format);
            }
        } else {
            // Fallback to file storage
            await this.saveToFile(sourceName, data, format);
        }

        console.log(`✅ Ingested ${data.length} records from ${sourceName} in ${Date.now() - startTime}ms`);
        
        this.emit('ingestionComplete', {
            source: sourceName,
            recordCount: data.length,
            duration: Date.now() - startTime
        });

        return {
            source: sourceName,
            recordCount: data.length,
            duration: Date.now() - startTime,
            data: data.slice(0, 5) // Return sample data
        };
    }

    async saveToFile(sourceName, data, format) {
        const outputFile = path.join(this.dataDir, 'raw', `${sourceName}_${Date.now()}.${format}`);
        
        await fs.writeJson(outputFile, {
            metadata: {
                source: sourceName,
                recordCount: data.length,
                timestamp: new Date().toISOString(),
                storageType: 'file'
            },
            data
        }, { spaces: 2 });

        console.log(`📁 Data saved to file: ${outputFile}`);
    }

    getCollectionName(sourceName) {
        const mapping = {
            'socialMedia': 'social_media',
            'ecommerce': 'transactions',
            'iot': 'iot_sensors',
            'customers': 'customers'
        };
        return mapping[sourceName] || sourceName;
    }

    startStreaming(sources = ['all']) {
        if (this.isRunning) {
            console.log('⚠️  Streaming already running');
            return;
        }

        this.isRunning = true;
        console.log('🌊 Starting real-time streaming...');

        const streamingSources = sources.includes('all') ? 
            Object.keys(this.sources) : sources;

        streamingSources.forEach(sourceName => {
            if (!this.sources[sourceName]) {
                console.warn(`⚠️  Unknown source: ${sourceName}`);
                return;
            }

            const interval = setInterval(async () => {
                if (!this.isRunning) {
                    clearInterval(interval);
                    return;
                }

                try {
                    const record = await this.sources[sourceName].generateRecord();
                    
                    // Save to streaming directory
                    const streamFile = path.join(this.dataDir, 'streaming', `${sourceName}_stream.jsonl`);
                    await fs.appendFile(streamFile, JSON.stringify(record) + '\n');
                    
                    // Emit event
                    this.emit('stream', { source: sourceName, record });
                } catch (error) {
                    console.error(`❌ Error in ${sourceName} streaming:`, error.message);
                }
            }, Math.random() * 5000 + 1000); // Random interval 1-6 seconds
        });
    }

    stopStreaming() {
        this.isRunning = false;
        console.log('🛑 Stopped real-time streaming');
    }
}

// Social Media Data Source
class SocialMediaSource {
    constructor() {
        this.platforms = ['twitter', 'facebook', 'instagram', 'linkedin'];
        this.sentiments = ['positive', 'negative', 'neutral'];
        this.topics = ['technology', 'business', 'lifestyle', 'news', 'entertainment'];
    }

    async initialize() {
        // Initialize any required connections or configs
    }

    async generateRecord() {
        const platform = this.platforms[Math.floor(Math.random() * this.platforms.length)];
        const sentiment = this.sentiments[Math.floor(Math.random() * this.sentiments.length)];
        const topic = this.topics[Math.floor(Math.random() * this.topics.length)];

        return {
            id: `${platform}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            platform,
            content: this.generateContent(topic),
            sentiment,
            topic,
            likes: Math.floor(Math.random() * 1000),
            shares: Math.floor(Math.random() * 100),
            comments: Math.floor(Math.random() * 50),
            timestamp: new Date().toISOString(),
            userId: `user_${Math.floor(Math.random() * 10000)}`,
            location: this.generateLocation()
        };
    }

    generateContent(topic) {
        const contents = {
            technology: [
                'Excited about the latest AI developments!',
                'New smartphone features are amazing',
                'Cloud computing is transforming business'
            ],
            business: [
                'Great quarterly results announced',
                'New partnership opportunities emerging',
                'Market trends looking positive'
            ],
            lifestyle: [
                'Beautiful sunset today',
                'Trying out a new restaurant',
                'Weekend hiking adventure'
            ]
        };

        const topicContents = contents[topic] || ['General social media post'];
        return topicContents[Math.floor(Math.random() * topicContents.length)];
    }

    generateLocation() {
        const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'];
        return cities[Math.floor(Math.random() * cities.length)];
    }
}

// E-commerce Data Source
class EcommerceSource {
    constructor() {
        this.categories = ['electronics', 'clothing', 'books', 'home', 'sports'];
        this.products = {
            electronics: ['smartphone', 'laptop', 'headphones', 'tablet'],
            clothing: ['shirt', 'jeans', 'dress', 'shoes'],
            books: ['fiction', 'biography', 'technical', 'cookbook'],
            home: ['furniture', 'decor', 'appliances', 'garden'],
            sports: ['equipment', 'apparel', 'accessories', 'supplements']
        };
    }

    async initialize() {
        // Initialize product catalog, payment systems, etc.
    }

    async generateRecord() {
        const category = this.categories[Math.floor(Math.random() * this.categories.length)];
        const product = this.products[category][Math.floor(Math.random() * this.products[category].length)];
        const quantity = Math.floor(Math.random() * 5) + 1;
        const unitPrice = Math.floor(Math.random() * 500) + 10;

        return {
            transactionId: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            customerId: `cust_${Math.floor(Math.random() * 5000)}`,
            productId: `prod_${category}_${product}_${Math.floor(Math.random() * 1000)}`,
            category,
            product,
            quantity,
            unitPrice,
            totalPrice: quantity * unitPrice,
            paymentMethod: ['credit_card', 'debit_card', 'paypal', 'cash'][Math.floor(Math.random() * 4)],
            timestamp: new Date().toISOString(),
            location: this.generateLocation(),
            discountApplied: Math.random() > 0.7,
            status: ['completed', 'pending', 'cancelled'][Math.floor(Math.random() * 3)]
        };
    }

    generateLocation() {
        const locations = ['online', 'store_nyc', 'store_la', 'store_chicago', 'store_houston'];
        return locations[Math.floor(Math.random() * locations.length)];
    }
}

// IoT Sensors Data Source
class IoTSource {
    constructor() {
        this.sensorTypes = ['temperature', 'humidity', 'pressure', 'motion', 'light'];
        this.locations = ['warehouse_a', 'warehouse_b', 'office_floor_1', 'office_floor_2', 'factory_line_1'];
    }

    async initialize() {
        // Initialize IoT device connections
    }

    async generateRecord() {
        const sensorType = this.sensorTypes[Math.floor(Math.random() * this.sensorTypes.length)];
        const location = this.locations[Math.floor(Math.random() * this.locations.length)];

        return {
            sensorId: `sensor_${sensorType}_${location}_${Math.floor(Math.random() * 100)}`,
            sensorType,
            location,
            value: this.generateSensorValue(sensorType),
            unit: this.getSensorUnit(sensorType),
            timestamp: new Date().toISOString(),
            status: Math.random() > 0.1 ? 'normal' : 'warning',
            batteryLevel: Math.floor(Math.random() * 100),
            signalStrength: Math.floor(Math.random() * 100)
        };
    }

    generateSensorValue(type) {
        switch (type) {
            case 'temperature': return (Math.random() * 40 + 10).toFixed(2);
            case 'humidity': return (Math.random() * 100).toFixed(2);
            case 'pressure': return (Math.random() * 50 + 950).toFixed(2);
            case 'motion': return Math.random() > 0.5 ? 1 : 0;
            case 'light': return Math.floor(Math.random() * 1000);
            default: return Math.random() * 100;
        }
    }

    getSensorUnit(type) {
        const units = {
            temperature: '°C',
            humidity: '%',
            pressure: 'hPa',
            motion: 'boolean',
            light: 'lux'
        };
        return units[type] || 'units';
    }
}

// Customer Data Source
class CustomerSource {
    constructor() {
        this.firstNames = ['John', 'Jane', 'Mike', 'Sarah', 'David', 'Lisa', 'Chris', 'Amy'];
        this.lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
        this.domains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];
    }

    async initialize() {
        // Initialize customer database connections
    }

    async generateRecord() {
        const firstName = this.firstNames[Math.floor(Math.random() * this.firstNames.length)];
        const lastName = this.lastNames[Math.floor(Math.random() * this.lastNames.length)];
        const domain = this.domains[Math.floor(Math.random() * this.domains.length)];

        return {
            customerId: `cust_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            firstName,
            lastName,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`,
            age: Math.floor(Math.random() * 50) + 18,
            gender: ['male', 'female', 'other'][Math.floor(Math.random() * 3)],
            location: this.generateLocation(),
            registrationDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
            lastActivity: new Date().toISOString(),
            preferredCategories: this.generatePreferences(),
            totalSpent: Math.floor(Math.random() * 5000),
            loyaltyLevel: ['bronze', 'silver', 'gold', 'platinum'][Math.floor(Math.random() * 4)]
        };
    }

    generateLocation() {
        const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'];
        return cities[Math.floor(Math.random() * cities.length)];
    }

    generatePreferences() {
        const categories = ['electronics', 'clothing', 'books', 'home', 'sports'];
        const numPreferences = Math.floor(Math.random() * 3) + 1;
        const preferences = [];
        
        for (let i = 0; i < numPreferences; i++) {
            const category = categories[Math.floor(Math.random() * categories.length)];
            if (!preferences.includes(category)) {
                preferences.push(category);
            }
        }
        
        return preferences;
    }
}

module.exports = DataIngestion;
