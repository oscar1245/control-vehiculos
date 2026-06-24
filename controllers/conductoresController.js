const db = require('../config/db');

// Obtener todos los conductores
const getConductores = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT c.*, 
                   v.placa as vehiculo_placa,
                   v.marca as vehiculo_marca,
                   v.linea as vehiculo_linea
            FROM conductores c
            LEFT JOIN asignaciones a ON c.id = a.conductor_id AND a.activo = true
            LEFT JOIN vehiculos v ON a.vehiculo_id = v.id
            ORDER BY c.id DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener un conductor por ID
const getConductorById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query('SELECT * FROM conductores WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Conductor no encontrado' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear un nuevo conductor
const createConductor = async (req, res) => {
    try {
        const {
            nombre, cedula, licencia_numero, licencia_vencimiento
        } = req.body;

        const [result] = await db.query(
            `INSERT INTO conductores 
            (nombre, cedula, licencia_numero, licencia_vencimiento) 
            VALUES (?, ?, ?, ?)`,
            [nombre, cedula, licencia_numero, licencia_vencimiento]
        );

        res.status(201).json({ 
            message: 'Conductor creado exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Actualizar un conductor
const updateConductor = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            nombre, cedula, licencia_numero, licencia_vencimiento
        } = req.body;

        await db.query(
            `UPDATE conductores 
             SET nombre = ?, cedula = ?, licencia_numero = ?, licencia_vencimiento = ?
             WHERE id = ?`,
            [nombre, cedula, licencia_numero, licencia_vencimiento, id]
        );

        res.json({ message: 'Conductor actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Eliminar un conductor
const deleteConductor = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM conductores WHERE id = ?', [id]);
        res.json({ message: 'Conductor eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Subir foto de cédula
const uploadCedula = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!req.file) {
            return res.status(400).json({ message: 'No se subió ninguna foto' });
        }
        
        const fotoUrl = `/uploads/${req.file.filename}`;
        
        await db.query('UPDATE conductores SET foto_cedula = ? WHERE id = ?', [fotoUrl, id]);
        
        res.json({ 
            message: 'Foto de cédula subida exitosamente', 
            fotoUrl: fotoUrl 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Subir foto de licencia
const uploadLicencia = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!req.file) {
            return res.status(400).json({ message: 'No se subió ninguna foto' });
        }
        
        const fotoUrl = `/uploads/${req.file.filename}`;
        
        await db.query('UPDATE conductores SET licencia_archivo = ? WHERE id = ?', [fotoUrl, id]);
        
        res.json({ 
            message: 'Foto de licencia subida exitosamente', 
            fotoUrl: fotoUrl 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Asignar conductor a vehículo
const asignarVehiculo = async (req, res) => {
    try {
        const { conductor_id, vehiculo_id } = req.body;
        
        // Desactivar asignaciones anteriores del mismo conductor
        await db.query(
            'UPDATE asignaciones SET activo = false WHERE conductor_id = ?',
            [conductor_id]
        );
        
        // Crear nueva asignación
        const [result] = await db.query(
            `INSERT INTO asignaciones (conductor_id, vehiculo_id, fecha_asignacion, activo)
             VALUES (?, ?, CURDATE(), true)`,
            [conductor_id, vehiculo_id]
        );
        
        res.json({ 
            message: 'Conductor asignado exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener vehículos disponibles para asignar
const getVehiculosDisponibles = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT v.* 
            FROM vehiculos v
            LEFT JOIN asignaciones a ON v.id = a.vehiculo_id AND a.activo = true
            WHERE a.vehiculo_id IS NULL
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getConductores,
    getConductorById,
    createConductor,
    updateConductor,
    deleteConductor,
    uploadCedula,
    uploadLicencia,
    asignarVehiculo,
    getVehiculosDisponibles
};