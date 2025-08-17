#!/usr/bin/env node

/**
 * Quick test to verify MongoDB integration
 */

const { MongoClient } = require('mongodb');

async function testMongoDB() {
    console.log('🧪 Testing MongoDB connection...');
    
    const client = new MongoClient('mongodb://localhost:27017');
    
    try {
        await client.connect();
        console.log('✅ Connected to MongoDB');
        
        const db = client.db('datacorp');
        
        // Test collections
        const collections = await db.listCollections().toArray();
        console.log(`📚 Found ${collections.length} collections:`);
        collections.forEach(col => console.log(`   - ${col.name}`));
        
        // Test insert
        const testData = {
            customerId: 'test_123',
            name: 'Test Customer',
            email: 'test@datacorp.com',
            timestamp: new Date()
        };
        
        const result = await db.collection('customers').insertOne(testData);
        console.log(`✅ Inserted test document with ID: ${result.insertedId}`);
        
        // Test query
        const customer = await db.collection('customers').findOne({ customerId: 'test_123' });
        console.log(`🔍 Found customer: ${customer.name}`);
        
        // Test count
        const count = await db.collection('customers').countDocuments();
        console.log(`📊 Total customers: ${count}`);
        
        // Clean up
        await db.collection('customers').deleteOne({ customerId: 'test_123' });
        console.log('🧹 Cleaned up test data');
        
    } catch (error) {
        console.error('❌ MongoDB test failed:', error.message);
    } finally {
        await client.close();
        console.log('🔌 Disconnected from MongoDB');
    }
}

testMongoDB().catch(console.error);
