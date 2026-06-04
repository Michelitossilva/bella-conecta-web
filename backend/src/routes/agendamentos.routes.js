const express = require('express');
const router = express.Router();

const agendamentosController = require('../controllers/agendamentos.controller');
const autenticarToken = require('../middlewares/auth.middleware');

router.use(autenticarToken);

router.get('/', agendamentosController.listarAgendamentos);
router.get('/:id', agendamentosController.buscarAgendamentoPorId);
router.post('/', agendamentosController.criarAgendamento);
router.put('/:id', agendamentosController.atualizarAgendamento);
router.patch('/:id/pagamento', agendamentosController.registrarPagamento);
router.patch('/:id/cancelar', agendamentosController.cancelarAgendamento);

module.exports = router;
