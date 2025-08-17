#!/usr/bin/env node

/**
 * Script de prueba para verificar la integración MongoDB
 */

const axios = require('axios').default || require('axios');

async function testDataIngestion() {
    try {
        console.log('🧪 Probando ingesta de datos en MongoDB...');
        
        // Test social media data
        const socialResponse = await axios.post('http://localhost:3000/api/data/ingest', {
            source: 'socialMedia',
            batchSize: 25,
            duration: 2000
        });
        
        console.log('✅ Redes sociales:', socialResponse.data.result.recordCount, 'registros');
        
        // Test e-commerce data
        const ecommerceResponse = await axios.post('http://localhost:3000/api/data/ingest', {
            source: 'ecommerce',
            batchSize: 30,
            duration: 2000
        });
        
        console.log('✅ E-commerce:', ecommerceResponse.data.result.recordCount, 'registros');
        
        // Get storage status
        const statusResponse = await axios.get('http://localhost:3000/api/storage/status');
        console.log('📊 Estado del almacenamiento:');
        console.log('   MongoDB conectado:', statusResponse.data.success);
        
        console.log('\n🎉 ¡Integración MongoDB funcionando correctamente!');
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

testDataIngestion();
