const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const vehiculosRoutes = require('./routes/vehiculosRoutes');
const conductoresRoutes = require('./routes/conductoresRoutes');
const ingresosRoutes = require('./routes/ingresosRoutes');
const gastosRoutes = require('./routes/gastosRoutes');
const mantenimientosRoutes = require('./routes/mantenimientosRoutes');
const documentosRoutes = require('./routes/documentosRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const combustibleRoutes = require('./routes/combustibleRoutes');
const ordenesRoutes = require('./routes/ordenesRoutes');
const auth = require('./middlewares/auth');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// CONFIGURACIÓN CORS
// ============================================
const corsOptions = {
    origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
    credentials: true,
    optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// ============================================
// MIDDLEWARES GLOBALES
// ============================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ============================================
// CARPETA PÚBLICA PARA IMÁGENES - CON CORS PERMITIDO
// ============================================
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
    setHeaders: (res, path, stat) => {
        res.set('Access-Control-Allow-Origin', '*');
        res.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
        res.set('Access-Control-Allow-Headers', 'Content-Type');
    }
}));

// ============================================
// RATE LIMITING
// ============================================
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: 'Demasiados intentos. Intenta de nuevo en 15 minutos'
});

// ============================================
// RUTAS PÚBLICAS
// ============================================
app.get('/', (req, res) => {
    res.json({ message: 'API de Control de Vehículos funcionando 🚗' });
});

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);

// ============================================
// MIDDLEWARE DE AUTENTICACIÓN
// ============================================
app.use(auth.verificarToken);

// ============================================
// RUTAS PROTEGIDAS
// ============================================
app.use('/api/vehiculos', vehiculosRoutes);
app.use('/api/conductores', conductoresRoutes);
app.use('/api/ingresos', ingresosRoutes);
app.use('/api/gastos', gastosRoutes);
app.use('/api/mantenimientos', mantenimientosRoutes);
app.use('/api/documentos', documentosRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/combustible', combustibleRoutes);
app.use('/api/ordenes', ordenesRoutes);

// ============================================
// INICIAR SERVIDOR
// ============================================
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});