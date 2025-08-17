# 🚀 DataCorp Big Data Platform - Setup en Nueva Máquina

## ✅ **Setup Ultra-Simple (2 comandos)**

```bash
npm install
npm start
```

**¡Eso es todo!** El dashboard estará disponible en `http://localhost:3000`

---

## 📋 **Setup Completo Paso a Paso**

### **Prerequisitos**
- ✅ **Node.js**: v16.0.0 o superior ([Descargar aquí](https://nodejs.org/))
- ✅ **npm**: Se instala automáticamente con Node.js
- ✅ **Sistema**: Linux, macOS, o Windows

### **Verificar Prerequisitos**
```bash
node --version    # Debe mostrar v16+ 
npm --version     # Debe mostrar 8+
```

### **Setup del Proyecto**

#### 1️⃣ **Clonar/Copiar el Proyecto**
```bash
# Si tienes el proyecto en un repositorio
git clone <url-del-repo>
cd DATACORP

# O simplemente copia la carpeta DATACORP completa
```

#### 2️⃣ **Instalar Dependencias**
```bash
npm install
```
*Esto instalará todas las 25+ dependencias automáticamente*

#### 3️⃣ **Iniciar la Plataforma**
```bash
npm start
```

#### 4️⃣ **Verificar que Funciona**
- Abre tu navegador en: `http://localhost:3000`
- Deberías ver el dashboard de DataCorp Big Data Platform
- Prueba presionar "Iniciar Simulación" para ver datos en tiempo real

---

## 🌐 **Opciones de Deploy**

### **Opción 1: Setup Básico**
```bash
npm install && npm start
```

### **Opción 2: Con VS Code**
```bash
# Abrir VS Code en la carpeta del proyecto
code .

# Usar Command Palette (Ctrl+Shift+P)
# "Tasks: Run Task" → "🚀 Deploy DataCorp Platform"
```

### **Opción 3: Con Script de Deploy**
```bash
chmod +x deploy.sh
./deploy.sh
```

---

## 🔧 **Comandos Disponibles**

```bash
npm start              # Iniciar servidor
npm run dev            # Modo desarrollo con auto-reload
npm run deploy         # Deploy completo
npm run stop           # Detener servidor
npm restart            # Reiniciar servidor
npm run status         # Ver estado del servidor
```

---

## 📊 **URLs Disponibles Tras el Setup**

- **🏠 Dashboard Principal**: `http://localhost:3000`
- **📚 Documentación**: `http://localhost:3000/docs`
- **⚙️ API Status**: `http://localhost:3000/api/simulation/status`
- **📈 Métricas**: `http://localhost:3000/api/metrics`

---

## 🐛 **Troubleshooting**

### **Error: Puerto 3000 en uso**
```bash
# Cambiar puerto temporalmente
PORT=3001 npm start
```

### **Error: Node.js versión antigua**
```bash
# Actualizar Node.js desde https://nodejs.org/
node --version  # Verificar que sea v16+
```

### **Error: Dependencias no instaladas**
```bash
rm -rf node_modules package-lock.json
npm install
```

### **Error: Permisos en Linux/macOS**
```bash
sudo npm install -g npm@latest
# O usar nvm para gestión de Node.js
```

---

## 📁 **Estructura del Proyecto (Después del Setup)**

```
DATACORP/
├── node_modules/          # ← Se crea con npm install
├── server.js             # ← Servidor principal
├── package.json          # ← Configuración y dependencias
├── DEPLOY.md             # ← Esta guía
├── .vscode/              # ← Configuración VS Code
│   ├── tasks.json
│   ├── launch.json
│   └── settings.json
└── docs/                 # ← Documentación
```

---

## ✅ **Verificación Final**

Después del setup, verifica que todo funciona:

1. **✅ Servidor corriendo**: Mensaje de inicio en terminal
2. **✅ Dashboard accesible**: `http://localhost:3000` carga
3. **✅ Simulación funciona**: Botón "Iniciar Simulación" genera datos
4. **✅ APIs responden**: `http://localhost:3000/api/simulation/status` devuelve JSON
5. **✅ WebSocket activo**: Gráficos se actualizan en tiempo real

---

## 🎯 **Setup de 30 Segundos**

```bash
# Todo en una línea
npm install && npm start && echo "✅ DataCorp Platform running on http://localhost:3000"
```

**¡Eso es todo!** 🚀

---

*DataCorp Big Data Platform - Setup diseñado para ser ultra-simple en cualquier máquina*
