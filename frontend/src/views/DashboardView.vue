<template>
  <section class="page dashboard-page">
    <div class="dashboard-header">
      <div>
        <span class="dashboard-kicker">Visão geral</span>
        <h2>Dashboard</h2>
        <p class="page-subtitle">{{ subtituloPeriodo }}</p>
      </div>
      <div class="dashboard-stamp">
        <span>Período</span>
        <strong>{{ periodoAtivo.rotulo }}</strong>
      </div>
    </div>

    <div class="dashboard-periods" aria-label="Filtros de período do dashboard">
      <button
        v-for="periodo in periodos"
        :key="periodo.valor"
        type="button"
        :class="{ active: periodoSelecionado === periodo.valor }"
        @click="selecionarPeriodo(periodo.valor)"
      >
        {{ periodo.rotulo }}
      </button>
    </div>

    <div v-if="carregando" class="dashboard-state">
      <span class="state-loader"></span>
      <div>
        <strong>Carregando indicadores</strong>
        <p>Estamos buscando o resumo mais recente do Bella Conecta.</p>
      </div>
    </div>

    <div v-else-if="erro" class="dashboard-state dashboard-state-error">
      <span>!</span>
      <div>
        <strong>Não foi possível carregar o dashboard</strong>
        <p>{{ erro }}</p>
      </div>
    </div>

    <div v-else class="dashboard-content">
      <button type="button" class="dashboard-highlight dashboard-clickable" @click="abrirRota('/agendamentos')">
        <div>
          <span>Valor recebido</span>
          <strong>{{ valorRecebidoFormatado }}</strong>
        </div>
        <small>Pagamentos confirmados no período</small>
      </button>

      <div class="dashboard-grid">
        <button
          v-for="item in metricas"
          :key="item.chave"
          type="button"
          class="dashboard-card"
          :class="`dashboard-card-${item.tom}`"
          @click="abrirRota(item.rota)"
        >
          <div class="dashboard-card-top">
            <span class="dashboard-card-icon">{{ item.icone }}</span>
            <small>{{ item.rotulo }}</small>
          </div>
          <strong>{{ item.valor }}</strong>
          <p>{{ item.descricao }}</p>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import api from '../services/api';

const router = useRouter();
const resumo = ref({});
const carregando = ref(true);
const erro = ref('');
const periodoSelecionado = ref('dia');

const periodos = [
  {
    valor: 'dia',
    rotulo: 'Hoje',
    subtitulo: 'Indicadores dos agendamentos de hoje.'
  },
  {
    valor: 'semana',
    rotulo: 'Semana',
    subtitulo: 'Indicadores dos agendamentos da semana atual.'
  },
  {
    valor: 'mes',
    rotulo: 'Mês',
    subtitulo: 'Indicadores dos agendamentos do mês atual.'
  }
];

const periodoAtivo = computed(() => (
  periodos.find((periodo) => periodo.valor === periodoSelecionado.value) || periodos[0]
));
const subtituloPeriodo = computed(() => periodoAtivo.value.subtitulo);

const valorRecebidoFormatado = computed(() => formatarMoeda(resumo.value.valor_total_recebido ?? 0));

const metricas = computed(() => [
  {
    chave: 'total_clientes',
    rotulo: 'Clientes',
    valor: resumo.value.total_clientes ?? 0,
    descricao: 'Clientes com agendamentos no período.',
    icone: 'CL',
    tom: 'wine',
    rota: '/clientes'
  },
  {
    chave: 'total_profissionais',
    rotulo: 'Profissionais',
    valor: resumo.value.total_profissionais ?? 0,
    descricao: `${resumo.value.total_profissionais_ativos ?? 0} ativos com agenda no período.`,
    icone: 'PR',
    tom: 'gold',
    rota: '/profissionais'
  },
  {
    chave: 'total_servicos',
    rotulo: 'Serviços',
    valor: resumo.value.total_servicos ?? 0,
    descricao: 'Serviços movimentados no período.',
    icone: 'SV',
    tom: 'neutral',
    rota: '/servicos'
  },
  {
    chave: 'total_agendamentos',
    rotulo: 'Agendamentos',
    valor: resumo.value.total_agendamentos ?? 0,
    descricao: `${resumo.value.total_agendamentos_agendados ?? 0} agendados, ${resumo.value.total_agendamentos_concluidos ?? 0} concluídos.`,
    icone: 'AG',
    tom: 'wine',
    rota: '/agendamentos'
  },
  {
    chave: 'total_pagamentos_pendentes',
    rotulo: 'Pagamentos pendentes',
    valor: resumo.value.total_pagamentos_pendentes ?? 0,
    descricao: 'Registros aguardando confirmação.',
    icone: 'PE',
    tom: 'alert',
    rota: '/agendamentos'
  },
  {
    chave: 'total_pagamentos_pagos',
    rotulo: 'Pagamentos pagos',
    valor: resumo.value.total_pagamentos_pagos ?? 0,
    descricao: 'Pagamentos já confirmados.',
    icone: 'PG',
    tom: 'gold',
    rota: '/agendamentos'
  },
  {
    chave: 'valor_total_recebido',
    rotulo: 'Valor recebido',
    valor: valorRecebidoFormatado.value,
    descricao: 'Total financeiro recebido.',
    icone: 'R$',
    tom: 'revenue',
    rota: '/agendamentos'
  }
]);

function formatarMoeda(valor) {
  const numero = Number(valor) || 0;

  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

async function carregarResumo() {
  try {
    carregando.value = true;
    erro.value = '';
    const resposta = await api.get('/api/dashboard/resumo', {
      params: {
        periodo: periodoSelecionado.value
      }
    });
    resumo.value = resposta.data.resumo;
  } catch (error) {
    if (error.response?.status === 403) {
      router.push('/agendamentos');
      return;
    }

    erro.value = error.response?.data?.mensagem || 'Erro ao carregar dashboard.';
  } finally {
    carregando.value = false;
  }
}

function selecionarPeriodo(periodo) {
  if (periodoSelecionado.value === periodo) {
    return;
  }

  periodoSelecionado.value = periodo;
  carregarResumo();
}

function abrirRota(rota) {
  router.push(rota);
}

onMounted(carregarResumo);
</script>
