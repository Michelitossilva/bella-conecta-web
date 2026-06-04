const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const autenticarToken = require('../middlewares/auth.middleware');

router.post('/login', authController.login);

router.get('/me', autenticarToken, (req, res) => {
  res.json({
    mensagem: 'Usuário autenticado.',
    usuario: req.usuario
  });
});

module.exports = router;
