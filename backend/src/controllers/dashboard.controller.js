const pool = require('../config/db');

async function obterResumo(req, res) {
  try {
    const { periodo } = req.query;
    const periodosValidos = ['dia', 'semana', 'mes'];

    if (periodo && !periodosValidos.includes(periodo)) {
      return res.status(400).json({
        mensagem: 'Período inválido. Use dia, semana ou mes.'
      });
    }

    const resultado = periodo
      ? await buscarResumoPorPeriodo(periodo)
      : await buscarResumoGeral();

    const resumo = resultado.rows[0];

    res.json({
      mensagem: 'Resumo do dashboard carregado com sucesso!',
      periodo: periodo || 'geral',
      resumo: normalizarResumo(resumo)
    });
  } catch (error) {
    console.error('Erro ao carregar resumo do dashboard:', error.message);

    res.status(500).json({
      mensagem: 'Erro ao carregar resumo do dashboard',
      erro: error.message
    });
  }
}

function buscarResumoGeral() {
  return pool.query(`
      SELECT
        (SELECT COUNT(*) FROM clientes) AS total_clientes,
        (SELECT COUNT(*) FROM profissionais) AS total_profissionais,
        (SELECT COUNT(*) FROM profissionais WHERE status = true) AS total_profissionais_ativos,
        (SELECT COUNT(*) FROM servicos) AS total_servicos,
        (SELECT COUNT(*) FROM agendamentos) AS total_agendamentos,
        (SELECT COUNT(*) FROM agendamentos WHERE status = 'agendado') AS total_agendamentos_agendados,
        (SELECT COUNT(*) FROM agendamentos WHERE status = 'concluido') AS total_agendamentos_concluidos,
        (SELECT COUNT(*) FROM agendamentos WHERE status = 'cancelado') AS total_agendamentos_cancelados,
        (SELECT COUNT(*) FROM agendamentos WHERE status_pagamento = 'pendente') AS total_pagamentos_pendentes,
        (SELECT COUNT(*) FROM agendamentos WHERE status_pagamento = 'pago') AS total_pagamentos_pagos,
        (SELECT COALESCE(SUM(valor), 0) FROM agendamentos WHERE status_pagamento = 'pago') AS valor_total_recebido
  `);
}

function buscarResumoPorPeriodo(periodo) {
  const filtroPeriodo = obterFiltroPeriodo(periodo);

  return pool.query(`
      SELECT
        COUNT(DISTINCT cliente_id) AS total_clientes,
        COUNT(DISTINCT profissional_id) AS total_profissionais,
        COUNT(DISTINCT profissional_id) FILTER (WHERE profissional_ativo = true) AS total_profissionais_ativos,
        COUNT(DISTINCT servico_id) AS total_servicos,
        COUNT(*) AS total_agendamentos,
        COUNT(*) FILTER (WHERE status = 'agendado') AS total_agendamentos_agendados,
        COUNT(*) FILTER (WHERE status = 'concluido') AS total_agendamentos_concluidos,
        COUNT(*) FILTER (WHERE status = 'cancelado') AS total_agendamentos_cancelados,
        COUNT(*) FILTER (WHERE status_pagamento = 'pendente') AS total_pagamentos_pendentes,
        COUNT(*) FILTER (WHERE status_pagamento = 'pago') AS total_pagamentos_pagos,
        COALESCE(SUM(valor) FILTER (WHERE status_pagamento = 'pago'), 0) AS valor_total_recebido
      FROM (
        SELECT
          agendamentos.*,
          profissionais.status AS profissional_ativo
        FROM agendamentos
        INNER JOIN profissionais ON profissionais.id = agendamentos.profissional_id
        WHERE agendamentos.data >= ${filtroPeriodo.inicio}
          AND agendamentos.data < ${filtroPeriodo.fim}
      ) AS agendamentos_periodo
  `);
}

function obterFiltroPeriodo(periodo) {
  const filtros = {
    dia: {
      inicio: 'CURRENT_DATE',
      fim: "CURRENT_DATE + INTERVAL '1 day'"
    },
    semana: {
      inicio: "DATE_TRUNC('week', CURRENT_DATE)::date",
      fim: "DATE_TRUNC('week', CURRENT_DATE)::date + INTERVAL '1 week'"
    },
    mes: {
      inicio: "DATE_TRUNC('month', CURRENT_DATE)::date",
      fim: "DATE_TRUNC('month', CURRENT_DATE)::date + INTERVAL '1 month'"
    }
  };

  return filtros[periodo];
}

function normalizarResumo(resumo) {
  return {
    total_clientes: Number(resumo.total_clientes),
    total_profissionais: Number(resumo.total_profissionais),
    total_profissionais_ativos: Number(resumo.total_profissionais_ativos),
    total_servicos: Number(resumo.total_servicos),
    total_agendamentos: Number(resumo.total_agendamentos),
    total_agendamentos_agendados: Number(resumo.total_agendamentos_agendados),
    total_agendamentos_concluidos: Number(resumo.total_agendamentos_concluidos),
    total_agendamentos_cancelados: Number(resumo.total_agendamentos_cancelados),
    total_pagamentos_pendentes: Number(resumo.total_pagamentos_pendentes),
    total_pagamentos_pagos: Number(resumo.total_pagamentos_pagos),
    valor_total_recebido: Number(resumo.valor_total_recebido)
  };
}

module.exports = {
  obterResumo
};
