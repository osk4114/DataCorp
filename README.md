# 🚀 DataCorp Big Data Platform

## ⚡ **Setup Ultra-Rápido en Nueva Máquina**

```bash
npm install
npm start
```
**¡Listo!** Dashboard disponible en `http://localhost:3000` 🎯

## 🎯 Acceso Rápido - SERVIDOR ACTIVO EN PUERTO 3000

### **🌐 URLs Principales:**
- **Dashboard Principal**: [http://localhost:3000](http://localhost:3000) ⭐ **¡YA DISPONIBLE!**
- **Documentación**: [http://localhost:3000/docs](http://localhost:3000/docs)
- **API Metrics**: [http://localhost:3000/api/metrics](http://localhost:3000/api/metrics)
- **Cloud Demo**: [http://localhost:3000/api/cloud/demo](http://localhost:3000/api/cloud/demo)

## 🎉 ¡LISTO PARA DEMOSTRACIÓN!

El servidor está **ejecutándose activamente** y muestra:
- 🎮 **Simulación en tiempo real** de procesamiento Big Data
- ⚡ **MapReduce visual** con progreso y resultados
- 📊 **Métricas dinámicas** actualizadas cada 2 segundos  
- 📚 **Documentación completa** accesible desde la web
- ☁️ **Integración cloud** con análisis de costos
- 🛡️ **Framework compliance** GDPR ready

---

## 🏗️ **Setup en Nueva Máquina**

### **Prerequisitos**
- ✅ Node.js v16+ ([Descargar](https://nodejs.org/))
- ✅ npm (incluido con Node.js)

### **Instalación (2 pasos)**
```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar plataforma  
npm start
```

### **Verificación**
- Dashboard: `http://localhost:3000` ✅
- Presiona "Iniciar Simulación" para ver datos en vivo ⚡

📖 **Guía completa**: Ver `SETUP.md` para troubleshooting y opciones avanzadas

---

## 📋 Descripción del Proyecto

Solución integral de Big Data para DataCorp que combina tecnologías modernas de JavaScript/Node.js con la potencia de Hadoop y MapReduce para el procesamiento de datos masivos.

## Arquitectura del Sistema

### Componentes Principales

1. **Data Ingestion** (`src/data-ingestion/`)
   - Generadores de datos simulados (IoT, redes sociales, e-commerce)
   - Conectores para fuentes de datos reales
   - Sistema de streaming en tiempo real

2. **Data Processing** (`src/data-processing/`)
   - Implementación de MapReduce en JavaScript
   - Integración con Hadoop
   - Procesamiento de streams

3. **Storage** (`src/storage/`)
   - Configuración de MongoDB/NoSQL
   - Simulación de HDFS
   - Gestión de almacenamiento en la nube

4. **Analytics** (`src/analytics/`)
   - Algoritmos de análisis de datos
   - Extracción de insights de negocio
   - Análisis de tendencias de clientes

5. **Dashboard** (`src/dashboard/`)
   - Interfaz web para visualización
   - APIs REST para acceso a datos
   - Monitoreo en tiempo real

## Fuentes de Datos

- **Redes Sociales**: Simulación de posts, interacciones, tendencias
- **E-commerce**: Transacciones, productos, comportamiento de compra
- **IoT Sensors**: Datos de sensores, telemetría, métricas ambientales
- **Customer Records**: Perfiles de clientes, historial, preferencias

## Tecnologías Utilizadas

- **Backend**: Node.js, Express
- **Base de Datos**: MongoDB, Mongoose
- **Streaming**: Kafka, WebSockets, Socket.io
- **Big Data**: Hadoop, HDFS, MapReduce
- **Visualización**: D3.js, Chart.js
- **Procesamiento**: Highland.js, Lodash

## Instalación

### Prerrequisitos

- Node.js >= 16.0.0
- Java 8+ (para Hadoop)
- MongoDB
- Git

### Instalación Rápida

```bash
# Clonar el proyecto
git clone <repository-url>
cd datacorp-bigdata-solution

# Instalar dependencias de Node.js
npm install

# Instalar Hadoop (script automatizado)
npm run install:hadoop

# Iniciar Hadoop
npm run hadoop:start

# Generar datos de ejemplo
npm run data:generate
```

## Uso

### Comandos Principales

```bash
# Iniciar la aplicación principal
npm start

# Modo desarrollo con auto-reload
npm dev

# Iniciar dashboard web
npm run dashboard

# Ejecutar ejemplo de MapReduce
npm run mapreduce:example

# Detener Hadoop
npm run hadoop:stop
```

### Estructura de Directorios

```
datacorp-bigdata-solution/
├── src/
│   ├── data-ingestion/      # Ingesta de datos
│   ├── data-processing/     # Procesamiento MapReduce
│   ├── storage/            # Gestión de almacenamiento
│   ├── analytics/          # Análisis de datos
│   └── dashboard/          # Interfaz web
├── hadoop/                 # Configuración Hadoop
├── data/                   # Datos de ejemplo
├── scripts/               # Scripts de instalación
└── docs/                  # Documentación técnica
```

## Casos de Uso

### 1. Análisis de Tendencias de Clientes
Procesamiento de datos de compras y comportamiento para identificar patrones de consumo.

### 2. Monitoreo IoT en Tiempo Real
Ingesta y análisis de datos de sensores para alertas y métricas operacionales.

### 3. Análisis de Sentimientos en Redes Sociales
Procesamiento de posts y comentarios para análisis de marca y tendencias.

## Desarrollo

Para contribuir al proyecto:

1. Fork el repositorio
2. Crea una branch para tu feature
3. Implementa los cambios
4. Ejecuta las pruebas
5. Crea un Pull Request

## Licencia

MIT License - ver archivo LICENSE para detalles.

---

**DataCorp Development Team**
