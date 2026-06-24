const express = require('express');
const router = express.Router();
const ingresosController = require('../controllers/ingresosController');

router.get('/', ingresosController.getIngresos);
router.get('/resumen', ingresosController.getResumenIngresos);
router.get('/:id', ingresosController.getIngresoById);
router.post('/', ingresosController.createIngreso);
router.put('/:id', ingresosController.updateIngreso);
router.delete('/:id', ingresosController.deleteIngreso);

module.exports = router;