const express = require('express');
const router = express.Router();

const clientesController = require('../controllers/clientes.controller');
const autenticarToken = require('../middlewares/auth.middleware');

router.use(autenticarToken);

router.get('/', clientesController.listarClientes);
router.get('/:id', clientesController.buscarClientePorId);
router.post('/', clientesController.criarCliente);
router.put('/:id', clientesController.atualizarCliente);
router.delete('/:id', clientesController.excluirCliente);

module.exports = router;
