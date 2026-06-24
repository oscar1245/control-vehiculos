const db = require('../config/db');

// Obtener todas las cargas de combustible
const getCargas = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT c.*, 
                   v.placa, v.marca, v.linea,
                   co.nombre as conductor_nombre
            FROM combustible c
            JOIN vehiculos v ON c.vehiculo_id = v.id
            LEFT JOIN conductores co ON c.conductor_id = co.id
            ORDER BY c.fecha DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener cargas por vehículo
const getCargasByVehiculo = async (req, res) => {
    try {
        const { vehiculo_id } = req.params;
        const [rows] = await db.query(`
            SELECT c.*, co.nombre as conductor_nombre
            FROM combustible c
            LEFT JOIN conductores co ON c.conductor_id = co.id
            WHERE c.vehiculo_id = ?
            ORDER BY c.fecha DESC
        `, [vehiculo_id]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear nueva carga de combustible
const createCarga = async (req, res) => {
    try {
        const {
            vehiculo_id,
            conductor_id,
            fecha,
            kilometraje,
            galones,
            precio_galon,
            valor_total,
            tipo_combustible,
            estacion_servicio,
            numero_factura,
            observaciones
        } = req.body;

        let factura_url = null;
        if (req.file) {
            factura_url = `/uploads/${req.file.filename}`;
        }

        const [result] = await db.query(`
            INSERT INTO combustible (
                vehiculo_id, conductor_id, fecha, kilometraje, galones,
                precio_galon, valor_total, tipo_combustible, estacion_servicio,
                numero_factura, factura_url, observaciones
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            vehiculo_id, conductor_id || null, fecha, kilometraje, galones,
            precio_galon, valor_total, tipo_combustible || null,
            estacion_servicio || null, numero_factura || null, factura_url,
            observaciones || null
        ]);

        // Actualizar kilometraje del vehículo
        await db.query('UPDATE vehiculos SET kilometraje_actual = ? WHERE id = ?', [kilometraje, vehiculo_id]);

        res.status(201).json({ message: 'Carga registrada exitosamente', id: result.insertId });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Actualizar carga
const updateCarga = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            vehiculo_id,
            conductor_id,
            fecha,
            kilometraje,
            galones,
            precio_galon,
            valor_total,
            tipo_combustible,
            estacion_servicio,
            numero_factura,
            observaciones
        } = req.body;

        let factura_url = null;
        if (req.file) {
            factura_url = `/uploads/${req.file.filename}`;
        }

        let query = `
            UPDATE combustible SET 
                vehiculo_id = ?, conductor_id = ?, fecha = ?, kilometraje = ?,
                galones = ?, precio_galon = ?, valor_total = ?, tipo_combustible = ?,
                estacion_servicio = ?, numero_factura = ?, observaciones = ?
        `;
        let params = [
            vehiculo_id, conductor_id || null, fecha, kilometraje, galones,
            precio_galon, valor_total, tipo_combustible || null,
            estacion_servicio || null, numero_factura || null, observaciones || null
        ];

        if (factura_url) {
            query += `, factura_url = ?`;
            params.push(factura_url);
        }

        query += ` WHERE id = ?`;
        params.push(id);

        await db.query(query, params);
        res.json({ message: 'Carga actualizada exitosamente' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Eliminar carga
const deleteCarga = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM combustible WHERE id = ?', [id]);
        res.json({ message: 'Carga eliminada exitosamente' });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener estadísticas de combustible
const getEstadisticas = async (req, res) => {
    try {
        // Total gastado en combustible
        const [totalGastado] = await db.query('SELECT SUM(valor_total) as total FROM combustible');
        
        // Total galones consumidos
        const [totalGalones] = await db.query('SELECT SUM(galones) as total FROM combustible');
        
        // Promedio de precio por galón
        const [precioPromedio] = await db.query('SELECT AVG(precio_galon) as promedio FROM combustible');
        
        // Consumo por vehículo
        const [consumoVehiculos] = await db.query(`
            SELECT v.placa, SUM(c.galones) as galones, SUM(c.valor_total) as total
            FROM combustible c
            JOIN vehiculos v ON c.vehiculo_id = v.id
            GROUP BY v.id
            ORDER BY total DESC
            LIMIT 5
        `);
        
        res.json({
            total_gastado: totalGastado[0].total || 0,
            total_galones: totalGalones[0].total || 0,
            precio_promedio: precioPromedio[0].promedio || 0,
            consumo_vehiculos: consumoVehiculos
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getCargas,
    getCargasByVehiculo,
    createCarga,
    updateCarga,
    deleteCarga,
    getEstadisticas
};