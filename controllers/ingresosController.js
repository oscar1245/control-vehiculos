const db = require('../config/db');

// Obtener todos los ingresos con información del vehículo
const getIngresos = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT i.*, 
                   v.placa, 
                   v.marca, 
                   v.linea,
                   v.movil
            FROM ingresos i
            JOIN vehiculos v ON i.vehiculo_id = v.id
            ORDER BY i.fecha DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener un ingreso por ID
const getIngresoById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT i.*, 
                   v.placa, 
                   v.marca, 
                   v.linea
            FROM ingresos i
            JOIN vehiculos v ON i.vehiculo_id = v.id
            WHERE i.id = ?
        `, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Ingreso no encontrado' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear un nuevo ingreso
const createIngreso = async (req, res) => {
    try {
        const {
            vehiculo_id,
            fecha,
            concepto,
            valor,
            tipo_pago,
            empresa_cliente
        } = req.body;

        const [result] = await db.query(
            `INSERT INTO ingresos 
            (vehiculo_id, fecha, concepto, valor, tipo_pago, empresa_cliente) 
            VALUES (?, ?, ?, ?, ?, ?)`,
            [vehiculo_id, fecha, concepto, valor, tipo_pago, empresa_cliente]
        );

        res.status(201).json({ 
            message: 'Ingreso registrado exitosamente', 
            id: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Actualizar un ingreso
const updateIngreso = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            vehiculo_id,
            fecha,
            concepto,
            valor,
            tipo_pago,
            empresa_cliente
        } = req.body;

        await db.query(
            `UPDATE ingresos 
             SET vehiculo_id = ?, fecha = ?, concepto = ?, valor = ?, 
                 tipo_pago = ?, empresa_cliente = ?
             WHERE id = ?`,
            [vehiculo_id, fecha, concepto, valor, tipo_pago, empresa_cliente, id]
        );

        res.json({ message: 'Ingreso actualizado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Eliminar un ingreso
const deleteIngreso = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM ingresos WHERE id = ?', [id]);
        res.json({ message: 'Ingreso eliminado exitosamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener resumen de ingresos por período
const getResumenIngresos = async (req, res) => {
    try {
        const { periodo } = req.query; // mes, año, rango
        let query = '';
        
        switch(periodo) {
            case 'mes':
                query = `
                    SELECT 
                        DATE_FORMAT(fecha, '%Y-%m-%d') as dia,
                        SUM(valor) as total,
                        COUNT(*) as cantidad
                    FROM ingresos
                    WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                    GROUP BY DATE_FORMAT(fecha, '%Y-%m-%d')
                    ORDER BY fecha DESC
                `;
                break;
            default:
                query = `
                    SELECT 
                        DATE_FORMAT(fecha, '%Y-%m') as mes,
                        SUM(valor) as total,
                        COUNT(*) as cantidad
                    FROM ingresos
                    WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
                    GROUP BY DATE_FORMAT(fecha, '%Y-%m')
                    ORDER BY mes DESC
                `;
        }
        
        const [rows] = await db.query(query);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getIngresos,
    getIngresoById,
    createIngreso,
    updateIngreso,
    deleteIngreso,
    getResumenIngresos
};