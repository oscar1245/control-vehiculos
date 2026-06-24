const db = require('../config/db');

// Obtener todas las órdenes
const getOrdenes = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT o.*, 
                   c.nombre as conductor_nombre_completo,
                   v.placa as vehiculo_placa_completa,
                   v.marca as vehiculo_marca_completa
            FROM ordenes_servicio o
            LEFT JOIN conductores c ON o.conductor_id = c.id
            LEFT JOIN vehiculos v ON o.vehiculo_id = v.id
            ORDER BY o.fecha DESC, o.id DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error en getOrdenes:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener una orden por ID
const getOrdenById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT o.*, 
                   c.nombre as conductor_nombre_completo,
                   v.placa as vehiculo_placa_completa
            FROM ordenes_servicio o
            LEFT JOIN conductores c ON o.conductor_id = c.id
            LEFT JOIN vehiculos v ON o.vehiculo_id = v.id
            WHERE o.id = ?
        `, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Orden no encontrada' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error('Error en getOrdenById:', error);
        res.status(500).json({ error: error.message });
    }
};

// Crear una nueva orden
const createOrden = async (req, res) => {
    try {
        const {
            numero_orden,
            fecha,
            empresa,
            solicitante,
            nombre_cliente,
            telefono,
            origen,
            destino,
            hora_salida,
            hora_llegada,
            observaciones,
            disponibilidad,
            conductor_id,
            vehiculo_id,
            atencion_conductor,
            puntualidad,
            aseo_vehiculo,
            calidad_servicio,
            calificacion_promedio,
            firma_nombre,
            valor_servicio,
            tipo_pago,
            conductor_nombre,
            vehiculo_placa,
            vehiculo_marca
        } = req.body;

        // Calcular calificación promedio si no viene
        const promedio = calificacion_promedio || 
            ((atencion_conductor || 5) + (puntualidad || 5) + (aseo_vehiculo || 5) + (calidad_servicio || 5)) / 4;

        const [result] = await db.query(`
            INSERT INTO ordenes_servicio (
                numero_orden, fecha, empresa, solicitante, nombre_cliente, telefono,
                origen, destino, hora_salida, hora_llegada, observaciones, disponibilidad,
                conductor_id, vehiculo_id, atencion_conductor, puntualidad, aseo_vehiculo,
                calidad_servicio, calificacion_promedio, firma_nombre, valor_servicio, tipo_pago,
                conductor_nombre, vehiculo_placa, vehiculo_marca
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            numero_orden, fecha, empresa, solicitante || null, nombre_cliente, telefono || null,
            origen || null, destino || null, hora_salida || null, hora_llegada || null, 
            observaciones || null, disponibilidad || null,
            conductor_id || null, vehiculo_id || null, atencion_conductor || 5, puntualidad || 5,
            aseo_vehiculo || 5, calidad_servicio || 5, promedio, firma_nombre || null,
            valor_servicio || 0, tipo_pago || 'Efectivo', conductor_nombre || null,
            vehiculo_placa || null, vehiculo_marca || null
        ]);

        res.status(201).json({ 
            message: 'Orden creada exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        console.error('Error en createOrden:', error);
        res.status(500).json({ error: error.message });
    }
};

// Eliminar una orden
const deleteOrden = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Obtener la orden antes de eliminar
        const [ordenes] = await db.query('SELECT * FROM ordenes_servicio WHERE id = ?', [id]);
        if (ordenes.length === 0) {
            return res.status(404).json({ message: 'Orden no encontrada' });
        }
        
        const orden = ordenes[0];
        
        // Eliminar la orden
        await db.query('DELETE FROM ordenes_servicio WHERE id = ?', [id]);
        
        res.json({ 
            message: 'Orden eliminada exitosamente',
            orden: orden
        });
    } catch (error) {
        console.error('Error en deleteOrden:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getOrdenes,
    getOrdenById,
    createOrden,
    deleteOrden
};