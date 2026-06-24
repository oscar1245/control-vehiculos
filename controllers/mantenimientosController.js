const db = require('../config/db');

// Obtener todos los mantenimientos
const getMantenimientos = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT m.*, 
                   v.placa, 
                   v.marca, 
                   v.linea,
                   v.kilometraje_actual
            FROM mantenimientos m
            LEFT JOIN vehiculos v ON m.vehiculo_id = v.id
            ORDER BY m.fecha_trabajo DESC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error en getMantenimientos:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener mantenimientos por vehículo
const getMantenimientosByVehiculo = async (req, res) => {
    try {
        const { vehiculo_id } = req.params;
        const [rows] = await db.query(`
            SELECT * FROM mantenimientos 
            WHERE vehiculo_id = ? 
            ORDER BY fecha_trabajo DESC
        `, [vehiculo_id]);
        res.json(rows);
    } catch (error) {
        console.error('Error en getMantenimientosByVehiculo:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener tipos de documentos
const getTiposDocumentos = async (req, res) => {
    const tipos = [
        'SOAT',
        'Tecnomecánica',
        'Tarjeta de Operación',
        'Tarjeta de Propiedad',
        'Póliza Extracontractual',
        'Póliza Contractual',
        'Revisión Preventiva'
    ];
    res.json(tipos);
};

// Obtener mantenimiento por ID
const getMantenimientoById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT m.*, v.placa, v.marca, v.linea
            FROM mantenimientos m
            LEFT JOIN vehiculos v ON m.vehiculo_id = v.id
            WHERE m.id = ?
        `, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Mantenimiento no encontrado' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error('Error en getMantenimientoById:', error);
        res.status(500).json({ error: error.message });
    }
};

// Crear un nuevo mantenimiento
const createMantenimiento = async (req, res) => {
    try {
        console.log('Body:', req.body);
        console.log('File:', req.file); // Agrega esto para depurar
        
        let {
            vehiculo_id,
            fecha_trabajo,
            tipo,
            descripcion,
            observaciones,
            repuestos,
            taller,
            costo_repuestos,
            costo_mano_obra,
            valor,
            kilometraje,
            kilometraje_proximo,
            fecha_proximo
        } = req.body;

        let soporte_url = null;
        if (req.file) {
            soporte_url = `/uploads/${req.file.filename}`;
            console.log('Archivo guardado en:', soporte_url);
        }

        const [result] = await db.query(
            `INSERT INTO mantenimientos 
            (vehiculo_id, fecha_trabajo, tipo, descripcion, observaciones, 
             repuestos, taller, costo_repuestos, costo_mano_obra, valor, 
             kilometraje, kilometraje_proximo, fecha_proximo, soporte_url) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [vehiculo_id, fecha_trabajo, tipo, descripcion || null, observaciones || null,
             repuestos || null, taller || null, costo_repuestos || 0, costo_mano_obra || 0, 
             valor || 0, kilometraje || null, kilometraje_proximo || null, 
             fecha_proximo || null, soporte_url]
        );

        // Actualizar kilometraje actual del vehículo
        if (kilometraje) {
            await db.query(
                'UPDATE vehiculos SET kilometraje_actual = ? WHERE id = ?',
                [kilometraje, vehiculo_id]
            );
        }

        res.status(201).json({ 
            message: 'Mantenimiento registrado exitosamente', 
            id: result.insertId,
            soporte_url: soporte_url
        });
    } catch (error) {
        console.error('Error en createMantenimiento:', error);
        res.status(500).json({ error: error.message });
    }
};

// Actualizar un mantenimiento
const updateMantenimiento = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            vehiculo_id,
            fecha_trabajo,
            tipo,
            descripcion,
            observaciones,
            repuestos,
            taller,
            valor,
            kilometraje,
            soporte_url
        } = req.body;

        let query = `UPDATE mantenimientos SET 
            vehiculo_id = ?, fecha_trabajo = ?, tipo = ?, descripcion = ?, 
            observaciones = ?, repuestos = ?, taller = ?, valor = ?, kilometraje = ?`;
        
        const params = [vehiculo_id, fecha_trabajo, tipo, descripcion || null, observaciones || null, 
            repuestos || null, taller || null, valor || 0, kilometraje || null];

        if (req.file) {
            query += `, soporte_url = ?`;
            params.push(`/uploads/${req.file.filename}`);
        } else if (soporte_url) {
            query += `, soporte_url = ?`;
            params.push(soporte_url);
        }

        query += ` WHERE id = ?`;
        params.push(id);

        await db.query(query, params);

        res.json({ message: 'Mantenimiento actualizado exitosamente' });
    } catch (error) {
        console.error('Error en updateMantenimiento:', error);
        res.status(500).json({ error: error.message });
    }
};

// Eliminar un mantenimiento
const deleteMantenimiento = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM mantenimientos WHERE id = ?', [id]);
        res.json({ message: 'Mantenimiento eliminado exitosamente' });
    } catch (error) {
        console.error('Error en deleteMantenimiento:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener alertas de mantenimiento
const getAlertasMantenimiento = async (req, res) => {
    try {
        const alertas = [];
        
        // Mantenimientos programados próximos
        const [alertasKm] = await db.query(`
            SELECT 
                v.id as vehiculo_id,
                v.placa,
                v.marca,
                v.linea,
                v.kilometraje_actual
            FROM vehiculos v
            WHERE v.kilometraje_actual > 0
        `);

        res.json(alertas);
    } catch (error) {
        console.error('Error en getAlertasMantenimiento:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener estadísticas de mantenimiento
const getEstadisticasMantenimiento = async (req, res) => {
    try {
        const [totalMantenimientos] = await db.query('SELECT COUNT(*) as total FROM mantenimientos');
        
        const [mantenimientosPorTipo] = await db.query(`
            SELECT tipo, COUNT(*) as cantidad, SUM(valor) as total_costo
            FROM mantenimientos
            GROUP BY tipo
        `);
        
        const [costoTotal] = await db.query('SELECT SUM(valor) as total FROM mantenimientos');
        
        const [topVehiculos] = await db.query(`
            SELECT 
                v.placa,
                v.marca,
                v.linea,
                COUNT(m.id) as num_mantenimientos,
                SUM(m.valor) as total_costo
            FROM vehiculos v
            LEFT JOIN mantenimientos m ON v.id = m.vehiculo_id
            GROUP BY v.id
            ORDER BY total_costo DESC
            LIMIT 5
        `);

        res.json({
            total: totalMantenimientos[0].total || 0,
            por_tipo: mantenimientosPorTipo || [],
            costo_total: costoTotal[0].total || 0,
            top_vehiculos: topVehiculos || []
        });
    } catch (error) {
        console.error('Error en getEstadisticasMantenimiento:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getMantenimientos,
    getMantenimientosByVehiculo,
    getMantenimientoById,
    createMantenimiento,
    getTiposDocumentos,
    updateMantenimiento,
    deleteMantenimiento,
    getAlertasMantenimiento,
    getEstadisticasMantenimiento
};