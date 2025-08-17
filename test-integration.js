#!/usr/bin/env node

/**
 * DataCorp Platform Integration Test
 */

const DataIngestion = require('./src/data-ingestion/ingestion-manager');
const StorageManager = require('./src/storage/storage-manager');

async function testDataCorpIntegration() {
    console.log('🧪 Testing DataCorp Platform Integration...');
    
    const storageManager = new StorageManager();
    const dataIngestion = new DataIngestion(storageManager);
    
    try {
        // Initialize components
        await storageManager.initialize();
        await dataIngestion.initialize();
        
        console.log('\n📊 Testing data ingestion...');
        
        // Test customer data ingestion
        const customerResult = await dataIngestion.ingestData({
            source: 'customers',
            batchSize: 10,
            duration: 1000
        });
        
        console.log('✅ Customer data ingested:', customerResult.result.recordCount, 'records');
        
        // Test transaction data ingestion
        const transactionResult = await dataIngestion.ingestData({
            source: 'ecommerce', 
            batchSize: 15,
            duration: 1000
        });
        
        console.log('✅ Transaction data ingested:', transactionResult.result.recordCount, 'records');
        
        // Test IoT data ingestion
        const iotResult = await dataIngestion.ingestData({
            source: 'iot',
            batchSize: 20,
            duration: 1000
        });
        
        console.log('✅ IoT data ingested:', iotResult.result.recordCount, 'records');
        
        // Verify data in MongoDB
        console.log('\n🔍 Verifying data in MongoDB...');
        
        const customerCount = await storageManager.countDocuments('customers');
        const transactionCount = await storageManager.countDocuments('transactions');
        const iotCount = await storageManager.countDocuments('iot_sensors');
        
        console.log(`📊 Database contents:`);
        console.log(`   - Customers: ${customerCount} documents`);
        console.log(`   - Transactions: ${transactionCount} documents`);
        console.log(`   - IoT Sensors: ${iotCount} documents`);
        
        // Test aggregation
        console.log('\n📈 Testing aggregation...');
        
        const customerAgg = await storageManager.aggregateDocuments('customers', [
            { $group: { _id: '$segment', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        
        console.log('👥 Customer segments:');
        customerAgg.forEach(segment => {
            console.log(`   - ${segment._id}: ${segment.count} customers`);
        });
        
        // Get storage status
        console.log('\n💾 Storage status...');
        const status = await storageManager.getStorageStatus();
        console.log(`📊 MongoDB Collections: ${Object.keys(status.mongodb.collections).length}`);
        console.log(`📄 Total Documents: ${status.mongodb.totalDocuments}`);
        console.log(`💾 Total Size: ${storageManager.formatBytes(status.mongodb.totalSize)}`);
        
        console.log('\n🎉 All tests passed! DataCorp platform is working with real MongoDB.');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
        console.error(error.stack);
    } finally {
        await storageManager.disconnect();
    }
}

testDataCorpIntegration().catch(console.error);
