const pool = require('../config/db');

async function listarAgendamentos(req, res) {
  try {
    const resultado = await pool.query(`
      SELECT 
        ag.id,
        ag.cliente_id,
        c.nome AS cliente_nome,
        ag.profissional_id,
        p.nome AS profissional_nome,
        p.especialidade AS profissional_especialidade,
        ag.servico_id,
        s.nome AS servico_nome,
        s.valor AS servico_valor,
        s.duracao AS servico_duracao,
        ag.data,
        ag.horario,
        ag.status,
        ag.valor,
        ag.forma_pagamento,
        ag.status_pagamento,
        ag.created_at
      FROM agendamentos ag
      INNER JOIN clientes c ON c.id = ag.cliente_id
      INNER JOIN profissionais p ON p.id = ag.profissional_id
      INNER JOIN servicos s ON s.id = ag.servico_id
      ORDER BY ag.data ASC, ag.horario ASC
    `);

    res.json({
      mensagem: 'Agendamentos listados com sucesso!',
      quantidade: resultado.rows.length,
      agendamentos: resultado.rows
    });
  } catch (error) {
    console.error('Erro ao listar agendamentos:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao listar agendamentos',
      erro: error.message
    });
  }
}

async function buscarAgendamentoPorId(req, res) {
  try {
    const { id } = req.params;

    const resultado = await pool.query(
      `
      SELECT 
        ag.id,
        ag.cliente_id,
        c.nome AS cliente_nome,
        ag.profissional_id,
        p.nome AS profissional_nome,
        p.especialidade AS profissional_especialidade,
        ag.servico_id,
        s.nome AS servico_nome,
        s.valor AS servico_valor,
        s.duracao AS servico_duracao,
        ag.data,
        ag.horario,
        ag.status,
        ag.valor,
        ag.forma_pagamento,
        ag.status_pagamento,
        ag.created_at
      FROM agendamentos ag
      INNER JOIN clientes c ON c.id = ag.cliente_id
      INNER JOIN profissionais p ON p.id = ag.profissional_id
      INNER JOIN servicos s ON s.id = ag.servico_id
      WHERE ag.id = $1
      `,
      [id]
    );

    if (resultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Agendamento não encontrado.'
      });
    }

    res.json({
      mensagem: 'Agendamento encontrado com sucesso!',
      agendamento: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao buscar agendamento:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao buscar agendamento',
      erro: error.message
    });
  }
}

async function criarAgendamento(req, res) {
  try {
    const {
      cliente_id,
      profissional_id,
      servico_id,
      data,
      horario
    } = req.body;

    if (!cliente_id || !profissional_id || !servico_id || !data || !horario) {
      return res.status(400).json({
        mensagem: 'Cliente, profissional, serviço, data e horário são obrigatórios.'
      });
    }

    const servicoResultado = await pool.query(
      'SELECT valor FROM servicos WHERE id = $1',
      [servico_id]
    );

    if (servicoResultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Serviço não encontrado.'
      });
    }

    const valorServico = servicoResultado.rows[0].valor;

    const conflitoResultado = await pool.query(
      `
      SELECT id
      FROM agendamentos
      WHERE profissional_id = $1
        AND data = $2
        AND horario = $3
      `,
      [profissional_id, data, horario]
    );

    if (conflitoResultado.rows.length > 0) {
      return res.status(409).json({
        mensagem: 'Já existe um agendamento para este profissional nesta data e horário.'
      });
    }

    const resultado = await pool.query(
      `
      INSERT INTO agendamentos (
        cliente_id,
        profissional_id,
        servico_id,
        data,
        horario,
        status,
        valor,
        status_pagamento
      )
      VALUES ($1, $2, $3, $4, $5, 'agendado', $6, 'pendente')
      RETURNING *
      `,
      [
        cliente_id,
        profissional_id,
        servico_id,
        data,
        horario,
        valorServico
      ]
    );

    res.status(201).json({
      mensagem: 'Agendamento cadastrado com sucesso!',
      agendamento: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao cadastrar agendamento:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao cadastrar agendamento',
      erro: error.message
    });
  }
}

async function atualizarAgendamento(req, res) {
  try {
    const { id } = req.params;

    const {
      cliente_id,
      profissional_id,
      servico_id,
      data,
      horario,
      status
    } = req.body;

    const statusPermitidos = [
      'agendado',
      'concluido',
      'cancelado'
    ];

    if (!cliente_id || !profissional_id || !servico_id || !data || !horario) {
      return res.status(400).json({
        mensagem: 'Cliente, profissional, serviço, data e horário são obrigatórios.'
      });
    }

    if (status && !statusPermitidos.includes(status)) {
      return res.status(400).json({
        mensagem: 'Status inválido.',
        status_permitidos: statusPermitidos
      });
    }

    const agendamentoResultado = await pool.query(
      'SELECT id, status FROM agendamentos WHERE id = $1',
      [id]
    );

    if (agendamentoResultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Agendamento não encontrado.'
      });
    }

    const agendamento = agendamentoResultado.rows[0];

    if (agendamento.status === 'concluido') {
      return res.status(400).json({
        mensagem: 'Não é possível atualizar um agendamento já concluído.'
      });
    }

    const servicoResultado = await pool.query(
      'SELECT valor FROM servicos WHERE id = $1',
      [servico_id]
    );

    if (servicoResultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Serviço não encontrado.'
      });
    }

    const valorServico = servicoResultado.rows[0].valor;

    const conflitoResultado = await pool.query(
      `
      SELECT id
      FROM agendamentos
      WHERE profissional_id = $1
        AND data = $2
        AND horario = $3
        AND id <> $4
      `,
      [profissional_id, data, horario, id]
    );

    if (conflitoResultado.rows.length > 0) {
      return res.status(409).json({
        mensagem: 'Já existe outro agendamento para este profissional nesta data e horário.'
      });
    }

    const resultado = await pool.query(
      `
      UPDATE agendamentos
      SET cliente_id = $1,
          profissional_id = $2,
          servico_id = $3,
          data = $4,
          horario = $5,
          status = $6,
          valor = $7
      WHERE id = $8
      RETURNING *
      `,
      [
        cliente_id,
        profissional_id,
        servico_id,
        data,
        horario,
        status || 'agendado',
        valorServico,
        id
      ]
    );

    res.json({
      mensagem: 'Agendamento atualizado com sucesso!',
      agendamento: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao atualizar agendamento:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao atualizar agendamento',
      erro: error.message
    });
  }
}

async function registrarPagamento(req, res) {
  try {
    const { id } = req.params;
    const { forma_pagamento } = req.body;

    const formasPermitidas = [
      'pix',
      'dinheiro',
      'cartao_credito',
      'cartao_debito'
    ];

    if (!forma_pagamento) {
      return res.status(400).json({
        mensagem: 'Forma de pagamento é obrigatória.'
      });
    }

    if (!formasPermitidas.includes(forma_pagamento)) {
      return res.status(400).json({
        mensagem: 'Forma de pagamento inválida.',
        formas_permitidas: formasPermitidas
      });
    }

    const agendamentoResultado = await pool.query(
      'SELECT id, status, status_pagamento FROM agendamentos WHERE id = $1',
      [id]
    );

    if (agendamentoResultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Agendamento não encontrado.'
      });
    }

    const agendamento = agendamentoResultado.rows[0];

    if (agendamento.status === 'cancelado') {
      return res.status(400).json({
        mensagem: 'Não é possível registrar pagamento em um agendamento cancelado.'
      });
    }

    if (agendamento.status_pagamento === 'pago') {
      return res.status(400).json({
        mensagem: 'Este agendamento já possui pagamento registrado.'
      });
    }

    const resultado = await pool.query(
      `
      UPDATE agendamentos
      SET status = 'concluido',
          forma_pagamento = $1,
          status_pagamento = 'pago'
      WHERE id = $2
      RETURNING *
      `,
      [forma_pagamento, id]
    );

    res.json({
      mensagem: 'Pagamento registrado com sucesso!',
      agendamento: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao registrar pagamento:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao registrar pagamento',
      erro: error.message
    });
  }
}

async function cancelarAgendamento(req, res) {
  try {
    const { id } = req.params;

    const agendamentoResultado = await pool.query(
      'SELECT id, status FROM agendamentos WHERE id = $1',
      [id]
    );

    if (agendamentoResultado.rows.length === 0) {
      return res.status(404).json({
        mensagem: 'Agendamento não encontrado.'
      });
    }

    const agendamento = agendamentoResultado.rows[0];

    if (agendamento.status === 'concluido') {
      return res.status(400).json({
        mensagem: 'Não é possível cancelar um agendamento já concluído.'
      });
    }

    if (agendamento.status === 'cancelado') {
      return res.status(400).json({
        mensagem: 'Este agendamento já está cancelado.'
      });
    }

    const resultado = await pool.query(
      `
      UPDATE agendamentos
      SET status = 'cancelado'
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    res.json({
      mensagem: 'Agendamento cancelado com sucesso!',
      agendamento: resultado.rows[0]
    });
  } catch (error) {
    console.error('Erro ao cancelar agendamento:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao cancelar agendamento',
      erro: error.message
    });
  }
}

module.exports = {
  listarAgendamentos,
  buscarAgendamentoPorId,
  criarAgendamento,
  atualizarAgendamento,
  registrarPagamento,
  cancelarAgendamento
};
