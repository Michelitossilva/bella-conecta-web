const pool = require('../config/db');

async function listarProfissionais(req, res) {
  try {
    const resultado = await pool.query(
      'SELECT * FROM profissionais ORDER BY id ASC'
    );

    res.json({
      mensagem: 'Profissionais listados com sucesso!',
      quantidade: resultado.rows.length,
      profissionais: resultado.rows
    });
  } catch (error) {
    console.error('Erro ao listar profissionais:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao listar profissionais',
      erro: error.message
    });
  }
}

async function buscarProfissionalPorId(req, res) {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'SELECT * FROM profissionais WHERE id = $1',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Profissional não encontrado.'
      });
    }

    res.json({
      mensagem: 'Profissional encontrado com sucesso!',
      profissional: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao buscar profissional:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao buscar profissional',
      erro: error.message
    });
  }
}

async function criarProfissional(req, res) {
  try {
    const { nome, especialidade, telefone, status } = req.body;

    if (!nome || !especialidade) {
      return res.status(400).json({
        mensagem: 'Nome e especialidade são obrigatórios.'
      });
    }

    if (status !== undefined && typeof status !== 'boolean') {
      return res.status(400).json({
        mensagem: 'Status deve ser booleano.'
      });
    }

    const resultado = await pool.query(
      `
      INSERT INTO profissionais (nome, especialidade, telefone, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *
      `,
      [nome, especialidade, telefone, status === undefined ? true : status]
    );

    res.status(201).json({
      mensagem: 'Profissional cadastrado com sucesso!',
      profissional: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao cadastrar profissional:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao cadastrar profissional',
      erro: error.message
    });
  }
}

async function atualizarProfissional(req, res) {
  try {
    const { id } = req.params;
    const { nome, especialidade, telefone, status } = req.body;

    if (!nome || !especialidade) {
      return res.status(400).json({
        mensagem: 'Nome e especialidade são obrigatórios.'
      });
    }

    if (status !== undefined && typeof status !== 'boolean') {
      return res.status(400).json({
        mensagem: 'Status deve ser booleano.'
      });
    }

    const resultado = await pool.query(
      `
      UPDATE profissionais
      SET nome = $1,
          especialidade = $2,
          telefone = $3,
          status = COALESCE($4, status)
      WHERE id = $5
      RETURNING *
      `,
      [nome, especialidade, telefone, status === undefined ? null : status, id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Profissional não encontrado.'
      });
    }

    res.status(200).json({
      mensagem: 'Profissional atualizado com sucesso!',
      profissional: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar profissional:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao atualizar profissional',
      erro: error.message
    });
  }
}

async function excluirProfissional(req, res) {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      'DELETE FROM profissionais WHERE id = $1 RETURNING *',
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Profissional não encontrado.'
      });
    }

    res.status(200).json({
      mensagem: 'Profissional excluído com sucesso!',
      profissional: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao excluir profissional:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao excluir profissional',
      erro: error.message
    });
  }
}

module.exports = {
  listarProfissionais,
  buscarProfissionalPorId,
  criarProfissional,
  atualizarProfissional,
  excluirProfissional
};
