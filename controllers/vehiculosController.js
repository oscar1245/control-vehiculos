const db = require('../config/db');

// Obtener todos los vehículos
const getVehiculos = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vehiculos ORDER BY id DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener un vehículo por ID
const getVehiculoById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query('SELECT * FROM vehiculos WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Vehículo no encontrado' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear un nuevo vehículo
const createVehiculo = async (req, res) => {
    try {
        const {
            placa, movil, clase, marca, linea, modelo, color,
            capacidad, combustible, numero_motor, numero_chasis,
            carroceria, propietario, cedula_propietario, empresa_afiliada
        } = req.body;

        const [result] = await db.query(
            `INSERT INTO vehiculos 
            (placa, movil, clase, marca, linea, modelo, color, capacidad, 
             combustible, numero_motor, numero_chasis, carroceria, 
             propietario, cedula_propietario, empresa_afiliada) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [placa, movil, clase, marca, linea, modelo, color, capacidad,
             combustible, numero_motor, numero_chasis, carroceria,
             propietario, cedula_propietario, empresa_afiliada]
        );

        res.status(201).json({ 
            message: 'Vehículo creado exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Actualizar un vehículo
const updateVehiculo = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        
        const fields = [];
        const values = [];
        
        for (const [key, value] of Object.entries(updates)) {
            fields.push(`${key} = ?`);
            values.push(value);
        }
        values.push(id);
        
        await db.query(`UPDATE vehiculos SET ${fields.join(', ')} WHERE id = ?`, values);
        res.json({ message: 'Vehículo actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Eliminar un vehículo
const deleteVehiculo = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM vehiculos WHERE id = ?', [id]);
        res.json({ message: 'Vehículo eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Subir foto del vehículo
const uploadFoto = async (req, res) => {
    try {
        const { id } = req.params;
        
        if (!req.file) {
            return res.status(400).json({ message: 'No se subió ninguna foto' });
        }
        
        // Asegurar que la URL tenga el formato correcto
        const fotoUrl = `/uploads/${req.file.filename}`;
        console.log('Foto guardada en:', fotoUrl);
        
        await db.query('UPDATE vehiculos SET foto = ? WHERE id = ?', [fotoUrl, id]);
        
        res.json({ 
            message: 'Foto subida exitosamente', 
            fotoUrl: fotoUrl 
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// EXPORTAR TODAS LAS FUNCIONES (SIEMPRE AL FINAL)
module.exports = {
    getVehiculos,
    getVehiculoById,
    createVehiculo,
    updateVehiculo,
    deleteVehiculo,
    uploadFoto
};