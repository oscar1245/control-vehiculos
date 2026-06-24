const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

// Registrar usuario
const register = async (req, res) => {
    try {
        const { nombre, email, password, rol } = req.body;

        const [existe] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
        if (existe.length > 0) {
            return res.status(400).json({ error: 'El email ya está registrado' });
        }

        const hashedPassword = await bcrypt.hash(password, authConfig.saltRounds);

        const [result] = await db.query(
            'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)',
            [nombre, email, hashedPassword, rol || 'operador']
        );

        res.status(201).json({ 
            message: 'Usuario registrado exitosamente',
            id: result.insertId
        });
    } catch (error) {
        console.error('Error en register:', error);
        res.status(500).json({ error: error.message });
    }
};

// Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const [users] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
        
        if (users.length === 0) {
            return res.status(401).json({ error: 'Credenciales incorrectas' });
        }

        const user = users[0];

        if (!user.activo) {
            return res.status(401).json({ error: 'Usuario desactivado' });
        }

        const passwordValida = await bcrypt.compare(password, user.password);
        if (!passwordValida) {
            return res.status(401).json({ error: 'Credenciales incorrectas' });
        }

        await db.query('UPDATE usuarios SET ultimo_acceso = NOW() WHERE id = ?', [user.id]);

        const token = jwt.sign(
            { id: user.id, email: user.email, nombre: user.nombre, rol: user.rol },
            authConfig.secret,
            { expiresIn: authConfig.expiresIn }
        );

        res.json({
            message: 'Login exitoso',
            token,
            usuario: { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol }
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener perfil
const getPerfil = async (req, res) => {
    try {
        const userId = req.userId;
        
        const [users] = await db.query(
            'SELECT id, nombre, email, rol, activo, ultimo_acceso, created_at FROM usuarios WHERE id = ?',
            [userId]
        );
        
        if (users.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        
        res.json(users[0]);
    } catch (error) {
        console.error('Error en getPerfil:', error);
        res.status(500).json({ error: error.message });
    }
};

// Cambiar contraseña
const cambiarPassword = async (req, res) => {
    try {
        const userId = req.userId;
        const { password_actual, password_nueva } = req.body;

        const [users] = await db.query('SELECT password FROM usuarios WHERE id = ?', [userId]);
        
        if (users.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        const passwordValida = await bcrypt.compare(password_actual, users[0].password);
        if (!passwordValida) {
            return res.status(401).json({ error: 'Contraseña actual incorrecta' });
        }

        const hashedPassword = await bcrypt.hash(password_nueva, authConfig.saltRounds);
        
        await db.query('UPDATE usuarios SET password = ? WHERE id = ?', [hashedPassword, userId]);

        res.json({ message: 'Contraseña actualizada exitosamente' });
    } catch (error) {
        console.error('Error en cambiarPassword:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener todos los usuarios (solo admin)
const getUsuarios = async (req, res) => {
    try {
        if (req.userRol !== 'admin') {
            return res.status(403).json({ error: 'Acceso denegado' });
        }

        const [users] = await db.query(
            'SELECT id, nombre, email, rol, activo, ultimo_acceso, created_at FROM usuarios ORDER BY id DESC'
        );
        res.json(users);
    } catch (error) {
        console.error('Error en getUsuarios:', error);
        res.status(500).json({ error: error.message });
    }
};

// Actualizar usuario (solo admin)
const updateUsuario = async (req, res) => {
    try {
        if (req.userRol !== 'admin') {
            return res.status(403).json({ error: 'Acceso denegado' });
        }

        const { id } = req.params;
        const { nombre, email, rol, activo } = req.body;

        await db.query(
            'UPDATE usuarios SET nombre = ?, email = ?, rol = ?, activo = ? WHERE id = ?',
            [nombre, email, rol, activo, id]
        );

        res.json({ message: 'Usuario actualizado' });
    } catch (error) {
        console.error('Error en updateUsuario:', error);
        res.status(500).json({ error: error.message });
    }
};

// Eliminar usuario (solo admin)
const deleteUsuario = async (req, res) => {
    try {
        if (req.userRol !== 'admin') {
            return res.status(403).json({ error: 'Acceso denegado' });
        }

        const { id } = req.params;
        
        if (parseInt(id) === req.userId) {
            return res.status(400).json({ error: 'No puedes eliminar tu propio usuario' });
        }

        await db.query('DELETE FROM usuarios WHERE id = ?', [id]);
        res.json({ message: 'Usuario eliminado' });
    } catch (error) {
        console.error('Error en deleteUsuario:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    register,
    login,
    getPerfil,
    cambiarPassword,
    getUsuarios,
    updateUsuario,
    deleteUsuario
};