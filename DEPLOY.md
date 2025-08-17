# 🚀 DataCorp Big Data Platform - Deploy Guide

## Acceso Rápido via VS Code Ports

### 🎯 Método 1: Deploy Automático (Recomendado)
1. **Abrir Command Palette**: `Ctrl+Shift+P` / `Cmd+Shift+P`
2. **Ejecutar Task**: Buscar "Tasks: Run Task"
3. **Seleccionar**: "📊 Deploy DataCorp Platform"
4. **Acceso**: VS Code detectará automáticamente el puerto 3000

### 🎯 Método 2: Launch & Debug
1. **Ir a la pestaña Debug**: `Ctrl+Shift+D` / `Cmd+Shift+D`
2. **Seleccionar**: "🚀 Launch DataCorp Platform"
3. **Ejecutar**: Presionar `F5` o el botón ▶️
4. **Acceso**: VS Code forward del puerto 3000 automáticamente

### 🎯 Método 3: Terminal Integrado
```bash
# En el terminal integrado de VS Code
npm start
# o
node server.js
```

## 🌐 Acceso al Dashboard

### A través de VS Code Ports
- VS Code detectará automáticamente el puerto 3000
- Aparecerá una notificación para "Open in Browser"
- También disponible en la pestaña "PORTS" del panel inferior

### URLs Disponibles
- **Dashboard Principal**: `http://localhost:3000`
- **Documentación**: `http://localhost:3000/docs`
- **API Status**: `http://localhost:3000/api/simulation/status`

## 📊 Funcionalidades Disponibles

### Panel de Control
- ✅ **Simulación en Tiempo Real**: Métricas y gráficos dinámicos
- ✅ **MapReduce Analytics**: Procesamiento de datos en tiempo real
- ✅ **Test Completo**: Validación automática de todas las APIs
- ✅ **Monitoreo**: Logs del sistema en tiempo real

### APIs REST
- `POST /api/simulation/start` - Iniciar simulación
- `POST /api/simulation/stop` - Detener simulación
- `GET /api/simulation/status` - Estado de la simulación
- `POST /api/mapreduce/run` - Ejecutar análisis MapReduce
- `GET /api/cloud/demo` - Demo de integración cloud
- `POST /api/data/generate` - Generar datasets de prueba
- `GET /api/metrics` - Métricas actuales del sistema

## 🛠️ Desarrollo

### Hot Reload
El servidor incluye auto-restart en desarrollo. Los cambios en `server.js` reiniciarán automáticamente el servidor.

### Debugging
- **Breakpoints**: Configurar en el código y usar F5 para debug
- **Console Logs**: Visible en el terminal integrado
- **Network Monitoring**: Usar las Dev Tools del browser

## 🚀 Estado del Deploy

✅ **Configuración VS Code**: Completa  
✅ **Port Forwarding**: Automático  
✅ **Tasks & Launch**: Configurado  
✅ **Dashboard**: Operativo  
✅ **APIs**: Todas funcionales  
✅ **WebSocket**: Tiempo real activo  
✅ **Documentación**: Accesible  

## 🎯 Quick Start
1. Abrir VS Code en la carpeta DATACORP
2. Presionar `Ctrl+Shift+P`
3. Buscar "Tasks: Run Task"
4. Seleccionar "📊 Deploy DataCorp Platform"
5. ¡Listo! El dashboard estará disponible via VS Code ports

---
**DataCorp Big Data Platform** - Solución empresarial completa para análisis de Big Data
