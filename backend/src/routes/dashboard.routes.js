const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboard.controller');
const autenticarToken = require('../middlewares/auth.middleware');
const { autorizarPerfil } = require('../middlewares/auth.middleware');

router.get('/resumo', autenticarToken, autorizarPerfil('master'), dashboardController.obterResumo);

module.exports = router;
