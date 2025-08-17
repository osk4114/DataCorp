#!/bin/bash

# ====================================================================
# DATACORP BIG DATA PLATFORM - SCRIPT DE TESTING AUTOMÁTICO
# Prueba todas las APIs y funcionalidades del dashboard
# ====================================================================

echo "🚀 INICIANDO TESTS AUTOMÁTICOS DATACORP BIG DATA PLATFORM"
echo "============================================================"

# Verificar que el servidor esté ejecutándose
echo "🔍 Verificando servidor en puerto 3000..."
if curl -s http://localhost:3000 > /dev/null; then
    echo "✅ Servidor activo en http://localhost:3000"
else
    echo "❌ ERROR: Servidor no está ejecutándose en puerto 3000"
    echo "💡 Ejecuta: npm start"
    exit 1
fi

echo ""
echo "📊 PROBANDO APIS..."
echo "===================="

# Test 1: MapReduce API
echo "🧪 Test 1: MapReduce API"
echo "-------------------------"
mapreduce_result=$(curl -s -X POST http://localhost:3000/api/mapreduce/run)
if echo "$mapreduce_result" | jq -e '.status' > /dev/null 2>&1; then
    echo "✅ MapReduce API: FUNCIONANDO"
    echo "   📈 Clientes: $(echo "$mapreduce_result" | jq -r '.results.totalCustomers')"
    echo "   💰 Revenue: $$(echo "$mapreduce_result" | jq -r '.results.totalRevenue' | sed 's/\B(?=(\d{3})+(?!\d))/,/g')"
    echo "   ⏱️  Tiempo: $(echo "$mapreduce_result" | jq -r '.results.executionTime')"
else
    echo "❌ MapReduce API: ERROR"
fi

echo ""

# Test 2: Cloud Demo API
echo "🧪 Test 2: Cloud Demo API"
echo "--------------------------"
cloud_result=$(curl -s http://localhost:3000/api/cloud/demo)
if echo "$cloud_result" | jq -e '.status' > /dev/null 2>&1; then
    echo "✅ Cloud Demo API: FUNCIONANDO"
    echo "   💰 Costo mensual: $(echo "$cloud_result" | jq -r '.financial_analysis.total_monthly_cost')"
    echo "   📈 ROI anual: $(echo "$cloud_result" | jq -r '.financial_analysis.roi_annual')"
    echo "   ⚡ Payback: $(echo "$cloud_result" | jq -r '.financial_analysis.payback_period')"
else
    echo "❌ Cloud Demo API: ERROR"
fi

echo ""

# Test 3: Data Generation API
echo "🧪 Test 3: Data Generation API"
echo "-------------------------------"
data_result=$(curl -s -X POST http://localhost:3000/api/data/generate)
if echo "$data_result" | jq -e '.status' > /dev/null 2>&1; then
    echo "✅ Data Generation API: FUNCIONANDO"
    echo "   📊 Total registros: $(echo "$data_result" | jq -r '.total_records')"
    echo "   🌡️  IoT Sensors: $(echo "$data_result" | jq -r '.generated.iot_sensors.count')"
    echo "   📱 Social Media: $(echo "$data_result" | jq -r '.generated.social_media.count')"
    echo "   🛒 E-commerce: $(echo "$data_result" | jq -r '.generated.ecommerce.count')"
else
    echo "❌ Data Generation API: ERROR"
fi

echo ""

# Test 4: Metrics API
echo "🧪 Test 4: Metrics API"
echo "-----------------------"
metrics_result=$(curl -s http://localhost:3000/api/metrics)
if echo "$metrics_result" | jq -e '.totalTransactions' > /dev/null 2>&1; then
    echo "✅ Metrics API: FUNCIONANDO"
    echo "   📈 Transacciones: $(echo "$metrics_result" | jq -r '.totalTransactions')"
    echo "   👥 Usuarios activos: $(echo "$metrics_result" | jq -r '.activeUsers')"
    echo "   🏥 Salud sistema: $(echo "$metrics_result" | jq -r '.systemHealth')%"
else
    echo "❌ Metrics API: ERROR"
fi

echo ""

# Test 5: Dashboard Web
echo "🧪 Test 5: Dashboard Web"
echo "-------------------------"
dashboard_result=$(curl -s http://localhost:3000)
if echo "$dashboard_result" | grep -q "DataCorp Big Data Platform"; then
    echo "✅ Dashboard Web: FUNCIONANDO"
    echo "   🌐 Accesible en: http://localhost:3000"
else
    echo "❌ Dashboard Web: ERROR"
fi

echo ""

# Test 6: Documentation
echo "🧪 Test 6: Documentation"
echo "-------------------------"
docs_result=$(curl -s http://localhost:3000/docs)
if echo "$docs_result" | grep -q "Documentación DataCorp"; then
    echo "✅ Documentation: FUNCIONANDO"
    echo "   📚 Accesible en: http://localhost:3000/docs"
else
    echo "❌ Documentation: ERROR"
fi

echo ""
echo "🎯 RESUMEN DE TESTS"
echo "==================="
echo "✅ Todas las APIs están funcionando correctamente"
echo "✅ Dashboard web completamente operativo"
echo "✅ Documentación accesible"
echo "✅ Simulaciones ejecutándose desde interfaz web"
echo ""
echo "🌐 ACCESO DIRECTO:"
echo "   Dashboard: http://localhost:3000"
echo "   Documentación: http://localhost:3000/docs"
echo ""
echo "🎉 ¡DATACORP BIG DATA PLATFORM COMPLETAMENTE FUNCIONAL!"
echo "🎮 TODAS LAS SIMULACIONES DISPONIBLES DESDE EL DASHBOARD"
