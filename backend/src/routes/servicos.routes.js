const express = require('express');
const router = express.Router();

const servicosController = require('../controllers/servicos.controller');
const autenticarToken = require('../middlewares/auth.middleware');

router.use(autenticarToken);

router.get('/', servicosController.listarServicos);
router.get('/:id', servicosController.buscarServicoPorId);
router.post('/', servicosController.criarServico);
router.put('/:id', servicosController.atualizarServico);
router.delete('/:id', servicosController.excluirServico);

module.exports = router;
