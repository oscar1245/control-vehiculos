const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/estadisticas', dashboardController.getEstadisticas);
router.get('/ingresos-por-mes', dashboardController.getIngresosPorMes);
router.get('/gastos-por-mes', dashboardController.getGastosPorMes);
router.get('/gastos-por-categoria', dashboardController.getGastosPorCategoria);
router.get('/vehiculos-top', dashboardController.getVehiculosTop);
router.get('/alertas', dashboardController.getAlertasRecientes);
router.get('/comparativo', dashboardController.getComparativoIngresosGastos);
router.get('/rendimiento-vehiculos', dashboardController.getRendimientoVehiculos);
router.get('/actividad-semanal', dashboardController.getActividadSemanal);
router.get('/tendencias-costos', dashboardController.getTendenciasCostos);
router.get('/kpis', dashboardController.getKPIs);
router.get('/consumo-combustible', dashboardController.getConsumoCombustible);
router.get('/tendencia-precios', dashboardController.getTendenciaPrecios);
router.get('/rendimiento-combustible', dashboardController.getRendimientoCombustible);
router.get('/resumen-combustible', dashboardController.getResumenCombustible);

module.exports = router;