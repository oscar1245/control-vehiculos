const db = require('../config/db');

// Obtener todos los documentos
const getDocumentos = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT d.*, 
                   v.placa, 
                   v.marca, 
                   v.linea,
                   v.movil
            FROM documentos d
            JOIN vehiculos v ON d.vehiculo_id = v.id
            ORDER BY d.fecha_vencimiento ASC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error en getDocumentos:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener documentos por vehículo
const getDocumentosByVehiculo = async (req, res) => {
    try {
        const { vehiculo_id } = req.params;
        const [rows] = await db.query(`
            SELECT * FROM documentos 
            WHERE vehiculo_id = ? 
            ORDER BY fecha_vencimiento ASC
        `, [vehiculo_id]);
        res.json(rows);
    } catch (error) {
        console.error('Error en getDocumentosByVehiculo:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener documentos por vencer (próximos 30 días)
const getDocumentosPorVencer = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT d.*, 
                   v.placa, 
                   v.marca, 
                   v.linea,
                   DATEDIFF(d.fecha_vencimiento, CURDATE()) as dias_restantes
            FROM documentos d
            JOIN vehiculos v ON d.vehiculo_id = v.id
            WHERE d.fecha_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
            ORDER BY d.fecha_vencimiento ASC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error en getDocumentosPorVencer:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener documentos vencidos
const getDocumentosVencidos = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT d.*, 
                   v.placa, 
                   v.marca, 
                   v.linea,
                   DATEDIFF(CURDATE(), d.fecha_vencimiento) as dias_vencidos
            FROM documentos d
            JOIN vehiculos v ON d.vehiculo_id = v.id
            WHERE d.fecha_vencimiento < CURDATE()
            ORDER BY d.fecha_vencimiento ASC
        `);
        res.json(rows);
    } catch (error) {
        console.error('Error en getDocumentosVencidos:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener tipos de documentos
const getTiposDocumentos = (req, res) => {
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

// Obtener un documento por ID
const getDocumentoById = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await db.query(`
            SELECT d.*, v.placa, v.marca, v.linea
            FROM documentos d
            JOIN vehiculos v ON d.vehiculo_id = v.id
            WHERE d.id = ?
        `, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Documento no encontrado' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error('Error en getDocumentoById:', error);
        res.status(500).json({ error: error.message });
    }
};

// Crear un nuevo documento CON SUBIDA DE ARCHIVO
const createDocumento = async (req, res) => {
    console.log('=== CREATE DOCUMENTO ===');
    console.log('Body:', req.body);
    console.log('File:', req.file);
    
    try {
        const {
            vehiculo_id,
            tipo,
            numero_documento,
            fecha_expedicion,
            fecha_vencimiento,
            observaciones
        } = req.body;

        // Validación
        if (!vehiculo_id) {
            return res.status(400).json({ error: 'El vehículo es requerido' });
        }
        if (!tipo) {
            return res.status(400).json({ error: 'El tipo de documento es requerido' });
        }
        if (!fecha_vencimiento) {
            return res.status(400).json({ error: 'La fecha de vencimiento es requerida' });
        }

        let archivo_url = null;
        if (req.file) {
            archivo_url = `/uploads/${req.file.filename}`;
            console.log('Archivo guardado en:', archivo_url);
        }

        const [result] = await db.query(
            `INSERT INTO documentos 
            (vehiculo_id, tipo, numero_documento, fecha_expedicion, 
             fecha_vencimiento, observaciones, archivo_url) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [vehiculo_id, tipo, numero_documento || null, fecha_expedicion || null,
             fecha_vencimiento, observaciones || null, archivo_url]
        );

        res.status(201).json({ 
            message: 'Documento registrado exitosamente', 
            id: result.insertId,
            archivo_url: archivo_url
        });
    } catch (error) {
        console.error('Error en createDocumento:', error);
        res.status(500).json({ error: error.message });
    }
};

// Actualizar un documento CON SUBIDA DE ARCHIVO
const updateDocumento = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            vehiculo_id,
            tipo,
            numero_documento,
            fecha_expedicion,
            fecha_vencimiento,
            observaciones
        } = req.body;

        let query = `UPDATE documentos SET 
            vehiculo_id = ?, 
            tipo = ?, 
            numero_documento = ?, 
            fecha_expedicion = ?, 
            fecha_vencimiento = ?, 
            observaciones = ?`;
        
        const params = [vehiculo_id, tipo, numero_documento || null, 
            fecha_expedicion || null, fecha_vencimiento, observaciones || null];

        if (req.file) {
            query += `, archivo_url = ?`;
            params.push(`/uploads/${req.file.filename}`);
        }

        query += ` WHERE id = ?`;
        params.push(id);

        await db.query(query, params);

        res.json({ message: 'Documento actualizado exitosamente' });
    } catch (error) {
        console.error('Error en updateDocumento:', error);
        res.status(500).json({ error: error.message });
    }
};

// Eliminar un documento
const deleteDocumento = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM documentos WHERE id = ?', [id]);
        res.json({ message: 'Documento eliminado exitosamente' });
    } catch (error) {
        console.error('Error en deleteDocumento:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener estadísticas de documentos
const getEstadisticasDocumentos = async (req, res) => {
    try {
        const [total] = await db.query('SELECT COUNT(*) as total FROM documentos');
        
        const [porVencer] = await db.query(`
            SELECT COUNT(*) as total 
            FROM documentos 
            WHERE fecha_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
        `);
        
        const [vencidos] = await db.query(`
            SELECT COUNT(*) as total 
            FROM documentos 
            WHERE fecha_vencimiento < CURDATE()
        `);
        
        const [porTipo] = await db.query(`
            SELECT tipo, COUNT(*) as cantidad
            FROM documentos
            GROUP BY tipo
        `);

        res.json({
            total: total[0].total,
            por_vencer: porVencer[0].total,
            vencidos: vencidos[0].total,
            por_tipo: porTipo
        });
    } catch (error) {
        console.error('Error en getEstadisticasDocumentos:', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getDocumentos,
    getDocumentosByVehiculo,
    getDocumentosPorVencer,
    getDocumentosVencidos,
    getTiposDocumentos,
    getDocumentoById,
    createDocumento,
    updateDocumento,
    deleteDocumento,
    getEstadisticasDocumentos
};