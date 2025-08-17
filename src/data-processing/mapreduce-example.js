#!/usr/bin/env node

/**
 * DataCorp MapReduce Examples
 * 
 * Practical examples of MapReduce processing for DataCorp's business needs:
 * 1. Customer trend analysis
 * 2. Social media sentiment tracking
 * 3. Sales performance by category
 * 4. IoT sensor anomaly detection
 */

const MapReduceManager = require('./mapreduce-manager');
const path = require('path');
const fs = require('fs-extra');

class MapReduceExamples {
    constructor() {
        this.mapReduce = new MapReduceManager();
        this.dataDir = path.join(process.cwd(), 'data');
        this.examplesDir = path.join(this.dataDir, 'examples');
    }

    async initialize() {
        console.log('🎯 Initializing MapReduce Examples...');
        
        await fs.ensureDir(this.examplesDir);
        await this.mapReduce.initialize();
        
        console.log('✅ MapReduce Examples initialized');
    }

    async runCustomerTrendsAnalysis() {
        console.log('\n🔍 Running Customer Trends Analysis');
        console.log('=====================================');
        
        try {
            // Use sample data or analytics dataset
            const inputPath = path.join(this.dataDir, 'samples');
            
            if (!(await fs.pathExists(inputPath))) {
                console.log('⚠️  Sample data not found. Generating sample data first...');
                const DataGenerator = require('../data-ingestion/generate-sample-data');
                const generator = new DataGenerator();
                await generator.initialize();
                await generator.generateSampleDatasets();
            }

            const result = await this.mapReduce.runMapReduce({
                inputPath,
                outputPath: path.join(this.examplesDir, 'customer_trends_analysis.json'),
                jobName: 'customer_trends_analysis',
                mapFunction: this.mapCustomerInsights,
                reduceFunction: this.reduceCustomerInsights,
                combinerFunction: this.combineCustomerInsights
            });

            await this.displayTrendsResults(result.outputPath);
            return result;

        } catch (error) {
            console.error('❌ Customer trends analysis failed:', error.message);
            throw error;
        }
    }

    mapCustomerInsights(record) {
        const results = [];
        const timestamp = new Date(record.timestamp);
        const day = timestamp.toISOString().split('T')[0]; // YYYY-MM-DD
        const hour = timestamp.getHours();
        
        // E-commerce transaction analysis
        if (record.category && record.totalPrice) {
            // Sales by category
            results.push([`category_sales_${record.category}`, {
                type: 'category_sales',
                category: record.category,
                revenue: record.totalPrice,
                transactions: 1,
                date: day
            }]);
            
            // Sales by time of day
            results.push([`hourly_sales_${hour}`, {
                type: 'hourly_sales',
                hour: hour,
                revenue: record.totalPrice,
                transactions: 1
            }]);
            
            // Customer behavior analysis
            if (record.customerId) {
                results.push([`customer_${record.customerId}`, {
                    type: 'customer_activity',
                    customerId: record.customerId,
                    totalSpent: record.totalPrice,
                    transactions: 1,
                    categories: [record.category],
                    lastActivity: timestamp.toISOString()
                }]);
            }
        }
        
        // Social media sentiment analysis
        if (record.platform && record.sentiment) {
            results.push([`sentiment_${record.sentiment}`, {
                type: 'sentiment_analysis',
                sentiment: record.sentiment,
                posts: 1,
                engagement: (record.likes || 0) + (record.shares || 0) + (record.comments || 0),
                platform: record.platform
            }]);
            
            // Platform performance
            results.push([`platform_${record.platform}`, {
                type: 'platform_performance',
                platform: record.platform,
                posts: 1,
                totalLikes: record.likes || 0,
                totalShares: record.shares || 0,
                totalComments: record.comments || 0
            }]);
        }
        
        // Customer demographic analysis
        if (record.age && record.gender && record.loyaltyLevel) {
            const ageGroup = Math.floor(record.age / 10) * 10; // Group by decade
            
            results.push([`demographics_${ageGroup}_${record.gender}`, {
                type: 'demographics',
                ageGroup: `${ageGroup}s`,
                gender: record.gender,
                customers: 1,
                totalSpent: record.totalSpent || 0,
                loyaltyLevels: [record.loyaltyLevel]
            }]);
        }
        
        return results;
    }

    combineCustomerInsights(key, values) {
        if (values.length === 1) return values[0];
        
        const combined = { ...values[0] };
        
        for (let i = 1; i < values.length; i++) {
            const value = values[i];
            
            // Combine numeric values
            ['revenue', 'transactions', 'posts', 'engagement', 'customers', 'totalSpent',
             'totalLikes', 'totalShares', 'totalComments'].forEach(field => {
                if (value[field] !== undefined) {
                    combined[field] = (combined[field] || 0) + value[field];
                }
            });
            
            // Combine arrays
            ['categories', 'loyaltyLevels'].forEach(field => {
                if (value[field]) {
                    combined[field] = [...(combined[field] || []), ...value[field]];
                }
            });
            
            // Keep latest timestamp
            if (value.lastActivity && (!combined.lastActivity || value.lastActivity > combined.lastActivity)) {
                combined.lastActivity = value.lastActivity;
            }
        }
        
        return combined;
    }

    reduceCustomerInsights(key, values) {
        if (values.length === 0) return null;
        
        const reduced = this.combineCustomerInsights(key, values);
        
        // Calculate derived metrics
        if (reduced.transactions && reduced.revenue) {
            reduced.avgTransactionValue = reduced.revenue / reduced.transactions;
        }
        
        if (reduced.posts && reduced.engagement) {
            reduced.avgEngagementPerPost = reduced.engagement / reduced.posts;
        }
        
        if (reduced.customers && reduced.totalSpent) {
            reduced.avgSpentPerCustomer = reduced.totalSpent / reduced.customers;
        }
        
        // Deduplicate arrays
        if (reduced.categories) {
            reduced.categories = [...new Set(reduced.categories)];
        }
        
        if (reduced.loyaltyLevels) {
            reduced.loyaltyLevels = [...new Set(reduced.loyaltyLevels)];
        }
        
        return reduced;
    }

    async displayTrendsResults(outputPath) {
        console.log('\n📊 Customer Trends Analysis Results');
        console.log('===================================');
        
        const results = await fs.readJson(outputPath);
        
        // Group results by type
        const grouped = {};
        results.forEach(item => {
            const type = item.value.type;
            if (!grouped[type]) grouped[type] = [];
            grouped[type].push(item.value);
        });

        // Display category sales
        if (grouped.category_sales) {
            console.log('\n💰 Sales by Category:');
            grouped.category_sales
                .sort((a, b) => b.revenue - a.revenue)
                .slice(0, 5)
                .forEach(item => {
                    console.log(`   ${item.category}: $${item.revenue.toFixed(2)} (${item.transactions} transactions)`);
                });
        }

        // Display hourly patterns
        if (grouped.hourly_sales) {
            console.log('\n⏰ Sales by Hour:');
            grouped.hourly_sales
                .sort((a, b) => a.hour - b.hour)
                .forEach(item => {
                    console.log(`   ${item.hour}:00: $${item.revenue.toFixed(2)} (${item.transactions} transactions)`);
                });
        }

        // Display sentiment analysis
        if (grouped.sentiment_analysis) {
            console.log('\n😊 Sentiment Analysis:');
            grouped.sentiment_analysis.forEach(item => {
                console.log(`   ${item.sentiment}: ${item.posts} posts, ${item.engagement} total engagement`);
            });
        }

        // Display platform performance
        if (grouped.platform_performance) {
            console.log('\n📱 Platform Performance:');
            grouped.platform_performance
                .sort((a, b) => b.posts - a.posts)
                .forEach(item => {
                    console.log(`   ${item.platform}: ${item.posts} posts, ${item.totalLikes} likes, ${item.totalShares} shares`);
                });
        }

        // Display demographics
        if (grouped.demographics) {
            console.log('\n👥 Customer Demographics:');
            grouped.demographics
                .sort((a, b) => b.customers - a.customers)
                .forEach(item => {
                    console.log(`   ${item.ageGroup} ${item.gender}: ${item.customers} customers, avg spent: $${item.avgSpentPerCustomer?.toFixed(2) || 0}`);
                });
        }
    }

    async runSalesPerformanceAnalysis() {
        console.log('\n📈 Running Sales Performance Analysis');
        console.log('=====================================');
        
        const result = await this.mapReduce.runMapReduce({
            inputPath: path.join(this.dataDir, 'samples'),
            outputPath: path.join(this.examplesDir, 'sales_performance.json'),
            jobName: 'sales_performance_analysis',
            mapFunction: this.mapSalesPerformance,
            reduceFunction: this.reduceSalesPerformance
        });

        await this.displaySalesResults(result.outputPath);
        return result;
    }

    mapSalesPerformance(record) {
        if (!record.category || !record.totalPrice) return [];
        
        const date = new Date(record.timestamp);
        const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        return [
            [`sales_${record.category}_${month}`, {
                category: record.category,
                month: month,
                revenue: record.totalPrice,
                quantity: record.quantity || 1,
                transactions: 1
            }]
        ];
    }

    reduceSalesPerformance(key, values) {
        const result = {
            category: values[0].category,
            month: values[0].month,
            totalRevenue: 0,
            totalQuantity: 0,
            totalTransactions: 0
        };

        values.forEach(value => {
            result.totalRevenue += value.revenue;
            result.totalQuantity += value.quantity;
            result.totalTransactions += value.transactions;
        });

        result.avgTransactionValue = result.totalRevenue / result.totalTransactions;
        result.avgQuantityPerTransaction = result.totalQuantity / result.totalTransactions;

        return result;
    }

    async displaySalesResults(outputPath) {
        console.log('\n📊 Sales Performance Results');
        console.log('============================');
        
        const results = await fs.readJson(outputPath);
        
        // Group by category
        const byCategory = {};
        results.forEach(item => {
            const category = item.value.category;
            if (!byCategory[category]) byCategory[category] = [];
            byCategory[category].push(item.value);
        });

        Object.entries(byCategory).forEach(([category, data]) => {
            console.log(`\n📦 ${category.toUpperCase()}:`);
            data.forEach(item => {
                console.log(`   ${item.month}: $${item.totalRevenue.toFixed(2)} (${item.totalTransactions} transactions)`);
            });
        });
    }

    async runIoTAnomalyDetection() {
        console.log('\n🔍 Running IoT Anomaly Detection');
        console.log('================================');
        
        const result = await this.mapReduce.runMapReduce({
            inputPath: path.join(this.dataDir, 'samples'),
            outputPath: path.join(this.examplesDir, 'iot_anomalies.json'),
            jobName: 'iot_anomaly_detection',
            mapFunction: this.mapIoTAnomalies,
            reduceFunction: this.reduceIoTAnomalies
        });

        await this.displayIoTResults(result.outputPath);
        return result;
    }

    mapIoTAnomalies(record) {
        if (!record.sensorType || record.value === undefined) return [];
        
        const value = parseFloat(record.value);
        let isAnomaly = false;
        
        // Define anomaly thresholds by sensor type
        const thresholds = {
            temperature: { min: -10, max: 50 },
            humidity: { min: 0, max: 100 },
            pressure: { min: 900, max: 1100 },
            light: { min: 0, max: 1000 }
        };
        
        const threshold = thresholds[record.sensorType];
        if (threshold && (value < threshold.min || value > threshold.max)) {
            isAnomaly = true;
        }
        
        return [
            [`sensor_${record.sensorType}_${record.location}`, {
                sensorType: record.sensorType,
                location: record.location,
                readings: 1,
                anomalies: isAnomaly ? 1 : 0,
                values: [value],
                timestamps: [record.timestamp]
            }]
        ];
    }

    reduceIoTAnomalies(key, values) {
        const result = {
            sensorType: values[0].sensorType,
            location: values[0].location,
            totalReadings: 0,
            totalAnomalies: 0,
            allValues: [],
            recentTimestamp: null
        };

        values.forEach(value => {
            result.totalReadings += value.readings;
            result.totalAnomalies += value.anomalies;
            result.allValues.push(...value.values);
            
            if (!result.recentTimestamp || value.timestamps[0] > result.recentTimestamp) {
                result.recentTimestamp = value.timestamps[0];
            }
        });

        // Calculate statistics
        result.anomalyRate = (result.totalAnomalies / result.totalReadings) * 100;
        result.avgValue = result.allValues.reduce((sum, val) => sum + val, 0) / result.allValues.length;
        result.minValue = Math.min(...result.allValues);
        result.maxValue = Math.max(...result.allValues);

        return result;
    }

    async displayIoTResults(outputPath) {
        console.log('\n📊 IoT Anomaly Detection Results');
        console.log('================================');
        
        const results = await fs.readJson(outputPath);
        
        // Sort by anomaly rate
        results.sort((a, b) => b.value.anomalyRate - a.value.anomalyRate);
        
        console.log('\n🚨 Sensors with highest anomaly rates:');
        results.slice(0, 10).forEach(item => {
            const sensor = item.value;
            console.log(`   ${sensor.sensorType} at ${sensor.location}: ${sensor.anomalyRate.toFixed(2)}% anomalies`);
            console.log(`      Readings: ${sensor.totalReadings}, Avg: ${sensor.avgValue.toFixed(2)}, Range: ${sensor.minValue.toFixed(2)}-${sensor.maxValue.toFixed(2)}`);
        });
    }
}

// CLI interface
async function main() {
    const args = process.argv.slice(2);
    const example = args[0] || 'all';

    const examples = new MapReduceExamples();
    await examples.initialize();

    try {
        switch (example) {
            case 'trends':
                await examples.runCustomerTrendsAnalysis();
                break;
            
            case 'sales':
                await examples.runSalesPerformanceAnalysis();
                break;
            
            case 'iot':
                await examples.runIoTAnomalyDetection();
                break;
            
            case 'all':
                await examples.runCustomerTrendsAnalysis();
                await examples.runSalesPerformanceAnalysis();
                await examples.runIoTAnomalyDetection();
                break;
            
            default:
                console.log(`
Usage: node mapreduce-example.js [example]

Examples:
  trends    - Customer trends analysis
  sales     - Sales performance analysis  
  iot       - IoT anomaly detection
  all       - Run all examples (default)

Examples:
  npm run mapreduce:example
  node src/data-processing/mapreduce-example.js trends
  node src/data-processing/mapreduce-example.js sales
                `);
                break;
        }
    } catch (error) {
        console.error('❌ Example failed:', error.message);
        process.exit(1);
    }
}

// Run if called directly
if (require.main === module) {
    main();
}

module.exports = MapReduceExamples;
