const db = require('../config/db');

// Obtener todos los gastos con información del vehículo
const getGastos = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT g.*, 
                   v.placa, 
                   v.marca, 
                   v.linea,
                   v.movil
            FROM gastos g
            JOIN vehiculos v ON g.vehiculo_id = v.id
            ORDER BY g.fecha DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener un gasto por ID
const getGastoById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT g.*, 
                   v.placa, 
                   v.marca, 
                   v.linea
            FROM gastos g
            JOIN vehiculos v ON g.vehiculo_id = v.id
            WHERE g.id = ?
        `, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Gasto no encontrado' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear un nuevo gasto
const createGasto = async (req, res) => {
    try {
        const {
            vehiculo_id,
            fecha,
            categoria,
            descripcion,
            valor
        } = req.body;

        console.log('Datos recibidos:', { vehiculo_id, fecha, categoria, descripcion, valor }); // Agrega esta línea para depurar

        let comprobante_url = null;
        if (req.file) {
            comprobante_url = `/uploads/${req.file.filename}`;
        }

        const [result] = await db.query(
            `INSERT INTO gastos 
            (vehiculo_id, fecha, categoria, descripcion, valor, comprobante_url) 
            VALUES (?, ?, ?, ?, ?, ?)`,
            [vehiculo_id, fecha, categoria, descripcion, valor, comprobante_url]
        );

        res.status(201).json({ 
            message: 'Gasto registrado exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Actualizar un gasto
const updateGasto = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            vehiculo_id,
            fecha,
            categoria,
            descripcion,
            valor
        } = req.body;

        let query = `UPDATE gastos SET vehiculo_id = ?, fecha = ?, categoria = ?, descripcion = ?, valor = ?`;
        const params = [vehiculo_id, fecha, categoria, descripcion, valor];

        // Si se sube nuevo comprobante
        if (req.file) {
            query += `, comprobante_url = ?`;
            params.push(`/uploads/${req.file.filename}`);
        }

        query += ` WHERE id = ?`;
        params.push(id);

        await db.query(query, params);

        res.json({ message: 'Gasto actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Eliminar un gasto
const deleteGasto = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM gastos WHERE id = ?', [id]);
        res.json({ message: 'Gasto eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Categorías predefinidas de gastos
const getCategoriasGastos = async (req, res) => {
    const categorias = [
        'Combustible',
        'Peajes',
        'Mantenimiento',
        'Lavado',
        'Viáticos',
        'Alimentación',
        'Hoteles',
        'Repuestos',
        'Impuestos',
        'Seguros',
        'Otros'
    ];
    res.json(categorias);
};

module.exports = {
    getGastos,
    getGastoById,
    createGasto,
    updateGasto,
    deleteGasto,
    getCategoriasGastos
};