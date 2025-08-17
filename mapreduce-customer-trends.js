#!/usr/bin/env node

/**
 * DataCorp - Ejemplo Práctico MapReduce
 * Análisis de Tendencias de Clientes con Spark en Google Cloud
 */

class CustomerTrendsMapReduce {
    constructor() {
        this.inputData = this.generateSampleData();
    }

    // Generar datos de muestra para el ejemplo
    generateSampleData() {
        const regions = ['Norte', 'Sur', 'Este', 'Oeste', 'Centro'];
        const categories = ['Electrónicos', 'Ropa', 'Hogar', 'Deportes', 'Libros'];
        const timeSlots = ['Mañana', 'Tarde', 'Noche'];
        
        const data = [];
        
        // Simular 10,000 transacciones
        for (let i = 0; i < 10000; i++) {
            data.push({
                transactionId: `TXN_${i.toString().padStart(6, '0')}`,
                customerId: `CUST_${Math.floor(Math.random() * 2000)}`,
                region: regions[Math.floor(Math.random() * regions.length)],
                category: categories[Math.floor(Math.random() * categories.length)],
                timeSlot: timeSlots[Math.floor(Math.random() * timeSlots.length)],
                amount: Math.floor(Math.random() * 1000) + 50,
                timestamp: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000), // Últimos 90 días
                customerAge: Math.floor(Math.random() * 50) + 18,
                paymentMethod: ['Tarjeta', 'Efectivo', 'Digital'][Math.floor(Math.random() * 3)]
            });
        }
        
        return data;
    }

    // FASE MAP: Extraer y transformar datos por región-categoría-hora
    mapPhase() {
        console.log('🗺️  FASE MAP: Extrayendo patrones de compra...');
        
        const mappedData = new Map();
        
        this.inputData.forEach(transaction => {
            // Crear clave compuesta: región_categoría_franja_horaria
            const key = `${transaction.region}_${transaction.category}_${transaction.timeSlot}`;
            
            // Crear valor con datos relevantes
            const value = {
                amount: transaction.amount,
                customerId: transaction.customerId,
                customerAge: transaction.customerAge,
                paymentMethod: transaction.paymentMethod,
                timestamp: transaction.timestamp
            };
            
            // Agrupar por clave
            if (!mappedData.has(key)) {
                mappedData.set(key, []);
            }
            mappedData.get(key).push(value);
        });
        
        console.log(`   ✅ Procesadas ${this.inputData.length} transacciones`);
        console.log(`   ✅ Generadas ${mappedData.size} claves únicas`);
        
        return mappedData;
    }

    // FASE SHUFFLE: Automática - ya agrupado por clave en Map
    shufflePhase(mappedData) {
        console.log('🔀 FASE SHUFFLE: Distribuyendo datos entre nodos...');
        
        // En un cluster real, esto distribuiría datos entre múltiples nodos
        // Aquí simulamos la distribución
        const partitions = new Map();
        const numPartitions = 4; // Simular 4 nodos de procesamiento
        
        mappedData.forEach((values, key) => {
            const partition = this.hashPartition(key, numPartitions);
            
            if (!partitions.has(partition)) {
                partitions.set(partition, new Map());
            }
            partitions.get(partition).set(key, values);
        });
        
        console.log(`   ✅ Datos distribuidos en ${numPartitions} particiones`);
        partitions.forEach((partition, nodeId) => {
            console.log(`      Nodo ${nodeId}: ${partition.size} claves`);
        });
        
        return partitions;
    }

    // Función hash para distribución de particiones
    hashPartition(key, numPartitions) {
        let hash = 0;
        for (let i = 0; i < key.length; i++) {
            hash = ((hash << 5) - hash + key.charCodeAt(i)) & 0xffffffff;
        }
        return Math.abs(hash) % numPartitions;
    }

    // FASE REDUCE: Calcular tendencias y métricas de negocio
    reducePhase(partitions) {
        console.log('📊 FASE REDUCE: Calculando tendencias y métricas...');
        
        const finalResults = [];
        
        partitions.forEach((partition, nodeId) => {
            console.log(`   🔄 Procesando Nodo ${nodeId}...`);
            
            partition.forEach((transactions, key) => {
                const [region, category, timeSlot] = key.split('_');
                
                // Cálculos de métricas de negocio
                const metrics = this.calculateBusinessMetrics(transactions);
                
                const trend = {
                    region: region,
                    category: category,
                    timeSlot: timeSlot,
                    totalRevenue: metrics.totalRevenue,
                    uniqueCustomers: metrics.uniqueCustomers,
                    avgTransactionValue: metrics.avgTransactionValue,
                    transactions: metrics.transactionCount,
                    customerRetention: metrics.customerRetention,
                    avgCustomerAge: metrics.avgCustomerAge,
                    topPaymentMethod: metrics.topPaymentMethod,
                    revenueGrowth: metrics.revenueGrowth,
                    customerSegment: metrics.customerSegment,
                    businessImpact: metrics.businessImpact
                };
                
                finalResults.push(trend);
            });
        });
        
        console.log(`   ✅ Generados ${finalResults.length} insights de tendencias`);
        return finalResults;
    }

    // Calcular métricas avanzadas de negocio
    calculateBusinessMetrics(transactions) {
        let totalRevenue = 0;
        const uniqueCustomers = new Set();
        let totalAge = 0;
        const paymentMethods = {};
        
        transactions.forEach(transaction => {
            totalRevenue += transaction.amount;
            uniqueCustomers.add(transaction.customerId);
            totalAge += transaction.customerAge;
            
            paymentMethods[transaction.paymentMethod] = 
                (paymentMethods[transaction.paymentMethod] || 0) + 1;
        });
        
        const transactionCount = transactions.length;
        const avgTransactionValue = totalRevenue / transactionCount;
        const customerRetention = uniqueCustomers.size / transactionCount;
        const avgCustomerAge = totalAge / transactionCount;
        
        // Método de pago más popular
        const topPaymentMethod = Object.entries(paymentMethods)
            .sort(([,a], [,b]) => b - a)[0][0];
        
        // Segmentación de clientes
        let customerSegment = 'Estándar';
        if (avgTransactionValue > 500) customerSegment = 'Premium';
        if (avgTransactionValue > 800) customerSegment = 'VIP';
        
        // Crecimiento simulado (en producción sería vs periodo anterior)
        const revenueGrowth = (Math.random() - 0.5) * 40; // -20% a +20%
        
        // Impacto en el negocio
        let businessImpact = 'Medio';
        if (totalRevenue > 50000) businessImpact = 'Alto';
        if (totalRevenue > 100000) businessImpact = 'Crítico';
        
        return {
            totalRevenue,
            uniqueCustomers: uniqueCustomers.size,
            avgTransactionValue,
            transactionCount,
            customerRetention,
            avgCustomerAge,
            topPaymentMethod,
            revenueGrowth,
            customerSegment,
            businessImpact
        };
    }

    // Generar insights para toma de decisiones
    generateBusinessInsights(results) {
        console.log('\n💡 INSIGHTS PARA TOMA DE DECISIONES:\n');
        
        // Top 5 segmentos más rentables
        const topSegments = results
            .sort((a, b) => b.totalRevenue - a.totalRevenue)
            .slice(0, 5);
        
        console.log('🎯 TOP 5 SEGMENTOS MÁS RENTABLES:');
        topSegments.forEach((segment, index) => {
            console.log(`   ${index + 1}. ${segment.region} - ${segment.category} (${segment.timeSlot})`);
            console.log(`      💰 Ingresos: $${segment.totalRevenue.toLocaleString()}`);
            console.log(`      👥 Clientes: ${segment.uniqueCustomers}`);
            console.log(`      📊 Ticket promedio: $${segment.avgTransactionValue.toFixed(2)}`);
            console.log(`      🎫 Segmento: ${segment.customerSegment}`);
            console.log('');
        });
        
        // Análisis por región
        const regionAnalysis = new Map();
        results.forEach(item => {
            if (!regionAnalysis.has(item.region)) {
                regionAnalysis.set(item.region, {
                    totalRevenue: 0,
                    customers: 0,
                    transactions: 0
                });
            }
            const region = regionAnalysis.get(item.region);
            region.totalRevenue += item.totalRevenue;
            region.customers += item.uniqueCustomers;
            region.transactions += item.transactions;
        });
        
        console.log('🗺️  ANÁLISIS POR REGIÓN:');
        Array.from(regionAnalysis.entries())
            .sort(([,a], [,b]) => b.totalRevenue - a.totalRevenue)
            .forEach(([region, data]) => {
                console.log(`   📍 ${region}: $${data.totalRevenue.toLocaleString()} (${data.customers} clientes)`);
            });
        
        // Recomendaciones estratégicas
        console.log('\n📋 RECOMENDACIONES ESTRATÉGICAS:');
        
        const bestRegion = Array.from(regionAnalysis.entries())
            .sort(([,a], [,b]) => b.totalRevenue - a.totalRevenue)[0][0];
        
        const bestTimeSlot = results
            .reduce((acc, curr) => {
                acc[curr.timeSlot] = (acc[curr.timeSlot] || 0) + curr.totalRevenue;
                return acc;
            }, {});
        
        const peakTime = Object.entries(bestTimeSlot)
            .sort(([,a], [,b]) => b - a)[0][0];
        
        const bestCategory = results
            .reduce((acc, curr) => {
                acc[curr.category] = (acc[curr.category] || 0) + curr.totalRevenue;
                return acc;
            }, {});
        
        const topCategory = Object.entries(bestCategory)
            .sort(([,a], [,b]) => b - a)[0][0];
        
        console.log(`   1. 🎯 ENFOCAR EXPANSIÓN en región ${bestRegion}`);
        console.log(`   2. ⏰ OPTIMIZAR INVENTARIO para franja ${peakTime}`);
        console.log(`   3. 📦 PROMOVER CATEGORÍA ${topCategory}`);
        console.log(`   4. 💳 IMPULSAR pagos digitales (tendencia creciente)`);
        console.log(`   5. 👥 DESARROLLAR programa VIP para clientes premium`);
        
        return {
            topSegments,
            regionAnalysis: Array.from(regionAnalysis.entries()),
            recommendations: {
                bestRegion,
                peakTime,
                topCategory
            }
        };
    }

    // Implementación en Google Cloud Dataproc
    generateDataprocCode() {
        console.log('\n💻 IMPLEMENTACIÓN EN GOOGLE CLOUD DATAPROC:\n');
        
        const sparkCode = `
# Configuración del cluster Spark en Dataproc
from pyspark.sql import SparkSession
from pyspark.sql.functions import *
from pyspark.sql.types import *

# Inicializar Spark
spark = SparkSession.builder \\
    .appName("DataCorp-CustomerTrends") \\
    .config("spark.sql.adaptive.enabled", "true") \\
    .config("spark.sql.adaptive.coalescePartitions.enabled", "true") \\
    .getOrCreate()

# Leer datos desde Google Cloud Storage
df = spark.read.parquet("gs://datacorp-raw-data/transactions/")

# MAP PHASE: Transformar y agrupar datos
mapped_df = df.select(
    concat_ws("_", col("region"), col("category"), col("time_slot")).alias("key"),
    struct(
        col("amount"),
        col("customer_id"),
        col("customer_age"),
        col("payment_method"),
        col("timestamp")
    ).alias("value")
).groupBy("key").agg(collect_list("value").alias("transactions"))

# REDUCE PHASE: Calcular métricas
result = mapped_df.select(
    split(col("key"), "_").getItem(0).alias("region"),
    split(col("key"), "_").getItem(1).alias("category"),
    split(col("key"), "_").getItem(2).alias("time_slot"),
    
    # Métricas de negocio
    expr("aggregate(transactions, 0, (acc, x) -> acc + x.amount)").alias("total_revenue"),
    size(array_distinct(expr("transform(transactions, x -> x.customer_id)"))).alias("unique_customers"),
    expr("aggregate(transactions, 0, (acc, x) -> acc + x.amount) / size(transactions)").alias("avg_transaction_value"),
    size(col("transactions")).alias("transaction_count"),
    
    # Métricas avanzadas
    expr("avg(transform(transactions, x -> x.customer_age))").alias("avg_customer_age"),
    expr("mode(transform(transactions, x -> x.payment_method))").alias("top_payment_method")
)

# Guardar resultados en BigQuery para análisis
result.write \\
    .format("bigquery") \\
    .option("table", "datacorp.customer_trends") \\
    .mode("overwrite") \\
    .save()

# Crear vista materializada para dashboard
spark.sql("""
    CREATE OR REPLACE VIEW datacorp.top_performing_segments AS
    SELECT region, category, time_slot, total_revenue,
           RANK() OVER (ORDER BY total_revenue DESC) as rank
    FROM datacorp.customer_trends
    WHERE total_revenue > 10000
    ORDER BY total_revenue DESC
    LIMIT 50
""")
`;
        
        console.log('📄 Código Spark/PySpark generado para Dataproc:');
        console.log(sparkCode);
        
        const deploymentCommands = `
# Comandos para despliegue en Google Cloud

# 1. Crear cluster Dataproc
gcloud dataproc clusters create datacorp-analytics \\
    --zone=us-central1-a \\
    --num-workers=10 \\
    --worker-machine-type=n1-standard-4 \\
    --enable-autoscaling \\
    --max-workers=20 \\
    --initialization-actions=gs://datacorp-scripts/setup-bigquery.sh

# 2. Subir código a Cloud Storage
gsutil cp customer_trends_analysis.py gs://datacorp-code/

# 3. Ejecutar job MapReduce
gcloud dataproc jobs submit pyspark \\
    --cluster=datacorp-analytics \\
    --files=gs://datacorp-code/customer_trends_analysis.py \\
    gs://datacorp-code/customer_trends_analysis.py

# 4. Programar ejecución diaria
gcloud scheduler jobs create http datacorp-daily-trends \\
    --schedule="0 6 * * *" \\
    --uri="https://dataproc.googleapis.com/v1/projects/datacorp-project/regions/us-central1/jobs:submit" \\
    --http-method=POST
`;
        
        console.log('\n🚀 Comandos de despliegue:');
        console.log(deploymentCommands);
    }

    // Ejecutar análisis completo
    async runCompleteAnalysis() {
        console.log('🔥 DATACORP - ANÁLISIS MAPREDUCE DE TENDENCIAS DE CLIENTES\n');
        console.log('📊 Dataset: 10,000 transacciones de los últimos 90 días\n');
        
        // Ejecutar fases MapReduce
        const mappedData = this.mapPhase();
        console.log('');
        
        const shuffledData = this.shufflePhase(mappedData);
        console.log('');
        
        const results = this.reducePhase(shuffledData);
        console.log('');
        
        // Generar insights de negocio
        const insights = this.generateBusinessInsights(results);
        
        // Mostrar implementación en cloud
        this.generateDataprocCode();
        
        console.log('\n🎉 ANÁLISIS MAPREDUCE COMPLETADO');
        console.log(`   📈 ${results.length} segmentos analizados`);
        console.log(`   💰 Revenue total procesado: $${results.reduce((sum, r) => sum + r.totalRevenue, 0).toLocaleString()}`);
        console.log(`   👥 ${results.reduce((sum, r) => sum + r.uniqueCustomers, 0)} clientes únicos identificados`);
        
        return { results, insights };
    }
}

// Ejecutar análisis
const analyzer = new CustomerTrendsMapReduce();
analyzer.runCompleteAnalysis().catch(console.error);
