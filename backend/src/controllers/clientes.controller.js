const pool = require('../config/db');

async function listarClientes(req, res) {
  try {
    const resultado = await pool.query('SELECT * FROM clientes ORDER BY id ASC');

    res.json({
      mensagem: 'Clientes listados com sucesso!',
      quantidade: resultado.rows.length,
      clientes: resultado.rows
    });
  } catch (error) {
    console.error('Erro ao listar clientes:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao listar clientes',
      erro: error.message
    });
  }
}

async function buscarClientePorId(req, res) {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'SELECT * FROM clientes WHERE id = $1',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Cliente não encontrado.'
      });
    }

    res.json({
      mensagem: 'Cliente encontrado com sucesso!',
      cliente: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao buscar cliente:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao buscar cliente',
      erro: error.message
    });
  }
}

async function criarCliente(req, res) {
  try {
    const { nome, telefone, email, observacoes } = req.body;

    if (!nome || !telefone) {
      return res.status(400).json({
        mensagem: 'Nome e telefone são obrigatórios.'
      });
    }

    const resultado = await pool.query(
      `
      INSERT INTO clientes (nome, telefone, email, observacoes)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [nome, telefone, email, observacoes]
    );

    res.status(201).json({
      mensagem: 'Cliente cadastrado com sucesso!',
      cliente: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao cadastrar cliente:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao cadastrar cliente',
      erro: error.message
    });
  }
}

async function atualizarCliente(req, res) {
  try {
    const { id } = req.params;
    const { nome, telefone, email, observacoes } = req.body;

    if (!nome || !telefone) {
      return res.status(400).json({
        mensagem: 'Nome e telefone são obrigatórios.'
      });
    }

    const resultado = await pool.query(
      `
      UPDATE clientes
      SET nome = $1,
          telefone = $2,
          email = $3,
          observacoes = $4
      WHERE id = $5
      RETURNING *
      `,
      [nome, telefone, email, observacoes, id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Cliente não encontrado.'
      });
    }

    res.json({
      mensagem: 'Cliente atualizado com sucesso!',
      cliente: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar cliente:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao atualizar cliente',
      erro: error.message
    });
  }
}

async function excluirCliente(req, res) {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'DELETE FROM clientes WHERE id = $1 RETURNING *',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Cliente não encontrado.'
      });
    }

    res.json({
      mensagem: 'Cliente excluído com sucesso!',
      cliente: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao excluir cliente:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao excluir cliente',
      erro: error.message
    });
  }
}

module.exports = {
  listarClientes,
  buscarClientePorId,
  criarCliente,
  atualizarCliente,
  excluirCliente
};