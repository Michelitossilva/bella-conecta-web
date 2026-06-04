<template>
  <section class="page">
    <h2>Clientes</h2>
    <p class="page-subtitle">Gerencie os clientes cadastrados no instituto.</p>

    <div class="form-card" :class="{ 'form-card-editing': clienteEditandoId }">
      <div class="form-card-header">
        <div>
          <span class="form-kicker">Cadastro</span>
          <h3>{{ clienteEditandoId ? 'Editar cliente' : 'Novo cliente' }}</h3>
        </div>
        <span v-if="clienteEditandoId" class="edit-mode-badge">Modo edição</span>
      </div>

      <form class="form form-grid" @submit.prevent="salvarCliente">
        <label>
          Nome
          <input v-model="formulario.nome" type="text" />
        </label>

        <label>
          Telefone
          <input v-model="formulario.telefone" type="text" />
        </label>

        <label>
          E-mail
          <input v-model="formulario.email" type="email" />
        </label>

        <label>
          Observações
          <input v-model="formulario.observacoes" type="text" />
        </label>

        <div class="form-actions">
          <button type="submit" class="button-primary" :disabled="salvando">
            {{ textoBotaoFormulario }}
          </button>

          <button
            v-if="clienteEditandoId"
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

    <p v-if="carregando" class="list-state">Carregando clientes...</p>
    <p v-else-if="erro" class="list-state list-state-error">{{ erro }}</p>
    <p v-else-if="clientes.length === 0" class="list-state">Nenhum cliente cadastrado.</p>

    <table v-else class="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nome</th>
          <th>Telefone</th>
          <th>E-mail</th>
          <th>Observações</th>
          <th class="actions-column">Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="cliente in clientes" :key="cliente.id">
          <td>{{ cliente.id }}</td>
          <td>{{ cliente.nome }}</td>
          <td>{{ cliente.telefone }}</td>
          <td>{{ cliente.email || '-' }}</td>
          <td>{{ cliente.observacoes || '-' }}</td>
          <td class="table-actions">
            <button type="button" class="action-button action-button-edit" @click="editarCliente(cliente)">
              Editar
            </button>
            <button type="button" class="action-button action-button-danger" @click="excluirCliente(cliente)">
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

const clientes = ref([]);
const carregando = ref(true);
const erro = ref('');
const salvando = ref(false);
const mensagemSucesso = ref('');
const erroFormulario = ref('');
const clienteEditandoId = ref(null);
const formulario = ref({
  nome: '',
  telefone: '',
  email: '',
  observacoes: ''
});

const textoBotaoFormulario = computed(() => {
  if (salvando.value) {
    return 'Salvando...';
  }

  return clienteEditandoId.value ? 'Atualizar cliente' : 'Cadastrar cliente';
});

function limparFormulario() {
  formulario.value = {
    nome: '',
    telefone: '',
    email: '',
    observacoes: ''
  };
  clienteEditandoId.value = null;
}

async function carregarClientes() {
  try {
    erro.value = '';
    const resposta = await api.get('/api/clientes');
    clientes.value = resposta.data.clientes || [];
  } catch (error) {
    erro.value = error.response?.data?.mensagem || 'Erro ao carregar clientes.';
  } finally {
    carregando.value = false;
  }
}

function editarCliente(cliente) {
  mensagemSucesso.value = '';
  erroFormulario.value = '';
  clienteEditandoId.value = cliente.id;
  formulario.value = {
    nome: cliente.nome || '',
    telefone: cliente.telefone || '',
    email: cliente.email || '',
    observacoes: cliente.observacoes || ''
  };
}

function cancelarEdicao() {
  mensagemSucesso.value = '';
  erroFormulario.value = '';
  limparFormulario();
}

async function salvarCliente() {
  mensagemSucesso.value = '';
  erroFormulario.value = '';

  if (!formulario.value.nome.trim() || !formulario.value.telefone.trim()) {
    erroFormulario.value = 'Nome e telefone são obrigatórios.';
    return;
  }

  try {
    salvando.value = true;

    const dadosCliente = {
      nome: formulario.value.nome,
      telefone: formulario.value.telefone,
      email: formulario.value.email || null,
      observacoes: formulario.value.observacoes || null
    };

    const resposta = clienteEditandoId.value
      ? await api.put(`/api/clientes/${clienteEditandoId.value}`, dadosCliente)
      : await api.post('/api/clientes', dadosCliente);

    mensagemSucesso.value = resposta.data.mensagem || 'Cliente salvo com sucesso!';
    limparFormulario();
    await carregarClientes();
  } catch (error) {
    erroFormulario.value = error.response?.data?.mensagem || 'Erro ao salvar cliente.';
  } finally {
    salvando.value = false;
  }
}

async function excluirCliente(cliente) {
  const confirmado = confirm(`Deseja excluir o cliente ${cliente.nome}?`);

  if (!confirmado) {
    return;
  }

  mensagemSucesso.value = '';
  erroFormulario.value = '';

  try {
    await api.delete(`/api/clientes/${cliente.id}`);
    mensagemSucesso.value = 'Cliente excluído com sucesso!';

    if (clienteEditandoId.value === cliente.id) {
      limparFormulario();
    }

    await carregarClientes();
  } catch (error) {
    erroFormulario.value = error.response?.data?.mensagem || 'Erro ao excluir cliente.';
  }
}

onMounted(carregarClientes);
</script>
