/**
 * DataCorp Analytics Engine
 * 
 * Provides advanced analytics capabilities:
 * - Customer behavior analysis
 * - Trend detection
 * - Predictive insights
 * - Business intelligence metrics
 */

const fs = require('fs-extra');
const path = require('path');
const EventEmitter = require('events');

class AnalyticsEngine extends EventEmitter {
    constructor() {
        super();
        this.dataDir = path.join(process.cwd(), 'data');
        this.resultsDir = path.join(this.dataDir, 'analytics');
        this.cacheDir = path.join(this.resultsDir, 'cache');
        
        this.metrics = {
            totalAnalyses: 0,
            lastAnalysisTime: null,
            cacheHits: 0,
            cacheMisses: 0
        };
    }

    async initialize() {
        console.log('🔄 Initializing Analytics Engine...');
        
        await fs.ensureDir(this.resultsDir);
        await fs.ensureDir(this.cacheDir);
        
        // Load previous metrics if they exist
        await this.loadMetrics();
        
        console.log('✅ Analytics Engine initialized');
    }

    async loadMetrics() {
        const metricsFile = path.join(this.resultsDir, 'engine_metrics.json');
        
        try {
            const savedMetrics = await fs.readJson(metricsFile);
            this.metrics = { ...this.metrics, ...savedMetrics };
        } catch (error) {
            // Metrics file doesn't exist, use defaults
        }
    }

    async saveMetrics() {
        const metricsFile = path.join(this.resultsDir, 'engine_metrics.json');
        await fs.writeJson(metricsFile, this.metrics, { spaces: 2 });
    }

    // Customer Analysis
    async getCustomerTrends(timeRange = '30d') {
        console.log(`📊 Analyzing customer trends for ${timeRange}...`);
        
        const cacheKey = `customer_trends_${timeRange}`;
        const cachedResult = await this.getFromCache(cacheKey);
        
        if (cachedResult) {
            console.log('✅ Retrieved from cache');
            this.metrics.cacheHits++;
            return cachedResult;
        }

        this.metrics.cacheMisses++;
        
        try {
            // Load customer and transaction data
            const customerData = await this.loadDataFromSources(['customers', 'ecommerce']);
            
            const trends = {
                summary: {
                    totalCustomers: 0,
                    totalTransactions: 0,
                    totalRevenue: 0,
                    analysisDate: new Date().toISOString()
                },
                segments: await this.analyzeCustomerSegments(customerData),
                behavior: await this.analyzeCustomerBehavior(customerData),
                preferences: await this.analyzeCustomerPreferences(customerData),
                lifecycle: await this.analyzeCustomerLifecycle(customerData),
                churnRisk: await this.analyzeChurnRisk(customerData)
            };

            // Calculate summary metrics
            trends.summary = this.calculateSummaryMetrics(customerData);
            
            // Cache the results
            await this.saveToCache(cacheKey, trends, '1h');
            
            this.metrics.totalAnalyses++;
            this.metrics.lastAnalysisTime = new Date().toISOString();
            await this.saveMetrics();
            
            console.log('✅ Customer trends analysis completed');
            return trends;

        } catch (error) {
            console.error('❌ Customer trends analysis failed:', error.message);
            throw error;
        }
    }

    async analyzeCustomerSegments(data) {
        console.log('🎯 Analyzing customer segments...');
        
        const segments = {
            byLoyalty: {},
            byAge: {},
            bySpending: {},
            byActivity: {}
        };

        const customers = data.filter(d => d.loyaltyLevel || d.age);
        
        // Loyalty segments
        customers.forEach(customer => {
            const loyalty = customer.loyaltyLevel || 'unknown';
            if (!segments.byLoyalty[loyalty]) {
                segments.byLoyalty[loyalty] = {
                    count: 0,
                    totalSpent: 0,
                    avgAge: 0,
                    ageSum: 0
                };
            }
            
            segments.byLoyalty[loyalty].count++;
            segments.byLoyalty[loyalty].totalSpent += customer.totalSpent || 0;
            if (customer.age) {
                segments.byLoyalty[loyalty].ageSum += customer.age;
            }
        });

        // Calculate averages for loyalty segments
        Object.values(segments.byLoyalty).forEach(segment => {
            segment.avgSpending = segment.totalSpent / segment.count;
            segment.avgAge = segment.ageSum / segment.count;
        });

        // Age segments
        customers.forEach(customer => {
            if (customer.age) {
                const ageGroup = this.getAgeGroup(customer.age);
                if (!segments.byAge[ageGroup]) {
                    segments.byAge[ageGroup] = {
                        count: 0,
                        totalSpent: 0,
                        avgSpending: 0
                    };
                }
                
                segments.byAge[ageGroup].count++;
                segments.byAge[ageGroup].totalSpent += customer.totalSpent || 0;
            }
        });

        // Calculate averages for age segments
        Object.values(segments.byAge).forEach(segment => {
            segment.avgSpending = segment.totalSpent / segment.count;
        });

        return segments;
    }

    async analyzeCustomerBehavior(data) {
        console.log('🔍 Analyzing customer behavior...');
        
        const behavior = {
            purchasePatterns: {},
            timePatterns: {},
            channelPreferences: {},
            sessionAnalysis: {}
        };

        const transactions = data.filter(d => d.category && d.totalPrice);
        
        // Purchase patterns by category
        transactions.forEach(transaction => {
            const category = transaction.category;
            if (!behavior.purchasePatterns[category]) {
                behavior.purchasePatterns[category] = {
                    transactions: 0,
                    revenue: 0,
                    uniqueCustomers: new Set(),
                    avgTransactionValue: 0
                };
            }
            
            behavior.purchasePatterns[category].transactions++;
            behavior.purchasePatterns[category].revenue += transaction.totalPrice;
            if (transaction.customerId) {
                behavior.purchasePatterns[category].uniqueCustomers.add(transaction.customerId);
            }
        });

        // Convert Set to count and calculate averages
        Object.values(behavior.purchasePatterns).forEach(pattern => {
            pattern.uniqueCustomers = pattern.uniqueCustomers.size;
            pattern.avgTransactionValue = pattern.revenue / pattern.transactions;
        });

        // Time patterns
        transactions.forEach(transaction => {
            const date = new Date(transaction.timestamp);
            const hour = date.getHours();
            const dayOfWeek = date.getDay();
            
            const timeKey = `${dayOfWeek}_${hour}`;
            if (!behavior.timePatterns[timeKey]) {
                behavior.timePatterns[timeKey] = {
                    dayOfWeek,
                    hour,
                    transactions: 0,
                    revenue: 0
                };
            }
            
            behavior.timePatterns[timeKey].transactions++;
            behavior.timePatterns[timeKey].revenue += transaction.totalPrice;
        });

        return behavior;
    }

    async analyzeCustomerPreferences(data) {
        console.log('💡 Analyzing customer preferences...');
        
        const preferences = {
            categoryAffinities: {},
            crossSelling: {},
            seasonalTrends: {},
            priceSegments: {}
        };

        const customers = data.filter(d => d.customerId);
        const transactions = data.filter(d => d.category && d.customerId);

        // Group transactions by customer
        const customerTransactions = {};
        transactions.forEach(transaction => {
            const customerId = transaction.customerId;
            if (!customerTransactions[customerId]) {
                customerTransactions[customerId] = [];
            }
            customerTransactions[customerId].push(transaction);
        });

        // Category affinities
        Object.values(customerTransactions).forEach(customerTxns => {
            const categories = customerTxns.map(t => t.category);
            const uniqueCategories = [...new Set(categories)];
            
            for (let i = 0; i < uniqueCategories.length; i++) {
                for (let j = i + 1; j < uniqueCategories.length; j++) {
                    const pair = [uniqueCategories[i], uniqueCategories[j]].sort().join(' + ');
                    preferences.crossSelling[pair] = (preferences.crossSelling[pair] || 0) + 1;
                }
            }
        });

        // Price segments
        transactions.forEach(transaction => {
            const priceRange = this.getPriceRange(transaction.totalPrice);
            if (!preferences.priceSegments[priceRange]) {
                preferences.priceSegments[priceRange] = {
                    transactions: 0,
                    customers: new Set(),
                    avgValue: 0,
                    totalValue: 0
                };
            }
            
            preferences.priceSegments[priceRange].transactions++;
            preferences.priceSegments[priceRange].customers.add(transaction.customerId);
            preferences.priceSegments[priceRange].totalValue += transaction.totalPrice;
        });

        // Convert Set to count and calculate averages
        Object.values(preferences.priceSegments).forEach(segment => {
            segment.customers = segment.customers.size;
            segment.avgValue = segment.totalValue / segment.transactions;
        });

        return preferences;
    }

    async analyzeCustomerLifecycle(data) {
        console.log('🔄 Analyzing customer lifecycle...');
        
        const lifecycle = {
            acquisitionTrends: {},
            retentionRates: {},
            lifecycleStages: {},
            valueProgression: {}
        };

        const customers = data.filter(d => d.customerId && d.registrationDate);
        
        // Acquisition trends by month
        customers.forEach(customer => {
            const regDate = new Date(customer.registrationDate);
            const monthKey = `${regDate.getFullYear()}-${String(regDate.getMonth() + 1).padStart(2, '0')}`;
            
            lifecycle.acquisitionTrends[monthKey] = (lifecycle.acquisitionTrends[monthKey] || 0) + 1;
        });

        // Lifecycle stages based on activity and spending
        customers.forEach(customer => {
            const stage = this.determineLifecycleStage(customer);
            if (!lifecycle.lifecycleStages[stage]) {
                lifecycle.lifecycleStages[stage] = {
                    count: 0,
                    avgSpent: 0,
                    totalSpent: 0
                };
            }
            
            lifecycle.lifecycleStages[stage].count++;
            lifecycle.lifecycleStages[stage].totalSpent += customer.totalSpent || 0;
        });

        // Calculate averages
        Object.values(lifecycle.lifecycleStages).forEach(stage => {
            stage.avgSpent = stage.totalSpent / stage.count;
        });

        return lifecycle;
    }

    async analyzeChurnRisk(data) {
        console.log('⚠️  Analyzing churn risk...');
        
        const churnAnalysis = {
            riskSegments: {
                high: { count: 0, customers: [] },
                medium: { count: 0, customers: [] },
                low: { count: 0, customers: [] }
            },
            riskFactors: {},
            recommendations: []
        };

        const customers = data.filter(d => d.customerId);
        
        customers.forEach(customer => {
            const riskScore = this.calculateChurnRisk(customer);
            const riskLevel = this.getRiskLevel(riskScore);
            
            churnAnalysis.riskSegments[riskLevel].count++;
            churnAnalysis.riskSegments[riskLevel].customers.push({
                customerId: customer.customerId,
                riskScore,
                lastActivity: customer.lastActivity,
                totalSpent: customer.totalSpent
            });
        });

        // Generate recommendations
        if (churnAnalysis.riskSegments.high.count > 0) {
            churnAnalysis.recommendations.push({
                priority: 'high',
                action: 'Immediate retention campaign',
                target: `${churnAnalysis.riskSegments.high.count} high-risk customers`,
                description: 'Launch personalized offers and engagement campaigns'
            });
        }

        return churnAnalysis;
    }

    // Social Media Analytics
    async analyzeSocialMediaTrends() {
        console.log('📱 Analyzing social media trends...');
        
        const data = await this.loadDataFromSources(['social_media']);
        const socialData = data.filter(d => d.platform && d.sentiment);
        
        const trends = {
            sentimentDistribution: {},
            platformPerformance: {},
            engagementMetrics: {},
            topicTrends: {},
            viralityFactors: {}
        };

        // Sentiment distribution
        socialData.forEach(post => {
            const sentiment = post.sentiment;
            if (!trends.sentimentDistribution[sentiment]) {
                trends.sentimentDistribution[sentiment] = {
                    count: 0,
                    totalEngagement: 0,
                    avgEngagement: 0
                };
            }
            
            trends.sentimentDistribution[sentiment].count++;
            const engagement = (post.likes || 0) + (post.shares || 0) + (post.comments || 0);
            trends.sentimentDistribution[sentiment].totalEngagement += engagement;
        });

        // Calculate averages
        Object.values(trends.sentimentDistribution).forEach(sentiment => {
            sentiment.avgEngagement = sentiment.totalEngagement / sentiment.count;
        });

        // Platform performance
        socialData.forEach(post => {
            const platform = post.platform;
            if (!trends.platformPerformance[platform]) {
                trends.platformPerformance[platform] = {
                    posts: 0,
                    totalLikes: 0,
                    totalShares: 0,
                    totalComments: 0,
                    avgEngagement: 0
                };
            }
            
            trends.platformPerformance[platform].posts++;
            trends.platformPerformance[platform].totalLikes += post.likes || 0;
            trends.platformPerformance[platform].totalShares += post.shares || 0;
            trends.platformPerformance[platform].totalComments += post.comments || 0;
        });

        // Calculate platform averages
        Object.values(trends.platformPerformance).forEach(platform => {
            const totalEngagement = platform.totalLikes + platform.totalShares + platform.totalComments;
            platform.avgEngagement = totalEngagement / platform.posts;
        });

        return trends;
    }

    // IoT Analytics
    async analyzeIoTPerformance() {
        console.log('🔧 Analyzing IoT performance...');
        
        const data = await this.loadDataFromSources(['iot_sensors']);
        const iotData = data.filter(d => d.sensorType && d.value !== undefined);
        
        const analysis = {
            sensorPerformance: {},
            anomalyDetection: {},
            maintenanceAlerts: {},
            locationAnalysis: {}
        };

        // Group by sensor type and location
        iotData.forEach(reading => {
            const key = `${reading.sensorType}_${reading.location}`;
            if (!analysis.sensorPerformance[key]) {
                analysis.sensorPerformance[key] = {
                    sensorType: reading.sensorType,
                    location: reading.location,
                    readings: 0,
                    values: [],
                    anomalies: 0,
                    avgValue: 0,
                    lastReading: null
                };
            }
            
            const perf = analysis.sensorPerformance[key];
            perf.readings++;
            perf.values.push(parseFloat(reading.value));
            perf.lastReading = reading.timestamp;
            
            // Check for anomalies
            if (reading.status === 'warning' || this.isAnomalousValue(reading)) {
                perf.anomalies++;
            }
        });

        // Calculate statistics
        Object.values(analysis.sensorPerformance).forEach(sensor => {
            sensor.avgValue = sensor.values.reduce((sum, val) => sum + val, 0) / sensor.values.length;
            sensor.minValue = Math.min(...sensor.values);
            sensor.maxValue = Math.max(...sensor.values);
            sensor.anomalyRate = (sensor.anomalies / sensor.readings) * 100;
            
            // Generate maintenance alerts
            if (sensor.anomalyRate > 10) {
                if (!analysis.maintenanceAlerts[sensor.location]) {
                    analysis.maintenanceAlerts[sensor.location] = [];
                }
                analysis.maintenanceAlerts[sensor.location].push({
                    sensorType: sensor.sensorType,
                    severity: sensor.anomalyRate > 25 ? 'high' : 'medium',
                    message: `${sensor.sensorType} sensor showing ${sensor.anomalyRate.toFixed(1)}% anomaly rate`
                });
            }
        });

        return analysis;
    }

    // Utility methods
    async loadDataFromSources(sources) {
        const allData = [];
        
        for (const source of sources) {
            try {
                // Try to load from samples first
                const samplePath = path.join(this.dataDir, 'samples');
                const files = await fs.readdir(samplePath);
                const sourceFiles = files.filter(f => f.includes(source) && f.endsWith('.json'));
                
                for (const file of sourceFiles) {
                    const filePath = path.join(samplePath, file);
                    const fileData = await fs.readJson(filePath);
                    
                    if (fileData.data && Array.isArray(fileData.data)) {
                        allData.push(...fileData.data);
                    } else if (Array.isArray(fileData)) {
                        allData.push(...fileData);
                    }
                }
            } catch (error) {
                console.warn(`Failed to load data from ${source}:`, error.message);
            }
        }
        
        return allData;
    }

    calculateSummaryMetrics(data) {
        const customers = data.filter(d => d.customerId);
        const transactions = data.filter(d => d.totalPrice);
        
        return {
            totalCustomers: new Set(customers.map(c => c.customerId)).size,
            totalTransactions: transactions.length,
            totalRevenue: transactions.reduce((sum, t) => sum + (t.totalPrice || 0), 0),
            avgTransactionValue: transactions.length > 0 ? 
                transactions.reduce((sum, t) => sum + (t.totalPrice || 0), 0) / transactions.length : 0,
            analysisDate: new Date().toISOString()
        };
    }

    getAgeGroup(age) {
        if (age < 25) return '18-24';
        if (age < 35) return '25-34';
        if (age < 45) return '35-44';
        if (age < 55) return '45-54';
        if (age < 65) return '55-64';
        return '65+';
    }

    getPriceRange(price) {
        if (price < 25) return '$0-$24';
        if (price < 50) return '$25-$49';
        if (price < 100) return '$50-$99';
        if (price < 250) return '$100-$249';
        if (price < 500) return '$250-$499';
        return '$500+';
    }

    determineLifecycleStage(customer) {
        const daysSinceRegistration = (Date.now() - new Date(customer.registrationDate)) / (1000 * 60 * 60 * 24);
        const totalSpent = customer.totalSpent || 0;
        
        if (daysSinceRegistration < 30) return 'new';
        if (daysSinceRegistration < 90 && totalSpent > 100) return 'growing';
        if (totalSpent > 500) return 'loyal';
        if (daysSinceRegistration > 180 && totalSpent < 50) return 'at_risk';
        return 'regular';
    }

    calculateChurnRisk(customer) {
        let riskScore = 0;
        
        // Days since last activity
        const daysSinceActivity = (Date.now() - new Date(customer.lastActivity)) / (1000 * 60 * 60 * 24);
        if (daysSinceActivity > 90) riskScore += 40;
        else if (daysSinceActivity > 60) riskScore += 25;
        else if (daysSinceActivity > 30) riskScore += 10;
        
        // Low spending
        if ((customer.totalSpent || 0) < 50) riskScore += 20;
        
        // Low loyalty level
        if (customer.loyaltyLevel === 'bronze' || !customer.loyaltyLevel) riskScore += 15;
        
        return Math.min(riskScore, 100);
    }

    getRiskLevel(riskScore) {
        if (riskScore >= 60) return 'high';
        if (riskScore >= 30) return 'medium';
        return 'low';
    }

    isAnomalousValue(reading) {
        const value = parseFloat(reading.value);
        
        // Simple threshold-based anomaly detection
        const thresholds = {
            temperature: { min: -10, max: 50 },
            humidity: { min: 0, max: 100 },
            pressure: { min: 900, max: 1100 },
            light: { min: 0, max: 1000 }
        };
        
        const threshold = thresholds[reading.sensorType];
        return threshold && (value < threshold.min || value > threshold.max);
    }

    // Caching
    async getFromCache(key) {
        const cacheFile = path.join(this.cacheDir, `${key}.json`);
        
        try {
            const cached = await fs.readJson(cacheFile);
            const age = Date.now() - new Date(cached.timestamp).getTime();
            
            if (age < cached.ttl) {
                return cached.data;
            } else {
                // Cache expired
                await fs.remove(cacheFile);
                return null;
            }
        } catch (error) {
            return null;
        }
    }

    async saveToCache(key, data, ttl = '1h') {
        const cacheFile = path.join(this.cacheDir, `${key}.json`);
        
        const ttlMs = this.parseTTL(ttl);
        
        await fs.writeJson(cacheFile, {
            key,
            data,
            timestamp: new Date().toISOString(),
            ttl: ttlMs
        }, { spaces: 2 });
    }

    parseTTL(ttl) {
        const match = ttl.match(/^(\d+)([smhd])$/);
        if (!match) return 3600000; // Default 1 hour
        
        const value = parseInt(match[1]);
        const unit = match[2];
        
        switch (unit) {
            case 's': return value * 1000;
            case 'm': return value * 60 * 1000;
            case 'h': return value * 60 * 60 * 1000;
            case 'd': return value * 24 * 60 * 60 * 1000;
            default: return 3600000;
        }
    }
}

module.exports = AnalyticsEngine;
