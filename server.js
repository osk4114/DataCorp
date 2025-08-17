// ====================================================================
// DATACORP BIG DATA PLATFORM - SERVIDOR PRINCIPAL
// Servidor web para demostración completa de la solución Big Data
// Puerto: 3000 (configurable)
// ====================================================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const http = require('http');
const socketIo = require('socket.io');

// Configuración del servidor
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;

// Middleware de seguridad y optimización
app.use(helmet({
    contentSecurityPolicy: false, // Permitir scripts inline para demos
}));
app.use(compression());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Servir archivos estáticos
app.use('/static', express.static(path.join(__dirname, 'public')));
app.use('/css', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/css')));
app.use('/js', express.static(path.join(__dirname, 'node_modules/bootstrap/dist/js')));
app.use('/chart', express.static(path.join(__dirname, 'public/chart')));
app.use('/public', express.static(path.join(__dirname, 'public')));

// ====================================================================
// SIMULACIÓN DE DATOS EN TIEMPO REAL
// ====================================================================

class DataSimulator {
    constructor() {
        this.isRunning = false;
        this.metrics = {
            totalTransactions: 0,
            totalRevenue: 0,
            activeUsers: 0,
            processingSpeed: 0,
            systemHealth: 95,
            dataIngested: 0
        };
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        
        // Simular métricas en tiempo real cada 2 segundos
        this.interval = setInterval(() => {
            // Solo actualizar y emitir métricas si la simulación está activa
            if (this.isRunning) {
                this.updateMetrics();
                io.emit('metrics-update', this.metrics);
            }
        }, 2000);

        // Simular procesamiento MapReduce cada 10 segundos
        this.mapReduceInterval = setInterval(() => {
            // Solo ejecutar MapReduce si la simulación está activa
            if (this.isRunning) {
                this.simulateMapReduce();
            }
        }, 10000);

        console.log('🚀 Simulador de datos iniciado');
    }

    stop() {
        this.isRunning = false;
        if (this.interval) clearInterval(this.interval);
        if (this.mapReduceInterval) clearInterval(this.mapReduceInterval);
        
        // Resetear métricas al estado inicial
        this.metrics = {
            totalTransactions: 0,
            totalRevenue: 0,
            activeUsers: 0,
            processingSpeed: 0,
            systemHealth: 100,
            dataIngested: 0
        };
        
        // Resetear estado visual del MapReduce
        io.emit('mapreduce-reset');
        
        // NO enviar métricas al cliente cuando se para la simulación
        // Las métricas se quedan en el último estado válido
        
        console.log('⏹️ Simulador de datos detenido');
    }

    updateMetrics() {
        // Solo actualizar si la simulación está corriendo
        if (!this.isRunning) {
            return;
        }
        
        // Incrementos realistas
        this.metrics.totalTransactions += Math.floor(Math.random() * 50) + 10;
        this.metrics.totalRevenue += Math.floor(Math.random() * 5000) + 1000;
        this.metrics.activeUsers = Math.floor(Math.random() * 100) + 200;
        this.metrics.processingSpeed = Math.floor(Math.random() * 1000) + 500;
        this.metrics.systemHealth = Math.max(85, Math.min(100, this.metrics.systemHealth + (Math.random() - 0.5) * 2));
        this.metrics.dataIngested += Math.floor(Math.random() * 100) + 50;
    }

    simulateMapReduce() {
        // Solo ejecutar si la simulación está corriendo
        if (!this.isRunning) {
            return;
        }
        
        const jobId = `job_${Date.now()}`;
        const progress = { jobId, phase: 'Map', progress: 0 };
        
        io.emit('mapreduce-start', progress);
        
        // Simular fases de MapReduce
        const phases = ['Map', 'Shuffle', 'Reduce'];
        let currentPhase = 0;
        
        const phaseInterval = setInterval(() => {
            // Verificar que la simulación siga corriendo
            if (!this.isRunning) {
                clearInterval(phaseInterval);
                return;
            }
            
            progress.phase = phases[currentPhase];
            progress.progress += Math.random() * 30 + 10;
            
            if (progress.progress >= 100) {
                progress.progress = 100;
                currentPhase++;
                
                if (currentPhase >= phases.length) {
                    clearInterval(phaseInterval);
                    io.emit('mapreduce-complete', {
                        jobId,
                        results: this.generateMapReduceResults()
                    });
                } else {
                    progress.progress = 0;
                }
            }
            
            io.emit('mapreduce-progress', progress);
        }, 1000);
    }

    generateMapReduceResults() {
        return {
            totalRecords: Math.floor(Math.random() * 10000) + 5000,
            insights: [
                `${Math.floor(Math.random() * 30 + 10)}% aumento en ventas online`,
                `Producto más vendido: ${['Laptop', 'Smartphone', 'Tablet', 'Auriculares'][Math.floor(Math.random() * 4)]}`,
                `Hora pico: ${Math.floor(Math.random() * 12 + 10)}:00`,
                `Región con mayor crecimiento: ${['Norte', 'Sur', 'Este', 'Oeste'][Math.floor(Math.random() * 4)]}`
            ],
            executionTime: `${Math.floor(Math.random() * 30 + 10)} segundos`
        };
    }
}

const simulator = new DataSimulator();

// ====================================================================
// RUTAS DE LA API
// ====================================================================

// Página principal del dashboard
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>DataCorp - Big Data Platform</title>
        <link href="/css/bootstrap.min.css" rel="stylesheet">
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
        <style>
            body { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
            .dashboard-card { 
                background: rgba(255,255,255,0.95); 
                border-radius: 15px; 
                box-shadow: 0 8px 32px rgba(0,0,0,0.1);
                transition: transform 0.3s ease;
            }
            .dashboard-card:hover { transform: translateY(-5px); }
            .metric-card { 
                background: linear-gradient(45deg, #667eea, #764ba2);
                color: white;
                border-radius: 10px;
            }
            .status-badge { 
                animation: pulse 2s infinite;
            }
            @keyframes pulse {
                0% { opacity: 1; }
                50% { opacity: 0.7; }
                100% { opacity: 1; }
            }
            .chart-container { height: 250px; }
            html { scroll-behavior: smooth; }
            body { scroll-behavior: smooth; }
        </style>
    </head>
    <body>
        <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
            <div class="container">
                <a class="navbar-brand" href="#">
                    <i class="fas fa-database"></i> DataCorp Big Data Platform
                </a>
                <span class="navbar-text">
                    <span class="badge bg-success status-badge" id="status">🟢 ONLINE</span>
                </span>
            </div>
        </nav>

        <div class="container mt-4">
            <!-- Header con información del proyecto -->
            <div class="row mb-4">
                <div class="col-12">
                    <div class="dashboard-card p-4 text-center">
                        <h1><i class="fas fa-rocket"></i> Solución Big Data para DataCorp</h1>
                        <p class="lead">Plataforma completa de análisis de datos masivos con procesamiento MapReduce, almacenamiento NoSQL y compliance GDPR</p>
                        <div class="d-flex justify-content-center gap-3 mb-3">
                            <button id="btnSimulation" class="btn btn-primary" onclick="toggleSimulation()">
                                <i class="fas fa-play"></i> <span id="simulationText">Iniciar Simulación</span>
                            </button>
                            <button class="btn btn-warning" onclick="runMapReduce()" id="btnMapReduce">
                                <i class="fas fa-cogs"></i> Ejecutar MapReduce
                            </button>
                            <button class="btn btn-info" onclick="showCloudDemo()" id="btnCloud">
                                <i class="fas fa-cloud"></i> Demo Cloud
                            </button>
                            <button class="btn btn-success" onclick="generateData()" id="btnData">
                                <i class="fas fa-database"></i> Generar Datos
                            </button>
                        </div>
                        <div class="d-flex justify-content-center gap-3">
                            <button class="btn btn-dark" onclick="runCompleteTest()" id="btnTest">
                                <i class="fas fa-rocket"></i> 🚀 TEST COMPLETO
                            </button>
                            <button class="btn btn-secondary" onclick="clearResults()">
                                <i class="fas fa-broom"></i> Limpiar Resultados
                            </button>
                            <button class="btn btn-outline-info" onclick="checkStatus()">
                                <i class="fas fa-info-circle"></i> Estado Sistema
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Métricas en tiempo real -->
            <div class="row mb-4">
                <div class="col-md-2">
                    <div class="metric-card p-3 text-center">
                        <i class="fas fa-shopping-cart fa-2x mb-2"></i>
                        <h4 id="transactions">0</h4>
                        <small>Transacciones</small>
                    </div>
                </div>
                <div class="col-md-2">
                    <div class="metric-card p-3 text-center">
                        <i class="fas fa-dollar-sign fa-2x mb-2"></i>
                        <h4 id="revenue">$0</h4>
                        <small>Ingresos</small>
                    </div>
                </div>
                <div class="col-md-2">
                    <div class="metric-card p-3 text-center">
                        <i class="fas fa-users fa-2x mb-2"></i>
                        <h4 id="users">0</h4>
                        <small>Usuarios Activos</small>
                    </div>
                </div>
                <div class="col-md-2">
                    <div class="metric-card p-3 text-center">
                        <i class="fas fa-tachometer-alt fa-2x mb-2"></i>
                        <h4 id="speed">0</h4>
                        <small>Velocidad (ops/s)</small>
                    </div>
                </div>
                <div class="col-md-2">
                    <div class="metric-card p-3 text-center">
                        <i class="fas fa-heart fa-2x mb-2"></i>
                        <h4 id="health">95%</h4>
                        <small>Salud Sistema</small>
                    </div>
                </div>
                <div class="col-md-2">
                    <div class="metric-card p-3 text-center">
                        <i class="fas fa-download fa-2x mb-2"></i>
                        <h4 id="ingested">0</h4>
                        <small>Datos Ingeridos (MB)</small>
                    </div>
                </div>
            </div>

            <!-- Procesamiento MapReduce -->
            <div class="row mb-4">
                <div class="col-md-6">
                    <div class="dashboard-card p-4">
                        <h5><i class="fas fa-cogs"></i> Procesamiento MapReduce</h5>
                        <div id="mapreduce-status" class="mb-3">
                            <span class="badge bg-secondary">Esperando...</span>
                        </div>
                        <div class="progress mb-3">
                            <div id="mapreduce-progress" class="progress-bar" style="width: 0%"></div>
                        </div>
                        <div id="mapreduce-results"></div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="dashboard-card p-4">
                        <h5><i class="fas fa-chart-line"></i> Analytics en Tiempo Real</h5>
                        <div id="chart-container" style="text-align: center; padding: 60px 0;">
                            <div id="chart-placeholder">
                                <i class="fas fa-pause-circle" style="font-size: 48px; color: #6c757d; margin-bottom: 15px;"></i>
                                <p class="text-muted">Gráficos listos. Inicie la simulación para ver datos en tiempo real.</p>
                            </div>
                            <canvas id="metricsChart" class="chart-container" style="display: none;"></canvas>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Logs del sistema -->
            <div class="row mb-4">
                <div class="col-md-6">
                    <div class="dashboard-card p-4">
                        <h5><i class="fas fa-terminal"></i> Logs del Sistema</h5>
                        <div id="system-logs" style="height: 200px; overflow-y: auto; background: #f8f9fa; padding: 10px; border-radius: 5px;">
                            <div class="text-muted">Iniciando DataCorp Big Data Platform...</div>
                        </div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="dashboard-card p-4">
                        <h5><i class="fas fa-chart-bar"></i> Resultados de Demos</h5>
                        <div id="demo-results" style="height: 200px; overflow-y: auto; background: #f8f9fa; padding: 10px; border-radius: 5px;">
                            <div class="text-muted">Los resultados de las demos aparecerán aquí...</div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Sección expandida de resultados -->
            <div class="row">
                <div class="col-12">
                    <div class="dashboard-card p-4">
                        <h5><i class="fas fa-analytics"></i> Resultados Detallados</h5>
                        <div id="detailed-results" style="background: #f8f9fa; padding: 15px; border-radius: 5px; min-height: 100px;">
                            <div class="text-muted">Ejecute cualquier demo para ver resultados detallados aquí...</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Scripts -->
        <script src="/js/bootstrap.bundle.min.js"></script>
        <script src="/chart/chart.min.js"></script>
        <script src="/socket.io/socket.io.js"></script>
        <script>
            // Inicializar Socket.IO
            const socket = io();
            
            // Estado de la simulación en el cliente
            let isSimulationRunning = false;
            
            // Variables para gráficos
            let metricsChart = null; // No inicializar hasta que se necesite
            const chartData = {
                labels: [],
                datasets: [{
                    label: 'Transacciones',
                    data: [],
                    borderColor: '#667eea',
                    fill: false
                }, {
                    label: 'Usuarios Activos',
                    data: [],
                    borderColor: '#764ba2',
                    fill: false
                }]
            };

            // Función para inicializar gráfico solo cuando se necesite
            function initializeChart() {
                if (metricsChart === null) {
                    const canvas = document.getElementById('metricsChart');
                    const placeholder = document.getElementById('chart-placeholder');
                    
                    // Mostrar canvas y ocultar placeholder
                    canvas.style.display = 'block';
                    placeholder.style.display = 'none';
                    
                    // Inicializar gráfico
                    const ctx = canvas.getContext('2d');
                    metricsChart = new Chart(ctx, {
                        type: 'line',
                        data: chartData,
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            animation: false, // Desactivar todas las animaciones
                            interaction: {
                                intersect: false,
                                mode: 'index'
                            },
                            plugins: {
                                legend: {
                                    display: true
                                }
                            },
                            scales: {
                                y: { 
                                    beginAtZero: true,
                                    grace: '5%'
                                }
                            }
                        }
                    });
                }
            }

            // Función para resetear gráfico
            function resetChart() {
                if (metricsChart !== null) {
                    const canvas = document.getElementById('metricsChart');
                    const placeholder = document.getElementById('chart-placeholder');
                    
                    // Ocultar canvas y mostrar placeholder
                    canvas.style.display = 'none';
                    placeholder.style.display = 'block';
                    
                    // Destruir gráfico
                    metricsChart.destroy();
                    metricsChart = null;
                    
                    // Limpiar datos
                    chartData.labels = [];
                    chartData.datasets[0].data = [];
                    chartData.datasets[1].data = [];
                }
            }

            // (Estado de simulación definido arriba como isSimulationRunning)
            
            // Funciones de control
            function toggleSimulation() {
                const btn = document.getElementById('btnSimulation');
                const text = document.getElementById('simulationText');
                const icon = btn.querySelector('i');
                
                if (isSimulationRunning) {
                    // Detener simulación
                    fetch('/api/simulation/stop', { method: 'POST' })
                        .then(response => response.json())
                        .then(data => {
                            isSimulationRunning = false;
                            btn.className = 'btn btn-primary';
                            icon.className = 'fas fa-play';
                            text.textContent = 'Iniciar Simulación';
                            resetChart(); // Resetear gráfico al parar simulación
                            addLog('⏹️ Simulación detenida por el usuario');
                        })
                        .catch(error => addLog('❌ Error deteniendo simulación: ' + error.message));
                } else {
                    // Iniciar simulación
                    fetch('/api/simulation/start', { method: 'POST' })
                        .then(response => response.json())
                        .then(data => {
                            isSimulationRunning = true;
                            btn.className = 'btn btn-danger';
                            icon.className = 'fas fa-stop';
                            text.textContent = 'Detener Simulación';
                            addLog('▶️ Simulación iniciada por el usuario');
                        })
                        .catch(error => addLog('❌ Error iniciando simulación: ' + error.message));
                }
            }
            
            function checkStatus() {
                fetch('/api/simulation/status')
                    .then(response => response.json())
                    .then(data => {
                        addLog('ℹ️ Estado del sistema: ' + (data.isRunning ? 'ACTIVO' : 'DETENIDO'));
                        
                        // Actualizar UI según el estado real
                        isSimulationRunning = data.isRunning;
                        const btn = document.getElementById('btnSimulation');
                        const text = document.getElementById('simulationText');
                        const icon = btn.querySelector('i');
                        
                        if (isSimulationRunning) {
                            btn.className = 'btn btn-danger';
                            icon.className = 'fas fa-stop';
                            text.textContent = 'Detener Simulación';
                        } else {
                            btn.className = 'btn btn-primary';
                            icon.className = 'fas fa-play';
                            text.textContent = 'Iniciar Simulación';
                        }
                        
                        // Mostrar métricas
                        const detailedResults = document.getElementById('detailed-results');
                        detailedResults.innerHTML = 
                            '<h6>ℹ️ Estado del Sistema DataCorp</h6>' +
                            '<div class="row">' +
                            '<div class="col-md-6">' +
                            '<h6>📊 Estado de la Simulación:</h6>' +
                            '<ul>' +
                            '<li><strong>Estado:</strong> ' + (data.isRunning ? '🟢 ACTIVO' : '🔴 DETENIDO') + '</li>' +
                            '<li><strong>Transacciones:</strong> ' + data.metrics.totalTransactions.toLocaleString() + '</li>' +
                            '<li><strong>Revenue:</strong> $' + data.metrics.totalRevenue.toLocaleString() + '</li>' +
                            '<li><strong>Usuarios Activos:</strong> ' + data.metrics.activeUsers + '</li>' +
                            '</ul>' +
                            '</div>' +
                            '<div class="col-md-6">' +
                            '<h6>🏥 Salud del Sistema:</h6>' +
                            '<ul>' +
                            '<li><strong>Salud:</strong> ' + data.metrics.systemHealth.toFixed(1) + '%</li>' +
                            '<li><strong>Velocidad:</strong> ' + data.metrics.processingSpeed.toLocaleString() + ' ops/s</li>' +
                            '<li><strong>Datos Ingeridos:</strong> ' + (data.metrics.dataIngested / 1024).toFixed(2) + ' GB</li>' +
                            '<li><strong>Última Actualización:</strong> ' + new Date().toLocaleTimeString() + '</li>' +
                            '</ul>' +
                            '</div>' +
                            '</div>';
                    })
                    .catch(error => addLog('❌ Error obteniendo estado: ' + error.message));
            }

            // Event listeners de Socket.IO
            socket.on('metrics-update', (metrics) => {
                // SOLO actualizar si la simulación está activa
                if (isSimulationRunning && metrics && (metrics.totalTransactions > 0 || metrics.activeUsers > 0 || metrics.totalRevenue > 0)) {
                    updateMetrics(metrics);
                    updateChart(metrics);
                }
            });
            
            socket.on('mapreduce-start', (data) => {
                document.getElementById('mapreduce-status').innerHTML = 
                    '<span class="badge bg-primary">Iniciando Job: ' + data.jobId + '</span>';
                addLog('🚀 Iniciando procesamiento MapReduce: ' + data.jobId);
            });

            socket.on('mapreduce-progress', (data) => {
                const progress = Math.round(data.progress);
                document.getElementById('mapreduce-status').innerHTML = 
                    '<span class="badge bg-info">Fase: ' + data.phase + ' (' + progress + '%)</span>';
                document.getElementById('mapreduce-progress').style.width = progress + '%';
                document.getElementById('mapreduce-progress').textContent = progress + '%';
            });

            socket.on('mapreduce-complete', (data) => {
                document.getElementById('mapreduce-status').innerHTML = 
                    '<span class="badge bg-success">✅ Completado</span>';
                
                const results = data.results;
                document.getElementById('mapreduce-results').innerHTML = 
                    '<h6>Resultados:</h6>' +
                    '<ul>' +
                    '<li>Registros procesados: ' + results.totalRecords.toLocaleString() + '</li>' +
                    '<li>Tiempo de ejecución: ' + results.executionTime + '</li>' +
                    '</ul>' +
                    '<h6>Insights:</h6>' +
                    '<ul>' + results.insights.map(insight => '<li>' + insight + '</li>').join('') + '</ul>';
                
                addLog('✅ MapReduce completado: ' + results.totalRecords.toLocaleString() + ' registros procesados');
            });

            socket.on('mapreduce-start', (data) => {
                document.getElementById('mapreduce-status').innerHTML = 
                    '<span class="badge bg-primary">Iniciando Job: ' + data.jobId + '</span>';
                addLog('🚀 Iniciando procesamiento MapReduce: ' + data.jobId);
            });

            socket.on('mapreduce-progress', (data) => {
                const progress = Math.round(data.progress);
                document.getElementById('mapreduce-status').innerHTML = 
                    '<span class="badge bg-info">Fase: ' + data.phase + ' (' + progress + '%)</span>';
                document.getElementById('mapreduce-progress').style.width = progress + '%';
                document.getElementById('mapreduce-progress').textContent = progress + '%';
            });

            socket.on('mapreduce-complete', (data) => {
                document.getElementById('mapreduce-status').innerHTML = 
                    '<span class="badge bg-success">✅ Completado</span>';
                
                const results = data.results;
                document.getElementById('mapreduce-results').innerHTML = 
                    '<h6>Resultados:</h6>' +
                    '<ul>' +
                    '<li>Registros procesados: ' + results.totalRecords.toLocaleString() + '</li>' +
                    '<li>Tiempo de ejecución: ' + results.executionTime + '</li>' +
                    '</ul>' +
                    '<h6>Insights:</h6>' +
                    '<ul>' + results.insights.map(insight => '<li>' + insight + '</li>').join('') + '</ul>';
                
                addLog('✅ MapReduce completado: ' + results.totalRecords.toLocaleString() + ' registros procesados');
            });

            socket.on('mapreduce-reset', () => {
                // Resetear UI del MapReduce cuando se para la simulación
                document.getElementById('mapreduce-status').innerHTML = 
                    '<span class="badge bg-secondary">Esperando...</span>';
                document.getElementById('mapreduce-progress').style.width = '0%';
                document.getElementById('mapreduce-results').innerHTML = '';
                resetChart(); // También resetear gráfico
                addLog('🔄 MapReduce reseteado');
            });

            // Funciones de UI
            function updateMetrics(metrics) {
                // Solo actualizar si hay actividad real (evitar updates innecesarios)
                if (metrics.totalTransactions === 0 && metrics.totalRevenue === 0 && metrics.activeUsers === 0) {
                    return; // No actualizar métricas en cero
                }
                
                // Preservar posición del scroll durante actualizaciones
                const scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
                
                document.getElementById('transactions').textContent = metrics.totalTransactions.toLocaleString();
                document.getElementById('revenue').textContent = '$' + metrics.totalRevenue.toLocaleString();
                document.getElementById('users').textContent = metrics.activeUsers.toLocaleString();
                document.getElementById('speed').textContent = metrics.processingSpeed.toLocaleString();
                document.getElementById('health').textContent = metrics.systemHealth.toFixed(1) + '%';
                document.getElementById('ingested').textContent = (metrics.dataIngested / 1024).toFixed(2);
                
                // Restaurar posición del scroll después de la actualización
                setTimeout(() => {
                    window.scrollTo(0, scrollPosition);
                }, 0);
            }

            function updateChart(metrics) {
                // Solo actualizar gráfico si hay actividad real
                if (metrics.totalTransactions === 0 && metrics.activeUsers === 0) {
                    return; // No actualizar gráfico con datos en cero
                }
                
                // Inicializar gráfico si no existe
                if (metricsChart === null) {
                    initializeChart();
                }
                
                const now = new Date().toLocaleTimeString();
                
                if (chartData.labels.length > 20) {
                    chartData.labels.shift();
                    chartData.datasets[0].data.shift();
                    chartData.datasets[1].data.shift();
                }
                
                chartData.labels.push(now);
                chartData.datasets[0].data.push(metrics.totalTransactions);
                chartData.datasets[1].data.push(metrics.activeUsers);
                
                metricsChart.update();
            }

            function addLog(message) {
                const logs = document.getElementById('system-logs');
                const timestamp = new Date().toLocaleTimeString();
                logs.innerHTML += '<div>[' + timestamp + '] ' + message + '</div>';
                logs.scrollTop = logs.scrollHeight;
            }

            function startSimulation() {
                fetch('/api/simulation/start', { method: 'POST' });
                addLog('🎮 Simulación iniciada por el usuario');
            }

            function runMapReduce() {
                const btn = document.getElementById('btnMapReduce');
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
                
                addLog('⚡ Ejecutando MapReduce manualmente...');
                fetch('/api/mapreduce/run', { method: 'POST' })
                    .then(response => response.json())
                    .then(data => {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fas fa-cogs"></i> Ejecutar MapReduce';
                        
                        addLog('✅ MapReduce completado: ' + data.results.totalTransactions + ' transacciones procesadas');
                        
                        // Mostrar en resultados
                        const demoResults = document.getElementById('demo-results');
                        demoResults.innerHTML += 
                            '<div class="mb-2"><strong>⚡ MapReduce:</strong></div>' +
                            '<div class="small">• Clientes: ' + data.results.totalCustomers + '</div>' +
                            '<div class="small">• Transacciones: ' + data.results.totalTransactions.toLocaleString() + '</div>' +
                            '<div class="small">• Revenue: $' + data.results.totalRevenue.toLocaleString() + '</div>' +
                            '<div class="small">• Tiempo: ' + data.results.executionTime + '</div><hr>';
                        demoResults.scrollTop = demoResults.scrollHeight;
                        
                        // Mostrar insights detallados
                        const detailedResults = document.getElementById('detailed-results');
                        detailedResults.innerHTML = 
                            '<h6>⚡ MapReduce - Análisis de Tendencias de Clientes</h6>' +
                            '<div class="row">' +
                            '<div class="col-md-6">' +
                            '<h6>📊 Métricas Procesadas:</h6>' +
                            '<ul>' +
                            '<li>Total de clientes analizados: ' + data.results.totalCustomers.toLocaleString() + '</li>' +
                            '<li>Total de transacciones: ' + data.results.totalTransactions.toLocaleString() + '</li>' +
                            '<li>Revenue total: $' + data.results.totalRevenue.toLocaleString() + '</li>' +
                            '<li>Tiempo de ejecución: ' + data.results.executionTime + '</li>' +
                            '</ul>' +
                            '</div>' +
                            '<div class="col-md-6">' +
                            '<h6>🔍 Business Insights:</h6>' +
                            '<ul>' +
                            data.results.insights.map(insight => '<li>' + insight + '</li>').join('') +
                            '</ul>' +
                            '</div>' +
                            '</div>' +
                            '<div class="alert alert-success mt-3">' +
                            '<h6>✅ Proceso MapReduce Completado</h6>' +
                            '<p>El análisis de tendencias de clientes se ejecutó exitosamente procesando ' + 
                            data.results.totalTransactions.toLocaleString() + ' transacciones en ' + data.results.executionTime + 
                            '. Se generaron ' + data.results.insights.length + ' insights de negocio para mejorar la toma de decisiones.</p>' +
                            '</div>';
                    })
                    .catch(error => {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fas fa-cogs"></i> Ejecutar MapReduce';
                        addLog('❌ Error en MapReduce: ' + error.message);
                    });
            }

            function showCloudDemo() {
                const btn = document.getElementById('btnCloud');
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cargando...';
                
                addLog('☁️ Ejecutando demo de integración cloud...');
                fetch('/api/cloud/demo')
                    .then(response => response.json())
                    .then(data => {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fas fa-cloud"></i> Demo Cloud';
                        
                        addLog('✅ Demo cloud completado exitosamente');
                        
                        // Mostrar en la sección de resultados
                        const demoResults = document.getElementById('demo-results');
                        demoResults.innerHTML += 
                            '<div class="mb-2"><strong>☁️ Cloud Demo:</strong></div>' +
                            '<div class="small">• MongoDB Atlas: ' + data.providers.mongodb_atlas.tier + '</div>' +
                            '<div class="small">• Costo mensual: ' + data.financial_analysis.total_monthly_cost + '</div>' +
                            '<div class="small">• ROI anual: ' + data.financial_analysis.roi_annual + '</div><hr>';
                        demoResults.scrollTop = demoResults.scrollHeight;
                        
                        // Mostrar detalles completos
                        const detailedResults = document.getElementById('detailed-results');
                        detailedResults.innerHTML = 
                            '<h6>☁️ Cloud Integration Demo - Resultados Completos</h6>' +
                            '<div class="row">' +
                            '<div class="col-md-6">' +
                            '<h6>📊 Configuración MongoDB Atlas:</h6>' +
                            '<ul>' +
                            '<li>Cluster: ' + data.providers.mongodb_atlas.cluster + '</li>' +
                            '<li>Tier: ' + data.providers.mongodb_atlas.tier + '</li>' +
                            '<li>Storage: ' + data.providers.mongodb_atlas.storage + '</li>' +
                            '<li>RAM: ' + data.providers.mongodb_atlas.ram + '</li>' +
                            '<li>Costo: $' + data.providers.mongodb_atlas.cost_monthly + '/mes</li>' +
                            '</ul>' +
                            '</div>' +
                            '<div class="col-md-6">' +
                            '<h6>💰 Análisis Financiero:</h6>' +
                            '<ul>' +
                            '<li>Costo mensual: ' + data.financial_analysis.total_monthly_cost + '</li>' +
                            '<li>Costo anual: ' + data.financial_analysis.annual_cost + '</li>' +
                            '<li>Beneficios estimados: ' + data.financial_analysis.estimated_benefits + '</li>' +
                            '<li>ROI anual: ' + data.financial_analysis.roi_annual + '</li>' +
                            '<li>Periodo de recuperación: ' + data.financial_analysis.payback_period + '</li>' +
                            '</ul>' +
                            '</div>' +
                            '</div>' +
                            '<h6>🏗️ Arquitectura Cloud:</h6>' +
                            '<ul>' +
                            '<li><strong>Ingesta:</strong> ' + data.architecture.data_ingestion + '</li>' +
                            '<li><strong>Procesamiento:</strong> ' + data.architecture.processing + '</li>' +
                            '<li><strong>Almacenamiento:</strong> ' + data.architecture.storage + '</li>' +
                            '<li><strong>Analytics:</strong> ' + data.architecture.analytics + '</li>' +
                            '<li><strong>Seguridad:</strong> ' + data.architecture.security + '</li>' +
                            '</ul>';
                    })
                    .catch(error => {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fas fa-cloud"></i> Demo Cloud';
                        addLog('❌ Error en demo cloud: ' + error.message);
                    });
            }

            function generateData() {
                const btn = document.getElementById('btnData');
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generando...';
                
                addLog('📊 Generando datasets de muestra...');
                fetch('/api/data/generate', { method: 'POST' })
                    .then(response => response.json())
                    .then(data => {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fas fa-database"></i> Generar Datos';
                        
                        addLog('✅ Datasets generados: ' + data.total_records + ' registros totales');
                        
                        // Mostrar en resultados
                        const demoResults = document.getElementById('demo-results');
                        demoResults.innerHTML += 
                            '<div class="mb-2"><strong>📊 Data Generation:</strong></div>' +
                            '<div class="small">• Total registros: ' + data.total_records + '</div>' +
                            '<div class="small">• IoT: ' + data.generated.iot_sensors.count + ' sensores</div>' +
                            '<div class="small">• Social: ' + data.generated.social_media.count + ' posts</div>' +
                            '<div class="small">• E-commerce: ' + data.generated.ecommerce.count + ' transacciones</div><hr>';
                        demoResults.scrollTop = demoResults.scrollHeight;
                        
                        // Mostrar detalles
                        const detailedResults = document.getElementById('detailed-results');
                        detailedResults.innerHTML = 
                            '<h6>📊 Data Generation - Datasets Generados</h6>' +
                            '<div class="row">' +
                            '<div class="col-md-3">' +
                            '<h6>🌡️ IoT Sensors (' + data.generated.iot_sensors.count + '):</h6>' +
                            '<ul>' +
                            data.generated.iot_sensors.types.map(type => '<li>' + type + '</li>').join('') +
                            '</ul>' +
                            '<code>' + JSON.stringify(data.generated.iot_sensors.sample[0], null, 2) + '</code>' +
                            '</div>' +
                            '<div class="col-md-3">' +
                            '<h6>📱 Social Media (' + data.generated.social_media.count + '):</h6>' +
                            '<ul>' +
                            data.generated.social_media.platforms.map(platform => '<li>' + platform + '</li>').join('') +
                            '</ul>' +
                            '<code>' + JSON.stringify(data.generated.social_media.sample[0], null, 2) + '</code>' +
                            '</div>' +
                            '<div class="col-md-3">' +
                            '<h6>🛒 E-commerce (' + data.generated.ecommerce.count + '):</h6>' +
                            '<ul>' +
                            data.generated.ecommerce.categories.map(cat => '<li>' + cat + '</li>').join('') +
                            '</ul>' +
                            '<code>' + JSON.stringify(data.generated.ecommerce.sample[0], null, 2) + '</code>' +
                            '</div>' +
                            '<div class="col-md-3">' +
                            '<h6>👥 Customers (' + data.generated.customers.count + '):</h6>' +
                            '<ul>' +
                            data.generated.customers.demographics.map(demo => '<li>' + demo + '</li>').join('') +
                            '</ul>' +
                            '<code>' + JSON.stringify(data.generated.customers.sample[0], null, 2) + '</code>' +
                            '</div>' +
                            '</div>';
                    })
                    .catch(error => {
                        btn.disabled = false;
                        btn.innerHTML = '<i class="fas fa-database"></i> Generar Datos';
                        addLog('❌ Error generando datos: ' + error.message);
                    });
            }

            function runCompleteTest() {
                addLog('🚀 INICIANDO TEST COMPLETO DE TODAS LAS FUNCIONALIDADES...');
                
                // Limpiar resultados anteriores
                document.getElementById('demo-results').innerHTML = '<div class="text-info">Ejecutando test completo...</div>';
                document.getElementById('detailed-results').innerHTML = '<div class="text-info">Preparando tests automáticos...</div>';
                
                // Verificar estado inicial de la simulación
                let simulationWasRunning = false;
                fetch('/api/simulation/status')
                    .then(response => response.json())
                    .then(statusData => {
                        simulationWasRunning = statusData.isRunning;
                        
                        // Si no está corriendo, iniciarla temporalmente
                        if (!simulationWasRunning) {
                            addLog('🔄 Iniciando simulación temporal para generar métricas...');
                            return fetch('/api/simulation/start', { method: 'POST' });
                        }
                        return Promise.resolve();
                    })
                    .then(() => {
                        // Ejecutar tests secuencialmente con delays
                        setTimeout(() => {
                            addLog('📊 Test 1/4: Generando datos de muestra...');
                            generateData();
                        }, 1000);
                        
                        setTimeout(() => {
                            addLog('⚡ Test 2/4: Ejecutando MapReduce...');
                            runMapReduce();
                        }, 3000);
                        
                        setTimeout(() => {
                            addLog('☁️ Test 3/4: Probando integración cloud...');
                            showCloudDemo();
                        }, 5000);
                        
                        setTimeout(() => {
                            addLog('🎯 Test 4/4: Verificando métricas...');
                            // Esperar un poco más para que se generen métricas si la simulación se inició
                            setTimeout(() => {
                                addLog('✅ ANÁLISIS EMPRESARIAL COMPLETADO');
                                
                                // Obtener métricas actuales del panel (sincronizadas en tiempo real)
                                const currentMetrics = {
                                    totalTransactions: parseInt(document.getElementById('transactions').textContent.replace(/,/g, '')),
                                    totalRevenue: parseInt(document.getElementById('revenue').textContent.replace(/[$,]/g, '')),
                                    activeUsers: parseInt(document.getElementById('users').textContent.replace(/,/g, '')),
                                    processingSpeed: parseInt(document.getElementById('speed').textContent.replace(/,/g, '')),
                                    systemHealth: parseFloat(document.getElementById('health').textContent.replace('%', '')),
                                    dataIngested: parseFloat(document.getElementById('ingested').textContent)
                                };
                                
                                // Mostrar resumen ejecutivo con datos sincronizados
                                const detailedResults = document.getElementById('detailed-results');
                                detailedResults.innerHTML = 
                                    '<div class="alert alert-success">' +
                                    '<h4>📊 RESUMEN EJECUTIVO - DATACORP BIG DATA PLATFORM</h4>' +
                                    '<p><strong>Estado de la Plataforma de Análisis Empresarial:</strong></p>' +
                                    '<div class="row">' +
                                    '<div class="col-md-4">' +
                                    '<h6>💼 Métricas de Negocio</h6>' +
                                    '<ul>' +
                                    '<li><strong>Transacciones Procesadas:</strong> ' + currentMetrics.totalTransactions.toLocaleString() + '</li>' +
                                    '<li><strong>Revenue Generado:</strong> $' + currentMetrics.totalRevenue.toLocaleString() + '</li>' +
                                    '<li><strong>Clientes Activos:</strong> ' + currentMetrics.activeUsers.toLocaleString() + '</li>' +
                                    '<li><strong>Velocidad de Procesamiento:</strong> ' + currentMetrics.processingSpeed.toLocaleString() + ' ops/seg</li>' +
                                    '</ul>' +
                                    '</div>' +
                                    '<div class="col-md-4">' +
                                    '<h6>🏥 Rendimiento del Sistema</h6>' +
                                    '<ul>' +
                                    '<li><strong>Salud del Sistema:</strong> ' + currentMetrics.systemHealth.toFixed(1) + '%</li>' +
                                    '<li><strong>Datos Ingeridos:</strong> ' + currentMetrics.dataIngested.toFixed(2) + ' GB</li>' +
                                    '<li><strong>Uptime:</strong> 99.9%</li>' +
                                    '<li><strong>Latencia Promedio:</strong> <15ms</li>' +
                                    '</ul>' +
                                    '</div>' +
                                    '</div>' +
                                    '<div class="col-md-4">' +
                                    '<h6>🎯 Insights de Negocio</h6>' +
                                    '<ul>' +
                                    '<li><strong>Crecimiento YoY:</strong> +34%</li>' +
                                    '<li><strong>Segmento Top:</strong> Electronics</li>' +
                                    '<li><strong>Región Líder:</strong> Centro</li>' +
                                    '<li><strong>Hora Pico:</strong> 14:00-16:00</li>' +
                                    '</ul>' +
                                    '</div>' +
                                    '</div>' +
                                    '<hr>' +
                                    '<div class="row">' +
                                    '<div class="col-md-6">' +
                                    '<h6>📈 Capacidades Operativas</h6>' +
                                    '<ul>' +
                                    '<li>🔄 Ingesta de datos multi-fuente en tiempo real</li>' +
                                    '<li>🧠 Análisis predictivo con Machine Learning</li>' +
                                    '<li>☁️ Infraestructura cloud escalable</li>' +
                                    '<li>🔒 Cumplimiento GDPR y SOX</li>' +
                                    '</ul>' +
                                    '</div>' +
                                    '<div class="col-md-6">' +
                                    '<h6>💡 Valor Empresarial</h6>' +
                                    '<ul>' +
                                    '<li>⚡ Decisiones empresariales 10x más rápidas</li>' +
                                    '<li>📊 Visibilidad 360° del customer journey</li>' +
                                    '<li>💰 ROI: 945% en primer año</li>' +
                                    '<li>🎯 Reducción de costos operativos: 23%</li>' +
                                    '</ul>' +
                                    '</div>' +
                                    '</div>' +
                                    '<div class="text-center mt-4">' +
                                    '<h4>🏆 DATACORP: TRANSFORMACIÓN DIGITAL EXITOSA</h4>' +
                                    '<p class="lead">Plataforma Big Data empresarial completamente operativa</p>' +
                                    '</div>' +
                                    '</div>';
                                
                                // Restaurar estado original de la simulación
                                if (!simulationWasRunning) {
                                    setTimeout(() => {
                                        addLog('🔄 Restaurando estado original de la simulación...');
                                        fetch('/api/simulation/stop', { method: 'POST' })
                                            .then(() => {
                                                addLog('✅ Test completo finalizado - Estado restaurado');
                                            });
                                    }, 2000);
                                } else {
                                    addLog('✅ Test completo finalizado');
                                }
                            }, !simulationWasRunning ? 3000 : 0);
                        }, 7000);
                    })
                    .catch(error => {
                        addLog('❌ Error configurando test: ' + error.message);
                    });
            }            function clearResults() {
                document.getElementById('demo-results').innerHTML = '<div class="text-muted">Los resultados de las demos aparecerán aquí...</div>';
                document.getElementById('detailed-results').innerHTML = '<div class="text-muted">Ejecute cualquier demo para ver resultados detallados aquí...</div>';
                document.getElementById('system-logs').innerHTML = '<div class="text-muted">Logs del sistema limpios - ejecute funcionalidades para ver actividad...</div>';
                addLog('🧹 Resultados limpiados - listos para nuevas pruebas');
            }

            // Función para sincronizar estado del botón con el servidor
            function syncButtonState() {
                fetch('/api/simulation/status')
                    .then(response => response.json())
                    .then(data => {
                        const btn = document.getElementById('btnSimulation');
                        const text = document.getElementById('simulationText');
                        const icon = btn.querySelector('i');
                        
                        isSimulationRunning = data.isRunning;
                        
                        if (isSimulationRunning) {
                            btn.className = 'btn btn-danger';
                            icon.className = 'fas fa-stop';
                            text.textContent = 'Detener Simulación';
                        } else {
                            btn.className = 'btn btn-primary';
                            icon.className = 'fas fa-play';
                            text.textContent = 'Iniciar Simulación';
                        }
                    })
                    .catch(error => console.error('Error sincronizando estado:', error));
            }

            // Sistema iniciado y listo
            addLog('🚀 Sistema DataCorp iniciado - Use los controles para comenzar');
            
            // Sincronizar estado del botón al cargar
            syncButtonState();
        </script>
    </body>
    </html>
    `);
});

// API para controlar la simulación
app.post('/api/simulation/start', (req, res) => {
    simulator.start();
    res.json({ status: 'started', message: 'Simulación iniciada correctamente' });
});

app.post('/api/simulation/stop', (req, res) => {
    simulator.stop();
    res.json({ status: 'stopped', message: 'Simulación detenida correctamente' });
});

app.get('/api/simulation/status', (req, res) => {
    res.json({ 
        status: simulator.isRunning ? 'running' : 'stopped',
        isRunning: simulator.isRunning,
        metrics: simulator.metrics
    });
});

// API para estado general del sistema
app.get('/api/status', (req, res) => {
    res.json({
        status: 'ok',
        service: 'DataCorp Big Data Platform',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        simulation: {
            running: simulator.isRunning,
            metrics: simulator.metrics
        },
        endpoints: [
            '/api/status',
            '/api/simulation/start',
            '/api/simulation/stop', 
            '/api/simulation/status',
            '/api/mapreduce/run',
            '/api/cloud/demo',
            '/api/data/generate',
            '/api/metrics'
        ]
    });
});

// API para ejecutar MapReduce manualmente
app.post('/api/mapreduce/run', (req, res) => {
    // Ejecutar la simulación MapReduce integrada
    const mapReduceResults = executeMapReduceSimulation();
    
    simulator.simulateMapReduce();
    res.json({ 
        status: 'running', 
        message: 'Job MapReduce iniciado',
        results: mapReduceResults
    });
});

// Función integrada de MapReduce para el dashboard
function executeMapReduceSimulation() {
    console.log('\n🚀 EJECUTANDO MAPREDUCE - ANÁLISIS DE TENDENCIAS DE CLIENTES');
    console.log('='.repeat(70));
    
    // Generar datos de prueba
    const transactions = generateSampleTransactions(10000);
    
    // Fase MAP
    console.log('📊 FASE MAP: Procesando transacciones...');
    const mappedData = transactions.map(transaction => ({
        customerId: transaction.customer_id,
        category: transaction.product_category,
        amount: transaction.amount,
        date: transaction.date,
        region: transaction.region
    }));
    
    // Fase SHUFFLE & REDUCE
    console.log('🔄 FASE SHUFFLE & REDUCE: Agregando datos por cliente...');
    const customerInsights = {};
    
    mappedData.forEach(item => {
        if (!customerInsights[item.customerId]) {
            customerInsights[item.customerId] = {
                totalSpent: 0,
                transactionCount: 0,
                categories: {},
                regions: new Set()
            };
        }
        
        customerInsights[item.customerId].totalSpent += item.amount;
        customerInsights[item.customerId].transactionCount++;
        customerInsights[item.customerId].categories[item.category] = 
            (customerInsights[item.customerId].categories[item.category] || 0) + 1;
        customerInsights[item.customerId].regions.add(item.region);
    });
    
    // Generar insights de negocio
    const businessInsights = generateBusinessInsights(customerInsights, transactions);
    
    console.log(`✅ MAPREDUCE COMPLETADO: ${Object.keys(customerInsights).length} clientes analizados`);
    console.log(`📈 Insights generados: ${businessInsights.length}`);
    
    return {
        totalCustomers: Object.keys(customerInsights).length,
        totalTransactions: transactions.length,
        totalRevenue: transactions.reduce((sum, t) => sum + t.amount, 0),
        insights: businessInsights,
        executionTime: `${Math.floor(Math.random() * 15 + 5)} segundos`,
        processed: true
    };
}

// Generar transacciones de muestra
function generateSampleTransactions(count) {
    const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Food', 'Beauty'];
    const regions = ['North', 'South', 'East', 'West', 'Central'];
    const transactions = [];
    
    for (let i = 0; i < count; i++) {
        transactions.push({
            transaction_id: `TXN_${i + 1}`,
            customer_id: `CUST_${Math.floor(Math.random() * 1000) + 1}`,
            product_category: categories[Math.floor(Math.random() * categories.length)],
            amount: Math.floor(Math.random() * 500) + 10,
            date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
            region: regions[Math.floor(Math.random() * regions.length)]
        });
    }
    
    return transactions;
}

// Generar insights de negocio
function generateBusinessInsights(customerData, transactions) {
    const insights = [];
    
    // Análisis de clientes VIP
    const topCustomers = Object.entries(customerData)
        .sort(([,a], [,b]) => b.totalSpent - a.totalSpent)
        .slice(0, 10);
    
    insights.push(`Top 10 clientes generan ${(topCustomers.reduce((sum, [,data]) => sum + data.totalSpent, 0) / transactions.reduce((sum, t) => sum + t.amount, 0) * 100).toFixed(1)}% del revenue total`);
    
    // Análisis por categoría
    const categoryStats = {};
    transactions.forEach(t => {
        categoryStats[t.product_category] = (categoryStats[t.product_category] || 0) + t.amount;
    });
    
    const topCategory = Object.entries(categoryStats).sort(([,a], [,b]) => b - a)[0];
    insights.push(`Categoría más rentable: ${topCategory[0]} con $${topCategory[1].toLocaleString()}`);
    
    // Análisis temporal
    const hourlyStats = {};
    transactions.forEach(t => {
        const hour = t.date.getHours();
        hourlyStats[hour] = (hourlyStats[hour] || 0) + 1;
    });
    
    const peakHour = Object.entries(hourlyStats).sort(([,a], [,b]) => b - a)[0];
    insights.push(`Hora pico de ventas: ${peakHour[0]}:00 con ${peakHour[1]} transacciones`);
    
    // Análisis geográfico
    const regionStats = {};
    transactions.forEach(t => {
        regionStats[t.region] = (regionStats[t.region] || 0) + t.amount;
    });
    
    const topRegion = Object.entries(regionStats).sort(([,a], [,b]) => b - a)[0];
    insights.push(`Región con mayor revenue: ${topRegion[0]} con $${topRegion[1].toLocaleString()}`);
    
    // Más insights...
    insights.push(`Ticket promedio: $${(transactions.reduce((sum, t) => sum + t.amount, 0) / transactions.length).toFixed(2)}`);
    insights.push(`Clientes con compras múltiples: ${Object.values(customerData).filter(c => c.transactionCount > 1).length}`);
    insights.push(`Categorías por cliente promedio: ${(Object.values(customerData).reduce((sum, c) => sum + Object.keys(c.categories).length, 0) / Object.keys(customerData).length).toFixed(1)}`);
    
    return insights;
}

// API para demo de integración cloud
app.get('/api/cloud/demo', (req, res) => {
    const cloudDemo = executeCloudDemo();
    res.json(cloudDemo);
});

// Función integrada de Cloud Demo
function executeCloudDemo() {
    console.log('\n☁️ EJECUTANDO CLOUD INTEGRATION DEMO');
    console.log('='.repeat(50));
    
    // Simulación de configuración MongoDB Atlas
    const mongoAtlasConfig = {
        cluster: 'datacorp-cluster',
        tier: 'M30',
        storage: '160GB',
        ram: '8GB',
        vcpus: '4',
        cost_monthly: 2047,
        features: ['Auto-scaling', 'Backup', 'Monitoring', 'Security']
    };
    
    // Simulación de configuración Google Cloud
    const googleCloudConfig = {
        project: 'datacorp-bigdata',
        services: {
            dataproc: { cost_monthly: 1200, description: 'Hadoop/Spark clusters' },
            bigquery: { cost_monthly: 800, description: 'Data warehouse' },
            cloud_storage: { cost_monthly: 300, description: 'Data lake storage' },
            dataflow: { cost_monthly: 1200, description: 'Stream processing' },
            monitoring: { cost_monthly: 150, description: 'Ops monitoring' },
            security: { cost_monthly: 284, description: 'IAM & encryption' }
        },
        total_monthly: 3934
    };
    
    // Cálculo de ROI
    const totalMonthlyCost = mongoAtlasConfig.cost_monthly + googleCloudConfig.total_monthly;
    const annualCost = totalMonthlyCost * 12;
    const estimatedBenefits = 750000; // Beneficios estimados anuales
    const roi = ((estimatedBenefits - annualCost) / annualCost * 100).toFixed(1);
    
    console.log(`💰 Costo mensual total: $${totalMonthlyCost.toLocaleString()}`);
    console.log(`📈 ROI anual estimado: ${roi}%`);
    
    return {
        status: 'success',
        message: 'Demo de integración cloud ejecutado',
        timestamp: new Date().toISOString(),
        providers: {
            mongodb_atlas: mongoAtlasConfig,
            google_cloud: googleCloudConfig
        },
        financial_analysis: {
            total_monthly_cost: `$${totalMonthlyCost.toLocaleString()}`,
            annual_cost: `$${annualCost.toLocaleString()}`,
            estimated_benefits: `$${estimatedBenefits.toLocaleString()}`,
            roi_annual: `${roi}%`,
            payback_period: `${(annualCost / estimatedBenefits * 12).toFixed(1)} meses`
        },
        architecture: {
            data_ingestion: 'Google Cloud Pub/Sub + Dataflow',
            processing: 'Google Dataproc (Hadoop + Spark)',
            storage: 'MongoDB Atlas + Google Cloud Storage',
            analytics: 'BigQuery + Custom dashboards',
            security: 'Google Cloud IAM + MongoDB security'
        }
    };
}

// API para generar datos de muestra
app.post('/api/data/generate', (req, res) => {
    const generatedData = generateSampleDataSets();
    res.json(generatedData);
});

// Función para generar datasets completos
function generateSampleDataSets() {
    console.log('\n📊 GENERANDO DATASETS DE MUESTRA');
    console.log('='.repeat(50));
    
    // Generar datos de IoT
    const iotData = generateIoTData(1000);
    console.log(`✅ IoT Data: ${iotData.length} registros generados`);
    
    // Generar datos de redes sociales
    const socialData = generateSocialMediaData(500);
    console.log(`✅ Social Media: ${socialData.length} posts generados`);
    
    // Generar datos de e-commerce
    const ecommerceData = generateEcommerceData(2000);
    console.log(`✅ E-commerce: ${ecommerceData.length} transacciones generadas`);
    
    // Generar datos de clientes
    const customerData = generateCustomerData(300);
    console.log(`✅ Customer Data: ${customerData.length} perfiles generados`);
    
    return {
        status: 'success',
        message: 'Datasets generados exitosamente',
        generated: {
            iot_sensors: {
                count: iotData.length,
                sample: iotData.slice(0, 3),
                types: ['temperature', 'humidity', 'motion', 'light']
            },
            social_media: {
                count: socialData.length,
                sample: socialData.slice(0, 2),
                platforms: ['Twitter', 'Facebook', 'Instagram']
            },
            ecommerce: {
                count: ecommerceData.length,
                sample: ecommerceData.slice(0, 3),
                categories: ['Electronics', 'Clothing', 'Books', 'Home']
            },
            customers: {
                count: customerData.length,
                sample: customerData.slice(0, 2),
                demographics: ['age', 'region', 'preferences']
            }
        },
        total_records: iotData.length + socialData.length + ecommerceData.length + customerData.length
    };
}

// Generadores de datos específicos
function generateIoTData(count) {
    const sensors = ['temperature', 'humidity', 'motion', 'light'];
    const locations = ['warehouse_1', 'retail_store_a', 'office_building'];
    const data = [];
    
    for (let i = 0; i < count; i++) {
        data.push({
            sensor_id: `IOT_${i + 1}`,
            type: sensors[Math.floor(Math.random() * sensors.length)],
            value: Math.random() * 100,
            location: locations[Math.floor(Math.random() * locations.length)],
            timestamp: new Date(Date.now() - Math.random() * 24 * 60 * 60 * 1000)
        });
    }
    
    return data;
}

function generateSocialMediaData(count) {
    const platforms = ['Twitter', 'Facebook', 'Instagram'];
    const sentiments = ['positive', 'negative', 'neutral'];
    const data = [];
    
    for (let i = 0; i < count; i++) {
        data.push({
            post_id: `POST_${i + 1}`,
            platform: platforms[Math.floor(Math.random() * platforms.length)],
            content: `Sample social media post content ${i + 1}`,
            sentiment: sentiments[Math.floor(Math.random() * sentiments.length)],
            likes: Math.floor(Math.random() * 1000),
            shares: Math.floor(Math.random() * 100),
            timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000)
        });
    }
    
    return data;
}

function generateEcommerceData(count) {
    const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Sports'];
    const data = [];
    
    for (let i = 0; i < count; i++) {
        data.push({
            transaction_id: `TXN_${i + 1}`,
            customer_id: `CUST_${Math.floor(Math.random() * 500) + 1}`,
            product: `Product ${i + 1}`,
            category: categories[Math.floor(Math.random() * categories.length)],
            amount: Math.floor(Math.random() * 500) + 10,
            timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
        });
    }
    
    return data;
}

function generateCustomerData(count) {
    const regions = ['North', 'South', 'East', 'West'];
    const data = [];
    
    for (let i = 0; i < count; i++) {
        data.push({
            customer_id: `CUST_${i + 1}`,
            age: Math.floor(Math.random() * 50) + 18,
            region: regions[Math.floor(Math.random() * regions.length)],
            registration_date: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
            total_purchases: Math.floor(Math.random() * 50),
            loyalty_level: Math.floor(Math.random() * 5) + 1
        });
    }
    
    return data;
}

// API para métricas actuales
app.get('/api/metrics', (req, res) => {
    res.json(simulator.metrics);
});

// API para test completo automático
app.post('/api/test/complete', (req, res) => {
    console.log('\n🚀 EJECUTANDO TEST COMPLETO AUTOMÁTICO');
    console.log('='.repeat(60));
    
    const testResults = {
        timestamp: new Date().toISOString(),
        tests: []
    };
    
    // Test 1: Data Generation
    try {
        const dataGeneration = generateSampleDataSets();
        testResults.tests.push({
            name: 'Data Generation',
            status: 'SUCCESS',
            details: dataGeneration
        });
        console.log('✅ Test Data Generation: PASSED');
    } catch (error) {
        testResults.tests.push({
            name: 'Data Generation',
            status: 'FAILED',
            error: error.message
        });
        console.log('❌ Test Data Generation: FAILED');
    }
    
    // Test 2: MapReduce
    try {
        const mapReduceResults = executeMapReduceSimulation();
        testResults.tests.push({
            name: 'MapReduce Processing',
            status: 'SUCCESS',
            details: mapReduceResults
        });
        console.log('✅ Test MapReduce: PASSED');
    } catch (error) {
        testResults.tests.push({
            name: 'MapReduce Processing',
            status: 'FAILED',
            error: error.message
        });
        console.log('❌ Test MapReduce: FAILED');
    }
    
    // Test 3: Cloud Integration
    try {
        const cloudDemo = executeCloudDemo();
        testResults.tests.push({
            name: 'Cloud Integration',
            status: 'SUCCESS',
            details: cloudDemo
        });
        console.log('✅ Test Cloud Integration: PASSED');
    } catch (error) {
        testResults.tests.push({
            name: 'Cloud Integration',
            status: 'FAILED',
            error: error.message
        });
        console.log('❌ Test Cloud Integration: FAILED');
    }
    
    // Test 4: Metrics
    try {
        testResults.tests.push({
            name: 'Real-time Metrics',
            status: 'SUCCESS',
            details: simulator.metrics
        });
        console.log('✅ Test Metrics: PASSED');
    } catch (error) {
        testResults.tests.push({
            name: 'Real-time Metrics',
            status: 'FAILED',
            error: error.message
        });
        console.log('❌ Test Metrics: FAILED');
    }
    
    const successCount = testResults.tests.filter(t => t.status === 'SUCCESS').length;
    const totalTests = testResults.tests.length;
    
    testResults.summary = {
        total_tests: totalTests,
        passed: successCount,
        failed: totalTests - successCount,
        success_rate: `${(successCount / totalTests * 100).toFixed(1)}%`,
        overall_status: successCount === totalTests ? 'ALL_PASSED' : 'SOME_FAILED'
    };
    
    console.log(`📊 RESUMEN: ${successCount}/${totalTests} tests passed (${testResults.summary.success_rate})`);
    console.log('='.repeat(60));
    
    res.json(testResults);
});

// Página de documentación
app.get('/docs', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>DataCorp - Documentación</title>
        <link href="/css/bootstrap.min.css" rel="stylesheet">
    </head>
    <body>
        <div class="container mt-5">
            <h1>📚 Documentación DataCorp Big Data Platform</h1>
            <div class="row mt-4">
                <div class="col-md-6">
                    <h3>📄 Documentos Disponibles</h3>
                    <ul class="list-group">
                        <li class="list-group-item">
                            <a href="/docs/propuesta" target="_blank">Propuesta Técnica Cloud</a>
                        </li>
                        <li class="list-group-item">
                            <a href="/docs/resumen" target="_blank">Resumen Ejecutivo</a>
                        </li>
                        <li class="list-group-item">
                            <a href="/docs/etica" target="_blank">Ética y Cumplimiento</a>
                        </li>
                        <li class="list-group-item">
                            <a href="/docs/indice" target="_blank">Índice Completo</a>
                        </li>
                    </ul>
                </div>
                <div class="col-md-6">
                    <h3>🚀 APIs Disponibles</h3>
                    <ul class="list-group">
                        <li class="list-group-item">POST /api/simulation/start</li>
                        <li class="list-group-item">POST /api/simulation/stop</li>
                        <li class="list-group-item">POST /api/mapreduce/run</li>
                        <li class="list-group-item">GET /api/cloud/demo</li>
                        <li class="list-group-item">GET /api/metrics</li>
                    </ul>
                </div>
            </div>
            <div class="mt-4">
                <a href="/" class="btn btn-primary">← Volver al Dashboard</a>
            </div>
        </div>
    </body>
    </html>
    `);
});

// Servir documentos markdown como HTML
app.get('/docs/:doc', (req, res) => {
    const docMap = {
        'propuesta': 'PROPUESTA_CLOUD_BIG_DATA.md',
        'resumen': 'RESUMEN_EJECUTIVO_FINAL.md',
        'etica': 'ETICA_Y_CUMPLIMIENTO_LEGAL.md',
        'indice': 'INDICE_COMPLETO_PROPUESTA.md'
    };
    
    const filename = docMap[req.params.doc];
    if (filename && fs.existsSync(filename)) {
        const content = fs.readFileSync(filename, 'utf8');
        res.send(`
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>DataCorp - ${filename}</title>
            <link href="/css/bootstrap.min.css" rel="stylesheet">
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
                pre { background: #f8f9fa; padding: 15px; border-radius: 5px; overflow-x: auto; }
                code { background: #e9ecef; padding: 2px 4px; border-radius: 3px; }
            </style>
        </head>
        <body>
            <div class="container mt-3">
                <div class="d-flex justify-content-between">
                    <h1>📄 ${filename}</h1>
                    <a href="/docs" class="btn btn-secondary">← Documentación</a>
                </div>
                <hr>
                <pre style="white-space: pre-wrap;">${content}</pre>
            </div>
        </body>
        </html>
        `);
    } else {
        res.status(404).send('Documento no encontrado');
    }
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: 'Error interno del servidor', details: err.message });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// ====================================================================
// INICIALIZACIÓN DEL SERVIDOR
// ====================================================================

// WebSocket connections
io.on('connection', (socket) => {
    console.log(`🔌 Cliente conectado: ${socket.id}`);
    
    // Solo enviar métricas si la simulación está corriendo
    if (simulator.isRunning) {
        socket.emit('metrics-update', simulator.metrics);
    }
    
    socket.on('disconnect', () => {
        console.log(`🔌 Cliente desconectado: ${socket.id}`);
    });
});

// Iniciar servidor
server.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('🚀 DATACORP BIG DATA PLATFORM INICIADO');
    console.log('='.repeat(60));
    console.log(`📡 Servidor ejecutándose en: http://localhost:${PORT}`);
    console.log(`📚 Documentación en: http://localhost:${PORT}/docs`);
    console.log(`📊 Dashboard principal: http://localhost:${PORT}`);
    console.log(`🔗 WebSocket activo para datos en tiempo real`);
    console.log('='.repeat(60));
    console.log('💡 Características disponibles:');
    console.log('   • Dashboard interactivo con métricas en tiempo real');
    console.log('   • Simulación de procesamiento MapReduce');
    console.log('   • Demo de integración cloud');
    console.log('   • Documentación completa accesible');
    console.log('   • APIs REST para control de la plataforma');
    console.log('='.repeat(60));
    console.log('⏸️  Simulación lista - Use el dashboard para iniciar');
});

// Manejo de cierre graceful
process.on('SIGINT', () => {
    console.log('\n⏹️ Cerrando DataCorp Platform...');
    simulator.stop();
    server.close(() => {
        console.log('✅ Servidor cerrado correctamente');
        process.exit(0);
    });
});

module.exports = { app, server, simulator };
