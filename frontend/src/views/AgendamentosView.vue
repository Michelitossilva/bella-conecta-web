<template>
  <section class="page">
    <h2>Agendamentos</h2>
    <p class="page-subtitle">Controle atendimentos, status e pagamentos em um só lugar.</p>

    <div class="form-card" :class="{ 'form-card-editing': agendamentoEditandoId }">
      <div class="form-card-header">
        <div>
          <span class="form-kicker">Agenda</span>
          <h3>{{ agendamentoEditandoId ? 'Editar agendamento' : 'Novo agendamento' }}</h3>
        </div>
        <span v-if="agendamentoEditandoId" class="edit-mode-badge">Modo edição</span>
      </div>

      <form class="form form-grid form-grid-wide" @submit.prevent="salvarAgendamento">
        <label>
          Cliente
          <select v-model="formulario.cliente_id">
            <option value="">Selecione um cliente</option>
            <option v-for="cliente in clientes" :key="cliente.id" :value="cliente.id">
              {{ cliente.nome }}
            </option>
          </select>
        </label>

        <label>
          Profissional
          <select v-model="formulario.profissional_id">
            <option value="">Selecione um profissional</option>
            <option
              v-for="profissional in profissionais"
              :key="profissional.id"
              :value="profissional.id"
            >
              {{ profissional.nome }}
            </option>
          </select>
        </label>

        <label>
          Serviço
          <select v-model="formulario.servico_id">
            <option value="">Selecione um serviço</option>
            <option v-for="servico in servicos" :key="servico.id" :value="servico.id">
              {{ servico.nome }}
            </option>
          </select>
        </label>

        <label>
          Data
          <input v-model="formulario.data" type="date" />
        </label>

        <label>
          Horário
          <input v-model="formulario.horario" type="time" />
        </label>

        <label>
          Status
          <select v-model="formulario.status">
            <option value="agendado">Agendado</option>
            <option value="concluido">Concluído</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </label>

        <div class="form-actions">
          <button type="submit" class="button-primary" :disabled="salvando">
            {{ textoBotaoFormulario }}
          </button>

          <button
            v-if="agendamentoEditandoId"
            type="button"
            class="button-secondary"
            @click="cancelarEdicao"
          >
            Cancelar edição
          </button>
        </div>
      </form>
    </div>

    <p v-if="mensagemSucesso" class="message message-success">{{ mensagemSucesso }}</p>
    <p v-if="erroFormulario" class="message message-error">{{ erroFormulario }}</p>

    <p v-if="carregando" class="list-state">Carregando agendamentos...</p>
    <p v-else-if="erro" class="list-state list-state-error">{{ erro }}</p>
    <p v-else-if="agendamentos.length === 0" class="list-state">Nenhum agendamento cadastrado.</p>

    <table v-else class="data-table appointments-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Cliente</th>
          <th>Profissional</th>
          <th>Serviço</th>
          <th>Data</th>
          <th>Horário</th>
          <th>Status</th>
          <th>Valor</th>
          <th>Forma de pagamento</th>
          <th>Status pagamento</th>
          <th class="actions-column">Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="agendamento in agendamentos" :key="agendamento.id">
          <td>{{ agendamento.id }}</td>
          <td>{{ agendamento.cliente_nome }}</td>
          <td>{{ agendamento.profissional_nome }}</td>
          <td>{{ agendamento.servico_nome }}</td>
          <td>{{ formatarData(agendamento.data) }}</td>
          <td>{{ agendamento.horario }}</td>
          <td>
            <span class="status-badge" :class="classeStatusAgendamento(agendamento.status)">
              {{ formatarStatus(agendamento.status) }}
            </span>
          </td>
          <td>{{ formatarMoeda(agendamento.valor) }}</td>
          <td>
            <span
              v-if="agendamento.status_pagamento === 'pago'"
              class="payment-method-pill"
            >
              {{ formatarFormaPagamento(agendamento.forma_pagamento) }}
            </span>
            <span
              v-else-if="agendamento.status === 'cancelado'"
              class="payment-unavailable"
            >
              Indisponível
            </span>
            <span v-else class="payment-waiting">
              Aguardando pagamento
            </span>
          </td>
          <td>
            <span class="status-badge" :class="classeStatusPagamento(agendamento.status_pagamento)">
              {{ formatarStatus(agendamento.status_pagamento) }}
            </span>
          </td>
          <td class="table-actions table-actions-wide">
            <button
              type="button"
              class="action-button action-button-edit"
              @click="editarAgendamento(agendamento)"
            >
              Editar
            </button>
            <button
              type="button"
              class="action-button action-button-danger"
              @click="cancelarAgendamento(agendamento)"
            >
              Cancelar
            </button>
            <div v-if="podeRegistrarPagamento(agendamento)" class="payment-actions">
              <span>Registrar pagamento</span>
              <div class="payment-buttons">
                <button
                  v-for="forma in formasPagamento"
                  :key="forma.valor"
                  type="button"
                  class="action-button action-button-payment"
                  @click="registrarPagamento(agendamento, forma.valor)"
                >
                  {{ forma.rotulo }}
                </button>
              </div>
            </div>
            <span
              v-else-if="agendamento.status === 'cancelado'"
              class="payment-action-note payment-action-note-muted"
            >
              Pagamento não disponível
            </span>
            <span v-else class="payment-action-note">
              Pagamento registrado
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';

import api from '../services/api';

const clientes = ref([]);
const profissionais = ref([]);
const servicos = ref([]);
const agendamentos = ref([]);
const carregando = ref(true);
const erro = ref('');
const salvando = ref(false);
const mensagemSucesso = ref('');
const erroFormulario = ref('');
const agendamentoEditandoId = ref(null);
const formulario = ref({
  cliente_id: '',
  profissional_id: '',
  servico_id: '',
  data: '',
  horario: '',
  status: 'agendado'
});

const formasPagamento = [
  {
    rotulo: 'Pix',
    valor: 'pix'
  },
  {
    rotulo: 'Dinheiro',
    valor: 'dinheiro'
  },
  {
    rotulo: 'Cartão Crédito',
    valor: 'cartao_credito'
  },
  {
    rotulo: 'Cartão Débito',
    valor: 'cartao_debito'
  }
];

const textoBotaoFormulario = computed(() => {
  if (salvando.value) {
    return 'Salvando...';
  }

  return agendamentoEditandoId.value ? 'Atualizar agendamento' : 'Cadastrar agendamento';
});

function formatarData(data) {
  if (!data) {
    return '-';
  }

  const dataNormalizada = normalizarData(data);
  const [ano, mes, dia] = dataNormalizada.split('-');

  return `${dia}/${mes}/${ano}`;
}

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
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

function formatarFormaPagamento(formaPagamento) {
  const formasFormatadas = {
    pix: 'Pix',
    dinheiro: 'Dinheiro',
    cartao_credito: 'Cartão crédito',
    cartao_debito: 'Cartão débito'
  };

  return formasFormatadas[formaPagamento] || formaPagamento || 'Forma não informada';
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

function normalizarData(data) {
  return String(data).split('T')[0];
}

function limparFormulario() {
  formulario.value = {
    cliente_id: '',
    profissional_id: '',
    servico_id: '',
    data: '',
    horario: '',
    status: 'agendado'
  };
  agendamentoEditandoId.value = null;
}

function montarDadosAgendamento() {
  return {
    cliente_id: Number(formulario.value.cliente_id),
    profissional_id: Number(formulario.value.profissional_id),
    servico_id: Number(formulario.value.servico_id),
    data: formulario.value.data,
    horario: formulario.value.horario,
    status: formulario.value.status
  };
}

function podeRegistrarPagamento(agendamento) {
  return agendamento.status !== 'cancelado' && agendamento.status_pagamento === 'pendente';
}

async function carregarDadosTela() {
  try {
    erro.value = '';
    const [
      clientesResposta,
      profissionaisResposta,
      servicosResposta,
      agendamentosResposta
    ] = await Promise.all([
      api.get('/api/clientes'),
      api.get('/api/profissionais'),
      api.get('/api/servicos'),
      api.get('/api/agendamentos')
    ]);

    clientes.value = clientesResposta.data.clientes || [];
    profissionais.value = profissionaisResposta.data.profissionais || [];
    servicos.value = servicosResposta.data.servicos || [];
    agendamentos.value = agendamentosResposta.data.agendamentos || [];
  } catch (error) {
    erro.value = error.response?.data?.mensagem || 'Erro ao carregar dados da tela.';
  } finally {
    carregando.value = false;
  }
}

async function carregarAgendamentos() {
  try {
    erro.value = '';
    const resposta = await api.get('/api/agendamentos');
    agendamentos.value = resposta.data.agendamentos || [];
  } catch (error) {
    erro.value = error.response?.data?.mensagem || 'Erro ao carregar agendamentos.';
  }
}

function editarAgendamento(agendamento) {
  mensagemSucesso.value = '';
  erroFormulario.value = '';
  agendamentoEditandoId.value = agendamento.id;
  formulario.value = {
    cliente_id: agendamento.cliente_id || '',
    profissional_id: agendamento.profissional_id || '',
    servico_id: agendamento.servico_id || '',
    data: normalizarData(agendamento.data),
    horario: String(agendamento.horario || '').slice(0, 5),
    status: agendamento.status || 'agendado'
  };
}

function cancelarEdicao() {
  mensagemSucesso.value = '';
  erroFormulario.value = '';
  limparFormulario();
}

async function salvarAgendamento() {
  mensagemSucesso.value = '';
  erroFormulario.value = '';

  if (
    !formulario.value.cliente_id ||
    !formulario.value.profissional_id ||
    !formulario.value.servico_id ||
    !formulario.value.data ||
    !formulario.value.horario
  ) {
    erroFormulario.value = 'Cliente, profissional, serviço, data e horário são obrigatórios.';
    return;
  }

  try {
    salvando.value = true;
    const dadosAgendamento = montarDadosAgendamento();

    const resposta = agendamentoEditandoId.value
      ? await api.put(`/api/agendamentos/${agendamentoEditandoId.value}`, dadosAgendamento)
      : await api.post('/api/agendamentos', dadosAgendamento);

    mensagemSucesso.value = resposta.data.mensagem || 'Agendamento salvo com sucesso!';
    limparFormulario();
    await carregarAgendamentos();
  } catch (error) {
    erroFormulario.value = error.response?.data?.mensagem || 'Erro ao salvar agendamento.';
  } finally {
    salvando.value = false;
  }
}

async function cancelarAgendamento(agendamento) {
  const confirmado = confirm(`Deseja cancelar o agendamento ${agendamento.id}?`);

  if (!confirmado) {
    return;
  }

  mensagemSucesso.value = '';
  erroFormulario.value = '';

  try {
    const resposta = await api.patch(`/api/agendamentos/${agendamento.id}/cancelar`);
    mensagemSucesso.value = resposta.data.mensagem || 'Agendamento cancelado com sucesso!';

    if (agendamentoEditandoId.value === agendamento.id) {
      limparFormulario();
    }

    await carregarAgendamentos();
  } catch (error) {
    erroFormulario.value = error.response?.data?.mensagem || 'Erro ao cancelar agendamento.';
  }
}

async function registrarPagamento(agendamento, formaPagamento) {
  mensagemSucesso.value = '';
  erroFormulario.value = '';

  try {
    const resposta = await api.patch(`/api/agendamentos/${agendamento.id}/pagamento`, {
      forma_pagamento: formaPagamento
    });

    mensagemSucesso.value = resposta.data.mensagem || 'Pagamento registrado com sucesso!';
    await carregarAgendamentos();
  } catch (error) {
    erroFormulario.value = error.response?.data?.mensagem || 'Erro ao registrar pagamento.';
  }
}

onMounted(carregarDadosTela);
</script>
