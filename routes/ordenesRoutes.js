const express = require('express');
const router = express.Router();
const ordenesController = require('../controllers/ordenesController');

router.get('/', ordenesController.getOrdenes);
router.get('/:id', ordenesController.getOrdenById);
router.post('/', ordenesController.createOrden);
router.delete('/:id', ordenesController.deleteOrden);

module.exports = router;