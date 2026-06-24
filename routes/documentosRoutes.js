const express = require('express');
const router = express.Router();
const documentosController = require('../controllers/documentosController');
const upload = require('../middlewares/upload');

// Rutas GET
router.get('/', documentosController.getDocumentos);
router.get('/tipos', documentosController.getTiposDocumentos);
router.get('/por-vencer', documentosController.getDocumentosPorVencer);
router.get('/vencidos', documentosController.getDocumentosVencidos);
router.get('/estadisticas', documentosController.getEstadisticasDocumentos);
router.get('/vehiculo/:vehiculo_id', documentosController.getDocumentosByVehiculo);
router.get('/:id', documentosController.getDocumentoById);

// Rutas POST, PUT, DELETE con subida de archivos
router.post('/', upload.single('archivo'), documentosController.createDocumento);
router.put('/:id', upload.single('archivo'), documentosController.updateDocumento);
router.delete('/:id', documentosController.deleteDocumento);

module.exports = router;