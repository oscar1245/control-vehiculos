const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

// Verificar token
const verificarToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado' });
    }

    try {
        const decoded = jwt.verify(token, authConfig.secret);
        req.userId = decoded.id;
        req.userEmail = decoded.email;
        req.userNombre = decoded.nombre;
        req.userRol = decoded.rol;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido o expirado' });
    }
};

// Verificar rol de administrador
const verificarAdmin = (req, res, next) => {
    if (req.userRol !== 'admin') {
        return res.status(403).json({ error: 'Acceso denegado. Se requiere rol de administrador' });
    }
    next();
};

// Verificar rol de operador o admin
const verificarOperador = (req, res, next) => {
    if (req.userRol !== 'admin' && req.userRol !== 'operador') {
        return res.status(403).json({ error: 'Acceso denegado. Se requiere rol de operador o administrador' });
    }
    next();
};

module.exports = {
    verificarToken,
    verificarAdmin,
    verificarOperador
};