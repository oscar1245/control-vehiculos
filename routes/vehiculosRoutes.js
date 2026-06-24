const express = require('express');
const router = express.Router();
const vehiculosController = require('../controllers/vehiculosController');
const upload = require('../middlewares/upload');

router.get('/', vehiculosController.getVehiculos);
router.get('/:id', vehiculosController.getVehiculoById);
router.post('/', vehiculosController.createVehiculo);
router.put('/:id', vehiculosController.updateVehiculo);
router.delete('/:id', vehiculosController.deleteVehiculo);
router.post('/:id/foto', upload.single('foto'), vehiculosController.uploadFoto);

module.exports = router;