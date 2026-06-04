const pool = require('../config/db');

async function listarServicos(req, res) {
  try {
    const resultado = await pool.query('SELECT * FROM servicos ORDER BY id ASC');

    res.json({
      mensagem: 'Serviços listados com sucesso!',
      quantidade: resultado.rows.length,
      servicos: resultado.rows
    });
  } catch (error) {
    console.error('Erro ao listar serviços:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao listar serviços',
      erro: error.message
    });
  }
}

async function buscarServicoPorId(req, res) {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'SELECT * FROM servicos WHERE id = $1',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Serviço não encontrado.'
      });
    }

    res.json({
      mensagem: 'Serviço encontrado com sucesso!',
      servico: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao buscar serviço:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao buscar serviço',
      erro: error.message
    });
  }
}

async function criarServico(req, res) {
  try {
    const { nome, valor, duracao } = req.body;

    if (!nome || valor === undefined || !duracao) {
      return res.status(400).json({
        mensagem: 'Nome, valor e duração são obrigatórios.'
      });
    }

    const resultado = await pool.query(
      `
      INSERT INTO servicos (nome, valor, duracao)
      VALUES ($1, $2, $3)
      RETURNING *
      `,
      [nome, valor, duracao]
    );

    res.status(201).json({
      mensagem: 'Serviço cadastrado com sucesso!',
      servico: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao cadastrar serviço:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao cadastrar serviço',
      erro: error.message
    });
  }
}

async function atualizarServico(req, res) {
  try {
    const { id } = req.params;
    const { nome, valor, duracao } = req.body;

    if (!nome || valor === undefined || !duracao) {
      return res.status(400).json({
        mensagem: 'Nome, valor e duração são obrigatórios.'
      });
    }

    const resultado = await pool.query(
      `
      UPDATE servicos
      SET nome = $1,
          valor = $2,
          duracao = $3
      WHERE id = $4
      RETURNING *
      `,
      [nome, valor, duracao, id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Serviço não encontrado.'
      });
    }

    res.json({
      mensagem: 'Serviço atualizado com sucesso!',
      servico: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar serviço:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao atualizar serviço',
      erro: error.message
    });
  }
}

async function excluirServico(req, res) {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'DELETE FROM servicos WHERE id = $1 RETURNING *',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Serviço não encontrado.'
      });
    }

    res.json({
      mensagem: 'Serviço excluído com sucesso!',
      servico: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao excluir serviço:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao excluir serviço',
      erro: error.message
    });
  }
}

module.exports = {
  listarServicos,
  buscarServicoPorId,
  criarServico,
  atualizarServico,
  excluirServico
};