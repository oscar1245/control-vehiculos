const express = require('express');
const router = express.Router();
const combustibleController = require('../controllers/combustibleController');
const upload = require('../middlewares/upload');

router.get('/', combustibleController.getCargas);
router.get('/estadisticas', combustibleController.getEstadisticas);
router.get('/vehiculo/:vehiculo_id', combustibleController.getCargasByVehiculo);
router.post('/', upload.single('factura'), combustibleController.createCarga);
router.put('/:id', upload.single('factura'), combustibleController.updateCarga);
router.delete('/:id', combustibleController.deleteCarga);

module.exports = router;