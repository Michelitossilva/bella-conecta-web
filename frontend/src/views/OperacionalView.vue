<template>
  <section class="page operational-page">
    <div class="operational-header">
      <div>
        <span class="dashboard-kicker">Operacional</span>
        <h2>Recepção</h2>
        <p class="page-subtitle">Agenda do dia, pagamentos e atalhos para a rotina do atendimento.</p>
      </div>
      <div class="dashboard-stamp">
        <span>Hoje</span>
        <strong>{{ dataHojeFormatada }}</strong>
      </div>
    </div>

    <div v-if="carregando" class="dashboard-state">
      <span class="state-loader"></span>
      <div>
        <strong>Carregando operação</strong>
        <p>Estamos buscando os agendamentos do dia.</p>
      </div>
    </div>

    <div v-else-if="erro" class="dashboard-state dashboard-state-error">
      <span>!</span>
      <div>
        <strong>Não foi possível carregar a tela operacional</strong>
        <p>{{ erro }}</p>
      </div>
    </div>

    <div v-else class="operational-content">
      <div class="operational-grid">
        <button
          v-for="indicador in indicadores"
          :key="indicador.chave"
          type="button"
          class="operational-card"
          :class="`operational-card-${indicador.tom}`"
          @click="abrirRota(indicador.rota)"
        >
          <span>{{ indicador.rotulo }}</span>
          <strong>{{ indicador.valor }}</strong>
          <small>{{ indicador.descricao }}</small>
        </button>
      </div>

      <div class="shortcut-grid">
        <button
          v-for="atalho in atalhos"
          :key="atalho.rota"
          type="button"
          class="shortcut-card"
          @click="abrirRota(atalho.rota)"
        >
          <span>{{ atalho.sigla }}</span>
          <strong>{{ atalho.rotulo }}</strong>
          <small>{{ atalho.descricao }}</small>
        </button>
      </div>

      <section class="today-panel">
        <div class="today-panel-header">
          <div>
            <span class="form-kicker">Agendamentos do dia</span>
            <h3>{{ agendamentosHoje.length }} atendimentos</h3>
          </div>
          <button type="button" class="action-button action-button-edit" @click="abrirRota('/agendamentos')">
            Ver agenda
          </button>
        </div>

        <p v-if="agendamentosHoje.length === 0" class="list-state">
          Nenhum agendamento para hoje.
        </p>

        <div v-else class="today-list">
          <article
            v-for="agendamento in agendamentosHoje"
            :key="agendamento.id"
            class="today-appointment"
          >
            <div>
              <strong>{{ agendamento.horario }} - {{ agendamento.cliente_nome }}</strong>
              <p>{{ agendamento.servico_nome }} com {{ agendamento.profissional_nome }}</p>
            </div>
            <div class="today-statuses">
              <span class="status-badge" :class="classeStatusAgendamento(agendamento.status)">
                {{ formatarStatus(agendamento.status) }}
              </span>
              <span class="status-badge" :class="classeStatusPagamento(agendamento.status_pagamento)">
                {{ formatarStatus(agendamento.status_pagamento) }}
              </span>
            </div>
          </article>
        </div>
      </section>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import api from '../services/api';

const router = useRouter();
const agendamentos = ref([]);
const carregando = ref(true);
const erro = ref('');

const atalhos = [
  {
    sigla: 'CL',
    rotulo: 'Clientes',
    descricao: 'Cadastro e consulta de clientes.',
    rota: '/clientes'
  },
  {
    sigla: 'AG',
    rotulo: 'Agendamentos',
    descricao: 'Agenda, cancelamentos e pagamentos.',
    rota: '/agendamentos'
  },
  {
    sigla: 'PR',
    rotulo: 'Profissionais',
    descricao: 'Equipe e disponibilidade.',
    rota: '/profissionais'
  },
  {
    sigla: 'SV',
    rotulo: 'Serviços',
    descricao: 'Procedimentos e valores.',
    rota: '/servicos'
  }
];

const dataHoje = computed(() => {
  const data = new Date();
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
});

const dataHojeFormatada = computed(() => new Date().toLocaleDateString('pt-BR', {
  day: '2-digit',
  month: '2-digit'
}));

const agendamentosHoje = computed(() => (
  agendamentos.value.filter((agendamento) => normalizarData(agendamento.data) === dataHoje.value)
));

const indicadores = computed(() => [
  {
    chave: 'agendamentos_hoje',
    rotulo: 'Agendamentos do dia',
    valor: agendamentosHoje.value.length,
    descricao: 'Atendimentos previstos para hoje.',
    tom: 'wine',
    rota: '/agendamentos'
  },
  {
    chave: 'pagamentos_pendentes',
    rotulo: 'Pagamentos pendentes',
    valor: contarPorPagamento('pendente'),
    descricao: 'Aguardando registro de pagamento.',
    tom: 'gold',
    rota: '/agendamentos'
  },
  {
    chave: 'concluidos',
    rotulo: 'Concluídos',
    valor: contarPorStatus('concluido'),
    descricao: 'Atendimentos finalizados hoje.',
    tom: 'success',
    rota: '/agendamentos'
  },
  {
    chave: 'cancelados',
    rotulo: 'Cancelados',
    valor: contarPorStatus('cancelado'),
    descricao: 'Agendamentos cancelados hoje.',
    tom: 'danger',
    rota: '/agendamentos'
  }
]);

function contarPorStatus(status) {
  return agendamentosHoje.value.filter((agendamento) => agendamento.status === status).length;
}

function contarPorPagamento(statusPagamento) {
  return agendamentosHoje.value.filter((agendamento) => agendamento.status_pagamento === statusPagamento).length;
}

function normalizarData(data) {
  return String(data || '').split('T')[0];
}

function formatarStatus(status) {
  const statusFormatados = {
    agendado: 'Agendado',
    concluido: 'Concluído',
    cancelado: 'Cancelado',
    pendente: 'Pendente',
    pago: 'Pago'
  };

  return statusFormatados[status] || status || '-';
}

function classeStatusAgendamento(status) {
  return {
    agendado: 'status-scheduled',
    concluido: 'status-completed',
    cancelado: 'status-canceled'
  }[status] || 'status-neutral';
}

function classeStatusPagamento(status) {
  return {
    pendente: 'status-pending',
    pago: 'status-paid'
  }[status] || 'status-neutral';
}

function abrirRota(rota) {
  router.push(rota);
}

async function carregarAgendamentos() {
  try {
    erro.value = '';
    const resposta = await api.get('/api/agendamentos');
    agendamentos.value = resposta.data.agendamentos || [];
  } catch (error) {
    erro.value = error.response?.data?.mensagem || 'Erro ao carregar agendamentos.';
  } finally {
    carregando.value = false;
  }
}

onMounted(carregarAgendamentos);
</script>
