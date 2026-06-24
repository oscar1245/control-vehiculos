const express = require('express');
const router = express.Router();
const gastosController = require('../controllers/gastosController');
const upload = require('../middlewares/upload');

router.get('/', gastosController.getGastos);
router.get('/categorias', gastosController.getCategoriasGastos);
router.get('/:id', gastosController.getGastoById);
router.post('/', upload.single('comprobante'), gastosController.createGasto);
router.put('/:id', upload.single('comprobante'), gastosController.updateGasto);
router.delete('/:id', gastosController.deleteGasto);

module.exports = router;