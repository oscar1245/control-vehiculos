const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middlewares/auth');

// Rutas públicas (no requieren autenticación)
router.post('/register', authController.register);
router.post('/login', authController.login);

// Rutas protegidas (requieren token)
router.get('/perfil', auth.verificarToken, authController.getPerfil);
router.put('/cambiar-password', auth.verificarToken, authController.cambiarPassword);

// Rutas de administración (solo admin)
router.get('/usuarios', auth.verificarToken, auth.verificarAdmin, authController.getUsuarios);
router.put('/usuarios/:id', auth.verificarToken, auth.verificarAdmin, authController.updateUsuario);
router.delete('/usuarios/:id', auth.verificarToken, auth.verificarAdmin, authController.deleteUsuario);

module.exports = router;