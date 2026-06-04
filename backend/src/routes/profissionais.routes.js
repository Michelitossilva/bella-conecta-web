const express = require('express');
const router = express.Router();

const profissionaisController = require('../controllers/profissionais.controller');
const autenticarToken = require('../middlewares/auth.middleware');

router.use(autenticarToken);

router.get('/', profissionaisController.listarProfissionais);
router.get('/:id', profissionaisController.buscarProfissionalPorId);
router.post('/', profissionaisController.criarProfissional);
router.put('/:id', profissionaisController.atualizarProfissional);
router.delete('/:id', profissionaisController.excluirProfissional);

module.exports = router;
