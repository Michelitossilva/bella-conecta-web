<template>
  <section class="page">
    <h2>Serviços</h2>
    <p class="page-subtitle">Organize o catálogo de procedimentos e valores.</p>

    <div class="form-card" :class="{ 'form-card-editing': servicoEditandoId }">
      <div class="form-card-header">
        <div>
          <span class="form-kicker">Cadastro</span>
          <h3>{{ servicoEditandoId ? 'Editar serviço' : 'Novo serviço' }}</h3>
        </div>
        <span v-if="servicoEditandoId" class="edit-mode-badge">Modo edição</span>
      </div>

      <form class="form form-grid" @submit.prevent="salvarServico">
        <label>
          Nome
          <input v-model="formulario.nome" type="text" />
        </label>

        <label>
          Valor
          <input v-model="formulario.valor" type="number" min="0" step="0.01" />
        </label>

        <label>
          Duração
          <input v-model="formulario.duracao" type="text" />
        </label>

        <div class="form-actions">
          <button type="submit" class="button-primary" :disabled="salvando">
            {{ textoBotaoFormulario }}
          </button>

          <button
            v-if="servicoEditandoId"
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

    <p v-if="carregando" class="list-state">Carregando serviços...</p>
    <p v-else-if="erro" class="list-state list-state-error">{{ erro }}</p>
    <p v-else-if="servicos.length === 0" class="list-state">Nenhum serviço cadastrado.</p>

    <table v-else class="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nome</th>
          <th>Valor</th>
          <th>Duração</th>
          <th class="actions-column">Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="servico in servicos" :key="servico.id">
          <td>{{ servico.id }}</td>
          <td>{{ servico.nome }}</td>
          <td>{{ formatarMoeda(servico.valor) }}</td>
          <td>{{ servico.duracao }}</td>
          <td class="table-actions">
            <button type="button" class="action-button action-button-edit" @click="editarServico(servico)">
              Editar
            </button>
            <button type="button" class="action-button action-button-danger" @click="excluirServico(servico)">
              Excluir
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';

import api from '../services/api';

const servicos = ref([]);
const carregando = ref(true);
const erro = ref('');
const salvando = ref(false);
const mensagemSucesso = ref('');
const erroFormulario = ref('');
const servicoEditandoId = ref(null);
const formulario = ref({
  nome: '',
  valor: '',
  duracao: ''
});

const textoBotaoFormulario = computed(() => {
  if (salvando.value) {
    return 'Salvando...';
  }

  return servicoEditandoId.value ? 'Atualizar serviço' : 'Cadastrar serviço';
});

function formatarMoeda(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function limparFormulario() {
  formulario.value = {
    nome: '',
    valor: '',
    duracao: ''
  };
  servicoEditandoId.value = null;
}

async function carregarServicos() {
  try {
    erro.value = '';
    const resposta = await api.get('/api/servicos');
    servicos.value = resposta.data.servicos || [];
  } catch (error) {
    erro.value = error.response?.data?.mensagem || 'Erro ao carregar serviços.';
  } finally {
    carregando.value = false;
  }
}

function editarServico(servico) {
  mensagemSucesso.value = '';
  erroFormulario.value = '';
  servicoEditandoId.value = servico.id;
  formulario.value = {
    nome: servico.nome || '',
    valor: servico.valor || '',
    duracao: servico.duracao || ''
  };
}

function cancelarEdicao() {
  mensagemSucesso.value = '';
  erroFormulario.value = '';
  limparFormulario();
}

async function salvarServico() {
  mensagemSucesso.value = '';
  erroFormulario.value = '';

  if (
    !formulario.value.nome.trim() ||
    formulario.value.valor === '' ||
    !formulario.value.duracao.trim()
  ) {
    erroFormulario.value = 'Nome, valor e duração são obrigatórios.';
    return;
  }

  try {
    salvando.value = true;

    const dadosServico = {
      nome: formulario.value.nome,
      valor: Number(formulario.value.valor),
      duracao: formulario.value.duracao
    };

    const resposta = servicoEditandoId.value
      ? await api.put(`/api/servicos/${servicoEditandoId.value}`, dadosServico)
      : await api.post('/api/servicos', dadosServico);

    mensagemSucesso.value = resposta.data.mensagem || 'Serviço salvo com sucesso!';
    limparFormulario();
    await carregarServicos();
  } catch (error) {
    erroFormulario.value = error.response?.data?.mensagem || 'Erro ao salvar serviço.';
  } finally {
    salvando.value = false;
  }
}

async function excluirServico(servico) {
  const confirmado = confirm(`Deseja excluir o serviço ${servico.nome}?`);

  if (!confirmado) {
    return;
  }

  mensagemSucesso.value = '';
  erroFormulario.value = '';

  try {
    await api.delete(`/api/servicos/${servico.id}`);
    mensagemSucesso.value = 'Serviço excluído com sucesso!';

    if (servicoEditandoId.value === servico.id) {
      limparFormulario();
    }

    await carregarServicos();
  } catch (error) {
    erroFormulario.value = error.response?.data?.mensagem || 'Erro ao excluir serviço.';
  }
}

onMounted(carregarServicos);
</script>
