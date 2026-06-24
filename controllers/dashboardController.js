const db = require('../config/db');

// Obtener estadísticas generales
const getEstadisticas = async (req, res) => {
    try {
        const [vehiculos] = await db.query('SELECT COUNT(*) as total FROM vehiculos');
        const [conductores] = await db.query('SELECT COUNT(*) as total FROM conductores');
        
        const [licenciasPorVencer] = await db.query(`
            SELECT COUNT(*) as total 
            FROM conductores 
            WHERE licencia_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
        `);
        
        const [licenciasVencidas] = await db.query(`
            SELECT COUNT(*) as total 
            FROM conductores 
            WHERE licencia_vencimiento < CURDATE()
        `);
        
        const [vehiculosSinConductor] = await db.query(`
            SELECT COUNT(*) as total 
            FROM vehiculos v
            LEFT JOIN asignaciones a ON v.id = a.vehiculo_id AND a.activo = true
            WHERE a.vehiculo_id IS NULL
        `);
        
        const [totalIngresos] = await db.query(`
            SELECT COALESCE(SUM(valor), 0) as total 
            FROM ingresos 
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        `);
        
        const [totalGastos] = await db.query(`
            SELECT COALESCE(SUM(valor), 0) as total 
            FROM gastos 
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        `);
        
        const [totalMantenimientos] = await db.query('SELECT COUNT(*) as total FROM mantenimientos');
        
        const [costoMantenimiento] = await db.query('SELECT COALESCE(SUM(valor), 0) as total FROM mantenimientos');
        
        const balance = (totalIngresos[0].total || 0) - (totalGastos[0].total || 0) - (costoMantenimiento[0].total || 0);
        
        res.json({
            total_vehiculos: vehiculos[0]?.total || 0,
            total_conductores: conductores[0]?.total || 0,
            licencias_por_vencer: licenciasPorVencer[0]?.total || 0,
            licencias_vencidas: licenciasVencidas[0]?.total || 0,
            vehiculos_sin_conductor: vehiculosSinConductor[0]?.total || 0,
            total_ingresos: totalIngresos[0]?.total || 0,
            total_gastos: totalGastos[0]?.total || 0,
            balance: balance,
            total_mantenimientos: totalMantenimientos[0]?.total || 0,
            costo_mantenimiento: costoMantenimiento[0]?.total || 0
        });
    } catch (error) {
        console.error('Error en getEstadisticas:', error);
        res.status(500).json({ error: error.message });
    }
};

// Obtener ingresos por mes
const getIngresosPorMes = async (req, res) => {
    try {
        const [ingresos] = await db.query(`
            SELECT 
                DATE_FORMAT(fecha, '%Y-%m') as mes,
                COALESCE(SUM(valor), 0) as total
            FROM ingresos
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
            GROUP BY DATE_FORMAT(fecha, '%Y-%m')
            ORDER BY mes ASC
        `);
        res.json(ingresos);
    } catch (error) {
        res.json([]);
    }
};

// Obtener gastos por mes
const getGastosPorMes = async (req, res) => {
    try {
        const [gastos] = await db.query(`
            SELECT 
                DATE_FORMAT(fecha, '%Y-%m') as mes,
                COALESCE(SUM(valor), 0) as total
            FROM gastos
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
            GROUP BY DATE_FORMAT(fecha, '%Y-%m')
            ORDER BY mes ASC
        `);
        res.json(gastos);
    } catch (error) {
        res.json([]);
    }
};

// Obtener gastos por categoría
const getGastosPorCategoria = async (req, res) => {
    try {
        const [gastos] = await db.query(`
            SELECT 
                COALESCE(categoria, 'Sin categoría') as categoria,
                COALESCE(SUM(valor), 0) as total
            FROM gastos
            GROUP BY categoria
            HAVING total > 0
            ORDER BY total DESC
        `);
        res.json(gastos);
    } catch (error) {
        console.error('Error en getGastosPorCategoria:', error);
        res.json([]);
    }
};

// Obtener vehículos con más ingresos
const getVehiculosTop = async (req, res) => {
    try {
        const [vehiculos] = await db.query(`
            SELECT 
                v.placa,
                v.marca,
                v.linea,
                COUNT(i.id) as num_ingresos,
                COALESCE(SUM(i.valor), 0) as total_ingresos
            FROM vehiculos v
            LEFT JOIN ingresos i ON v.id = i.vehiculo_id
            GROUP BY v.id
            ORDER BY total_ingresos DESC
            LIMIT 5
        `);
        res.json(vehiculos);
    } catch (error) {
        console.error('Error en getVehiculosTop:', error);
        res.json([]);
    }
};

// Obtener alertas recientes
const getAlertasRecientes = async (req, res) => {
    try {
        const alertas = [];
        
        const [licencias] = await db.query(`
            SELECT 
                nombre,
                licencia_vencimiento,
                DATEDIFF(licencia_vencimiento, CURDATE()) as dias_restantes
            FROM conductores
            WHERE licencia_vencimiento IS NOT NULL
              AND licencia_vencimiento <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
            ORDER BY licencia_vencimiento ASC
            LIMIT 5
        `);
        
        licencias.forEach(l => {
            alertas.push({
                id: `lic_${Date.now()}_${Math.random()}`,
                tipo: l.dias_restantes < 0 ? 'peligro' : 'advertencia',
                mensaje: l.dias_restantes < 0 
                    ? `⚠️ Licencia de ${l.nombre} VENCIDA`
                    : `📅 Licencia de ${l.nombre} vence en ${l.dias_restantes} días`,
                fecha: l.licencia_vencimiento || new Date().toISOString()
            });
        });
        
        const [documentos] = await db.query(`
            SELECT 
                d.tipo,
                d.fecha_vencimiento,
                v.placa,
                DATEDIFF(d.fecha_vencimiento, CURDATE()) as dias_restantes
            FROM documentos d
            JOIN vehiculos v ON d.vehiculo_id = v.id
            WHERE d.fecha_vencimiento <= DATE_ADD(CURDATE(), INTERVAL 30 DAY)
            ORDER BY d.fecha_vencimiento ASC
            LIMIT 5
        `);
        
        documentos.forEach(d => {
            alertas.push({
                id: `doc_${Date.now()}_${Math.random()}`,
                tipo: d.dias_restantes < 0 ? 'peligro' : 'advertencia',
                mensaje: d.dias_restantes < 0
                    ? `⚠️ ${d.tipo} de ${d.placa} VENCIDO`
                    : `📄 ${d.tipo} de ${d.placa} vence en ${d.dias_restantes} días`,
                fecha: d.fecha_vencimiento
            });
        });
        
        alertas.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
        res.json(alertas.slice(0, 10));
    } catch (error) {
        console.error('Error en getAlertasRecientes:', error);
        res.json([]);
    }
};

// Obtener datos comparativos ingresos vs gastos
const getComparativoIngresosGastos = async (req, res) => {
    try {
        const [ingresos] = await db.query(`
            SELECT 
                DATE_FORMAT(fecha, '%Y-%m') as mes,
                COALESCE(SUM(valor), 0) as total
            FROM ingresos
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
            GROUP BY DATE_FORMAT(fecha, '%Y-%m')
        `);
        
        const [gastos] = await db.query(`
            SELECT 
                DATE_FORMAT(fecha, '%Y-%m') as mes,
                COALESCE(SUM(valor), 0) as total
            FROM gastos
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
            GROUP BY DATE_FORMAT(fecha, '%Y-%m')
        `);
        
        const mesesMap = new Map();
        const mesesNombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'];
        const hoy = new Date();
        
        for (let i = 5; i >= 0; i--) {
            const fecha = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
            const mesStr = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
            mesesMap.set(mesStr, { 
                mes: mesesNombres[fecha.getMonth()], 
                ingresos: 0, 
                gastos: 0 
            });
        }
        
        ingresos.forEach(i => {
            if (mesesMap.has(i.mes)) {
                mesesMap.get(i.mes).ingresos = parseFloat(i.total);
            }
        });
        
        gastos.forEach(g => {
            if (mesesMap.has(g.mes)) {
                mesesMap.get(g.mes).gastos = parseFloat(g.total);
            }
        });
        
        const resultado = Array.from(mesesMap.values());
        res.json(resultado);
    } catch (error) {
        console.error('Error en getComparativoIngresosGastos:', error);
        res.json([]);
    }
};

// Obtener rendimiento de vehículos
const getRendimientoVehiculos = async (req, res) => {
    try {
        const [vehiculos] = await db.query(`
            SELECT 
                v.placa,
                COALESCE(SUM(i.valor), 0) as ingresos,
                COALESCE(SUM(g.valor), 0) as gastos,
                COUNT(DISTINCT m.id) as mantenimientos,
                COALESCE(SUM(i.valor) - SUM(g.valor), 0) as ganancia_neta
            FROM vehiculos v
            LEFT JOIN ingresos i ON v.id = i.vehiculo_id AND i.fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            LEFT JOIN gastos g ON v.id = g.vehiculo_id AND g.fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            LEFT JOIN mantenimientos m ON v.id = m.vehiculo_id AND m.fecha_trabajo >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY v.id
            ORDER BY ganancia_neta DESC
            LIMIT 5
        `);
        res.json(vehiculos);
    } catch (error) {
        console.error('Error en getRendimientoVehiculos:', error);
        res.json([]);
    }
};

// Obtener actividad semanal
const getActividadSemanal = async (req, res) => {
    try {
        const [actividad] = await db.query(`
            SELECT 
                DAYOFWEEK(fecha) as dia_semana,
                DAYNAME(fecha) as nombre_dia,
                COUNT(*) as num_transacciones,
                SUM(valor) as total_ingresos
            FROM ingresos
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH)
            GROUP BY DAYOFWEEK(fecha)
            ORDER BY dia_semana
        `);
        
        const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        const resultado = dias.map((dia, idx) => {
            const data = actividad.find(a => a.dia_semana === idx + 1);
            return {
                dia: dia,
                transacciones: data ? data.num_transacciones : 0,
                ingresos: data ? parseFloat(data.total_ingresos) : 0
            };
        });
        
        res.json(resultado);
    } catch (error) {
        console.error('Error en getActividadSemanal:', error);
        res.json([]);
    }
};

// Obtener tendencias de costos
const getTendenciasCostos = async (req, res) => {
    try {
        const [tendencias] = await db.query(`
            SELECT 
                DATE_FORMAT(fecha, '%Y-%m') as mes,
                SUM(CASE WHEN categoria = 'Combustible' THEN valor ELSE 0 END) as combustible,
                SUM(CASE WHEN categoria = 'Mantenimiento' THEN valor ELSE 0 END) as mantenimiento,
                SUM(CASE WHEN categoria = 'Peajes' THEN valor ELSE 0 END) as peajes,
                SUM(CASE WHEN categoria = 'Viáticos' THEN valor ELSE 0 END) as viaticos
            FROM gastos
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY DATE_FORMAT(fecha, '%Y-%m')
            ORDER BY mes ASC
        `);
        
        const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const resultado = tendencias.map(t => {
            const [year, month] = t.mes.split('-');
            return {
                mes: meses[parseInt(month) - 1],
                combustible: parseFloat(t.combustible) || 0,
                mantenimiento: parseFloat(t.mantenimiento) || 0,
                peajes: parseFloat(t.peajes) || 0,
                viaticos: parseFloat(t.viaticos) || 0
            };
        });
        
        res.json(resultado);
    } catch (error) {
        console.error('Error en getTendenciasCostos:', error);
        res.json([]);
    }
};

// Obtener KPIs
const getKPIs = async (req, res) => {
    try {
        const [ingresosActual] = await db.query(`
            SELECT COALESCE(SUM(valor), 0) as total 
            FROM ingresos 
            WHERE MONTH(fecha) = MONTH(CURDATE()) AND YEAR(fecha) = YEAR(CURDATE())
        `);
        
        const [ingresosAnterior] = await db.query(`
            SELECT COALESCE(SUM(valor), 0) as total 
            FROM ingresos 
            WHERE MONTH(fecha) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) 
            AND YEAR(fecha) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
        `);
        
        const [gastosActual] = await db.query(`
            SELECT COALESCE(SUM(valor), 0) as total 
            FROM gastos 
            WHERE MONTH(fecha) = MONTH(CURDATE()) AND YEAR(fecha) = YEAR(CURDATE())
        `);
        
        const [gastosAnterior] = await db.query(`
            SELECT COALESCE(SUM(valor), 0) as total 
            FROM gastos 
            WHERE MONTH(fecha) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) 
            AND YEAR(fecha) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH))
        `);
        
        const eficienciaActual = ingresosActual[0].total > 0 ? (gastosActual[0].total / ingresosActual[0].total) * 100 : 0;
        const eficienciaAnterior = ingresosAnterior[0].total > 0 ? (gastosAnterior[0].total / ingresosAnterior[0].total) * 100 : 0;
        
        res.json({
            ingresos: {
                actual: ingresosActual[0].total,
                anterior: ingresosAnterior[0].total,
                tendencia: ingresosActual[0].total - ingresosAnterior[0].total
            },
            gastos: {
                actual: gastosActual[0].total,
                anterior: gastosAnterior[0].total,
                tendencia: gastosActual[0].total - gastosAnterior[0].total
            },
            eficiencia: {
                actual: Math.round(eficienciaActual),
                anterior: Math.round(eficienciaAnterior),
                tendencia: Math.round(eficienciaActual - eficienciaAnterior)
            }
        });
    } catch (error) {
        console.error('Error en getKPIs:', error);
        res.json({});
    }
};

// ========== NUEVAS FUNCIONES PARA COMBUSTIBLE ==========

// Obtener consumo de combustible por vehículo
const getConsumoCombustible = async (req, res) => {
    try {
        const [consumo] = await db.query(`
            SELECT 
                v.id,
                v.placa,
                v.marca,
                v.linea,
                COALESCE(SUM(c.galones), 0) as total_galones,
                COALESCE(SUM(c.valor_total), 0) as total_gastado,
                COUNT(c.id) as num_cargas,
                AVG(c.precio_galon) as precio_promedio
            FROM vehiculos v
            LEFT JOIN combustible c ON v.id = c.vehiculo_id
            WHERE c.fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH) OR c.fecha IS NULL
            GROUP BY v.id
            ORDER BY total_gastado DESC
            LIMIT 10
        `);
        res.json(consumo);
    } catch (error) {
        console.error('Error en getConsumoCombustible:', error);
        res.json([]);
    }
};

// Obtener tendencia de precio del combustible
const getTendenciaPrecios = async (req, res) => {
    try {
        const [precios] = await db.query(`
            SELECT 
                DATE_FORMAT(fecha, '%Y-%m') as mes,
                AVG(precio_galon) as precio_promedio,
                SUM(galones) as total_galones,
                SUM(valor_total) as total_gastado
            FROM combustible
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
            GROUP BY DATE_FORMAT(fecha, '%Y-%m')
            ORDER BY mes ASC
        `);
        
        const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const resultado = precios.map(p => {
            const [year, month] = p.mes.split('-');
            return {
                mes: meses[parseInt(month) - 1],
                precio: parseFloat(p.precio_promedio) || 0,
                galones: parseFloat(p.total_galones) || 0,
                gasto: parseFloat(p.total_gastado) || 0
            };
        });
        
        res.json(resultado);
    } catch (error) {
        console.error('Error en getTendenciaPrecios:', error);
        res.json([]);
    }
};

// Obtener rendimiento por vehículo (km/galón)
const getRendimientoCombustible = async (req, res) => {
    try {
        const [rendimiento] = await db.query(`
            SELECT 
                v.id,
                v.placa,
                v.marca,
                v.linea,
                v.kilometraje_actual,
                COALESCE(SUM(c.galones), 0) as total_galones,
                COALESCE(SUM(c.valor_total), 0) as total_gastado,
                CASE 
                    WHEN SUM(c.galones) > 0 AND v.kilometraje_actual > 0 
                    THEN ROUND(v.kilometraje_actual / SUM(c.galones), 1)
                    ELSE 0
                END as rendimiento_km_galon
            FROM vehiculos v
            LEFT JOIN combustible c ON v.id = c.vehiculo_id
            GROUP BY v.id
            HAVING rendimiento_km_galon > 0
            ORDER BY rendimiento_km_galon DESC
            LIMIT 10
        `);
        res.json(rendimiento);
    } catch (error) {
        console.error('Error en getRendimientoCombustible:', error);
        res.json([]);
    }
};

// Obtener resumen de combustible para el dashboard
const getResumenCombustible = async (req, res) => {
    try {
        const [gastoMes] = await db.query(`
            SELECT COALESCE(SUM(valor_total), 0) as total
            FROM combustible
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        `);
        
        const [galonesMes] = await db.query(`
            SELECT COALESCE(SUM(galones), 0) as total
            FROM combustible
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        `);
        
        const [precioPromedio] = await db.query(`
            SELECT COALESCE(AVG(precio_galon), 0) as promedio
            FROM combustible
            WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        `);
        
        const [mayorConsumo] = await db.query(`
            SELECT 
                v.placa,
                SUM(c.valor_total) as total
            FROM combustible c
            JOIN vehiculos v ON c.vehiculo_id = v.id
            WHERE c.fecha >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
            GROUP BY v.id
            ORDER BY total DESC
            LIMIT 1
        `);
        
        res.json({
            gasto_mes: gastoMes[0]?.total || 0,
            galones_mes: galonesMes[0]?.total || 0,
            precio_promedio: precioPromedio[0]?.promedio || 0,
            mayor_consumo: mayorConsumo[0] || null
        });
    } catch (error) {
        console.error('Error en getResumenCombustible:', error);
        res.json({});
    }
};

module.exports = {
    getEstadisticas,
    getIngresosPorMes,
    getGastosPorMes,
    getGastosPorCategoria,
    getVehiculosTop,
    getAlertasRecientes,
    getComparativoIngresosGastos,
    getRendimientoVehiculos,
    getActividadSemanal,
    getTendenciasCostos,
    getKPIs,
    getConsumoCombustible,
    getTendenciaPrecios,
    getRendimientoCombustible,
    getResumenCombustible
};