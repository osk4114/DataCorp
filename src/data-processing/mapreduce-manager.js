/**
 * DataCorp MapReduce Manager
 * 
 * Implements MapReduce processing patterns in JavaScript
 * and provides integration with Hadoop for large-scale processing
 */

const fs = require('fs-extra');
const path = require('path');
const { spawn } = require('child_process');
const EventEmitter = require('events');

class MapReduceManager extends EventEmitter {
    constructor() {
        super();
        this.hadoopHome = process.env.HADOOP_HOME || '/opt/hadoop';
        this.dataDir = path.join(process.cwd(), 'data');
        this.outputDir = path.join(this.dataDir, 'processed');
        this.tempDir = path.join(this.dataDir, 'temp');
    }

    async initialize() {
        console.log('🔄 Initializing MapReduce Manager...');
        
        // Ensure directories exist
        await fs.ensureDir(this.outputDir);
        await fs.ensureDir(this.tempDir);
        
        // Check if Hadoop is available
        this.hadoopAvailable = await this.checkHadoopAvailability();
        
        if (this.hadoopAvailable) {
            console.log('✅ Hadoop integration available');
        } else {
            console.log('⚠️  Hadoop not available, using JavaScript-only implementation');
        }

        console.log('✅ MapReduce Manager initialized');
    }

    async checkHadoopAvailability() {
        try {
            const hadoopBin = path.join(this.hadoopHome, 'bin', 'hadoop');
            const exists = await fs.pathExists(hadoopBin);
            
            if (!exists) return false;
            
            // Test Hadoop command
            return new Promise((resolve) => {
                const process = spawn(hadoopBin, ['version'], { stdio: 'pipe' });
                process.on('exit', (code) => resolve(code === 0));
                process.on('error', () => resolve(false));
                setTimeout(() => {
                    process.kill();
                    resolve(false);
                }, 5000);
            });
        } catch (error) {
            return false;
        }
    }

    async runMapReduce(config) {
        const {
            inputPath,
            outputPath,
            mapFunction,
            reduceFunction,
            useHadoop = false,
            jobName = 'datacorp_mapreduce'
        } = config;

        console.log(`🚀 Starting MapReduce job: ${jobName}`);

        if (useHadoop && this.hadoopAvailable) {
            return await this.runHadoopMapReduce(config);
        } else {
            return await this.runJavaScriptMapReduce(config);
        }
    }

    async runJavaScriptMapReduce(config) {
        const {
            inputPath,
            outputPath,
            mapFunction,
            reduceFunction,
            combinerFunction,
            jobName = 'js_mapreduce'
        } = config;

        console.log(`📊 Running JavaScript MapReduce: ${jobName}`);
        
        const startTime = Date.now();
        
        try {
            // Step 1: Read input data
            console.log('📖 Reading input data...');
            const inputData = await this.readInputData(inputPath);
            
            // Step 2: Map phase
            console.log('🗺️  Executing map phase...');
            const mappedData = await this.executeMapPhase(inputData, mapFunction);
            
            // Step 3: Shuffle and sort
            console.log('🔄 Shuffling and sorting...');
            const shuffledData = this.shuffleAndSort(mappedData);
            
            // Step 4: Combiner phase (optional)
            let combinedData = shuffledData;
            if (combinerFunction) {
                console.log('🔗 Executing combiner phase...');
                combinedData = this.executeCombinerPhase(shuffledData, combinerFunction);
            }
            
            // Step 5: Reduce phase
            console.log('📉 Executing reduce phase...');
            const reducedData = await this.executeReducePhase(combinedData, reduceFunction);
            
            // Step 6: Write output
            console.log('💾 Writing output...');
            await this.writeOutput(reducedData, outputPath);
            
            const duration = Date.now() - startTime;
            
            const result = {
                jobName,
                type: 'javascript',
                inputRecords: inputData.length,
                outputRecords: reducedData.length,
                duration,
                outputPath,
                success: true
            };

            console.log(`✅ MapReduce job completed in ${duration}ms`);
            console.log(`   Input records: ${result.inputRecords}`);
            console.log(`   Output records: ${result.outputRecords}`);
            
            this.emit('jobComplete', result);
            return result;

        } catch (error) {
            console.error(`❌ MapReduce job failed:`, error.message);
            throw error;
        }
    }

    async readInputData(inputPath) {
        const fullPath = path.resolve(inputPath);
        
        if (!(await fs.pathExists(fullPath))) {
            throw new Error(`Input path does not exist: ${fullPath}`);
        }

        const stat = await fs.stat(fullPath);
        
        if (stat.isDirectory()) {
            // Read all JSON files in directory
            const files = await fs.readdir(fullPath);
            const jsonFiles = files.filter(f => f.endsWith('.json') || f.endsWith('.jsonl'));
            
            let allData = [];
            for (const file of jsonFiles) {
                const filePath = path.join(fullPath, file);
                const fileData = await this.readSingleFile(filePath);
                allData = allData.concat(fileData);
            }
            return allData;
        } else {
            // Read single file
            return await this.readSingleFile(fullPath);
        }
    }

    async readSingleFile(filePath) {
        const content = await fs.readFile(filePath, 'utf8');
        
        if (filePath.endsWith('.jsonl')) {
            // JSONL format - one JSON object per line
            return content.split('\n')
                .filter(line => line.trim())
                .map(line => JSON.parse(line));
        } else {
            // Regular JSON format
            const parsed = JSON.parse(content);
            
            // Handle different JSON structures
            if (Array.isArray(parsed)) {
                return parsed;
            } else if (parsed.data && Array.isArray(parsed.data)) {
                return parsed.data;
            } else {
                return [parsed];
            }
        }
    }

    async executeMapPhase(inputData, mapFunction) {
        const mappedResults = [];
        
        for (let i = 0; i < inputData.length; i++) {
            const record = inputData[i];
            
            try {
                const mapResult = await mapFunction(record, i);
                
                // mapFunction should return array of [key, value] pairs
                if (Array.isArray(mapResult)) {
                    mappedResults.push(...mapResult);
                } else if (mapResult) {
                    mappedResults.push(mapResult);
                }
            } catch (error) {
                console.warn(`⚠️  Map function failed for record ${i}:`, error.message);
            }
            
            // Progress reporting
            if (i % 1000 === 0 && i > 0) {
                console.log(`   Mapped ${i}/${inputData.length} records`);
            }
        }
        
        return mappedResults;
    }

    shuffleAndSort(mappedData) {
        // Group by key
        const grouped = {};
        
        for (const [key, value] of mappedData) {
            if (!grouped[key]) {
                grouped[key] = [];
            }
            grouped[key].push(value);
        }
        
        // Sort keys
        const sortedKeys = Object.keys(grouped).sort();
        
        return sortedKeys.map(key => [key, grouped[key]]);
    }

    executeCombinerPhase(shuffledData, combinerFunction) {
        return shuffledData.map(([key, values]) => {
            try {
                const combinedValue = combinerFunction(key, values);
                return [key, combinedValue];
            } catch (error) {
                console.warn(`⚠️  Combiner function failed for key ${key}:`, error.message);
                return [key, values];
            }
        });
    }

    async executeReducePhase(shuffledData, reduceFunction) {
        const reducedResults = [];
        
        for (let i = 0; i < shuffledData.length; i++) {
            const [key, values] = shuffledData[i];
            
            try {
                const reduceResult = await reduceFunction(key, values);
                
                if (reduceResult !== null && reduceResult !== undefined) {
                    reducedResults.push({ key, value: reduceResult });
                }
            } catch (error) {
                console.warn(`⚠️  Reduce function failed for key ${key}:`, error.message);
            }
            
            // Progress reporting
            if (i % 100 === 0 && i > 0) {
                console.log(`   Reduced ${i}/${shuffledData.length} key groups`);
            }
        }
        
        return reducedResults;
    }

    async writeOutput(data, outputPath) {
        const fullPath = path.resolve(outputPath);
        await fs.ensureDir(path.dirname(fullPath));
        
        if (fullPath.endsWith('.jsonl')) {
            // Write as JSONL
            const lines = data.map(item => JSON.stringify(item)).join('\n');
            await fs.writeFile(fullPath, lines);
        } else {
            // Write as JSON
            await fs.writeJson(fullPath, data, { spaces: 2 });
        }
    }

    // Predefined MapReduce jobs for common analytics tasks
    async analyzeCustomerTrends(inputPath) {
        console.log('🔍 Analyzing customer trends...');
        
        return await this.runMapReduce({
            inputPath,
            outputPath: path.join(this.outputDir, 'customer_trends.json'),
            jobName: 'customer_trends_analysis',
            mapFunction: this.mapCustomerTrends,
            reduceFunction: this.reduceCustomerTrends
        });
    }

    mapCustomerTrends(record) {
        const results = [];
        
        // Extract trends based on data type
        if (record.dataSource === 'ecommerce' || record.category) {
            // E-commerce trend by category
            results.push([`category_${record.category}`, {
                revenue: record.totalPrice || record.unitPrice || 0,
                transactions: 1,
                customers: new Set([record.customerId])
            }]);
            
            // Trend by time (hour of day)
            const hour = new Date(record.timestamp).getHours();
            results.push([`hour_${hour}`, {
                revenue: record.totalPrice || record.unitPrice || 0,
                transactions: 1
            }]);
        }
        
        if (record.dataSource === 'socialMedia' || record.platform) {
            // Social media sentiment trends
            results.push([`sentiment_${record.sentiment}`, {
                posts: 1,
                engagement: (record.likes || 0) + (record.shares || 0) + (record.comments || 0)
            }]);
            
            // Platform trends
            results.push([`platform_${record.platform}`, {
                posts: 1,
                engagement: (record.likes || 0) + (record.shares || 0) + (record.comments || 0)
            }]);
        }
        
        if (record.dataSource === 'customers' || record.loyaltyLevel) {
            // Customer segment trends
            results.push([`loyalty_${record.loyaltyLevel}`, {
                customers: 1,
                totalSpent: record.totalSpent || 0
            }]);
        }
        
        return results;
    }

    reduceCustomerTrends(key, values) {
        const result = {
            type: key.split('_')[0],
            category: key.split('_')[1],
            count: 0
        };
        
        for (const value of values) {
            if (value.revenue !== undefined) {
                result.totalRevenue = (result.totalRevenue || 0) + value.revenue;
                result.transactions = (result.transactions || 0) + value.transactions;
            }
            
            if (value.posts !== undefined) {
                result.posts = (result.posts || 0) + value.posts;
                result.totalEngagement = (result.totalEngagement || 0) + value.engagement;
            }
            
            if (value.customers !== undefined) {
                result.customers = (result.customers || 0) + value.customers;
                result.totalSpent = (result.totalSpent || 0) + value.totalSpent;
            }
            
            result.count++;
        }
        
        // Calculate averages
        if (result.transactions) {
            result.avgRevenuePerTransaction = result.totalRevenue / result.transactions;
        }
        
        if (result.posts) {
            result.avgEngagementPerPost = result.totalEngagement / result.posts;
        }
        
        if (result.customers) {
            result.avgSpentPerCustomer = result.totalSpent / result.customers;
        }
        
        return result;
    }

    async wordCount(inputPath) {
        console.log('📝 Running word count analysis...');
        
        return await this.runMapReduce({
            inputPath,
            outputPath: path.join(this.outputDir, 'word_count.json'),
            jobName: 'word_count',
            mapFunction: this.mapWordCount,
            reduceFunction: this.reduceWordCount
        });
    }

    mapWordCount(record) {
        const results = [];
        
        // Extract text content from different data types
        let textContent = '';
        
        if (record.content) {
            textContent = record.content;
        } else if (record.product) {
            textContent = record.product;
        } else if (record.firstName && record.lastName) {
            textContent = `${record.firstName} ${record.lastName}`;
        }
        
        if (textContent) {
            // Split into words and clean
            const words = textContent.toLowerCase()
                .replace(/[^\w\s]/g, '')
                .split(/\s+/)
                .filter(word => word.length > 2); // Ignore short words
            
            for (const word of words) {
                results.push([word, 1]);
            }
        }
        
        return results;
    }

    reduceWordCount(key, values) {
        return values.reduce((sum, count) => sum + count, 0);
    }

    async runHadoopMapReduce(config) {
        // Implementation for Hadoop streaming
        console.log('🐘 Running Hadoop MapReduce...');
        
        // This would involve creating mapper and reducer scripts
        // and submitting them to Hadoop via streaming
        throw new Error('Hadoop MapReduce implementation not yet available');
    }

    async getJobHistory() {
        const historyFile = path.join(this.outputDir, 'job_history.json');
        
        try {
            return await fs.readJson(historyFile);
        } catch (error) {
            return [];
        }
    }

    async saveJobHistory(jobResult) {
        const historyFile = path.join(this.outputDir, 'job_history.json');
        
        try {
            const history = await this.getJobHistory();
            history.push({
                ...jobResult,
                timestamp: new Date().toISOString()
            });
            
            // Keep only last 100 jobs
            if (history.length > 100) {
                history.splice(0, history.length - 100);
            }
            
            await fs.writeJson(historyFile, history, { spaces: 2 });
        } catch (error) {
            console.warn('Failed to save job history:', error.message);
        }
    }
}

module.exports = MapReduceManager;
