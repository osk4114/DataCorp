#!/bin/bash

echo "============================================================"
echo "🚀 DATACORP BIG DATA PLATFORM - DEPLOY SCRIPT"
echo "============================================================"

# Limpiar procesos existentes
echo "🧹 Limpiando procesos existentes..."
pkill -f "node server.js" 2>/dev/null || true
sleep 2

# Verificar dependencias
echo "📦 Verificando dependencias..."
if [ ! -d "node_modules" ]; then
    echo "📥 Instalando dependencias..."
    npm install
fi

# Iniciar servidor
echo "🚀 Iniciando DataCorp Platform..."
echo "============================================================"
echo "📡 Servidor disponible en: http://localhost:3000"
echo "📚 Documentación en: http://localhost:3000/docs"
echo "📊 Dashboard principal: http://localhost:3000"
echo "============================================================"
echo "💡 Acceso via VS Code:"
echo "   • Command Palette: 'Tasks: Run Task'"
echo "   • Seleccionar: '📊 Deploy DataCorp Platform'"
echo "   • O usar Debug: '🚀 Launch DataCorp Platform'"
echo "============================================================"

# Ejecutar servidor
node server.js
