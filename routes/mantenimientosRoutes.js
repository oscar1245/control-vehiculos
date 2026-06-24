const express = require('express');
const router = express.Router();
const mantenimientosController = require('../controllers/mantenimientosController');
const upload = require('../middlewares/upload');

router.get('/', mantenimientosController.getMantenimientos);
router.get('/alertas', mantenimientosController.getAlertasMantenimiento);
router.get('/estadisticas', mantenimientosController.getEstadisticasMantenimiento);
router.get('/vehiculo/:vehiculo_id', mantenimientosController.getMantenimientosByVehiculo);
router.get('/:id', mantenimientosController.getMantenimientoById);
router.post('/', upload.single('comprobante'), mantenimientosController.createMantenimiento);
router.put('/:id', upload.single('comprobante'), mantenimientosController.updateMantenimiento);
router.delete('/:id', mantenimientosController.deleteMantenimiento);

module.exports = router;