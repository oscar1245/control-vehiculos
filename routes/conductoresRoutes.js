const express = require('express');
const router = express.Router();
const conductoresController = require('../controllers/conductoresController');
const upload = require('../middlewares/upload');

router.get('/', conductoresController.getConductores);
router.get('/:id', conductoresController.getConductorById);
router.post('/', conductoresController.createConductor);
router.put('/:id', conductoresController.updateConductor);
router.delete('/:id', conductoresController.deleteConductor);
router.post('/:id/cedula', upload.single('foto'), conductoresController.uploadCedula);
router.post('/:id/licencia', upload.single('foto'), conductoresController.uploadLicencia);
router.post('/asignar', conductoresController.asignarVehiculo);
router.get('/disponibles/vehiculos', conductoresController.getVehiculosDisponibles);

module.exports = router;