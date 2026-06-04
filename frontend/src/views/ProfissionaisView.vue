<template>
  <section class="page">
    <h2>Profissionais</h2>
    <p class="page-subtitle">Acompanhe equipe, especialidades e disponibilidade.</p>

    <div class="form-card" :class="{ 'form-card-editing': profissionalEditandoId }">
      <div class="form-card-header">
        <div>
          <span class="form-kicker">Cadastro</span>
          <h3>{{ profissionalEditandoId ? 'Editar profissional' : 'Novo profissional' }}</h3>
        </div>
        <span v-if="profissionalEditandoId" class="edit-mode-badge">Modo edição</span>
      </div>

      <form class="form form-grid" @submit.prevent="salvarProfissional">
        <label>
          Nome
          <input v-model="formulario.nome" type="text" />
        </label>

        <label>
          Especialidade
          <input v-model="formulario.especialidade" type="text" />
        </label>

        <label>
          Telefone
          <input v-model="formulario.telefone" type="text" />
        </label>

        <label class="checkbox-field">
          <input v-model="formulario.status" type="checkbox" />
          <span>Profissional ativo</span>
        </label>

        <div class="form-actions">
          <button type="submit" class="button-primary" :disabled="salvando">
            {{ textoBotaoFormulario }}
          </button>

          <button
            v-if="profissionalEditandoId"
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

    <p v-if="carregando" class="list-state">Carregando profissionais...</p>
    <p v-else-if="erro" class="list-state list-state-error">{{ erro }}</p>
    <p v-else-if="profissionais.length === 0" class="list-state">Nenhum profissional cadastrado.</p>

    <table v-else class="data-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Nome</th>
          <th>Especialidade</th>
          <th>Telefone</th>
          <th>Status</th>
          <th class="actions-column">Ações</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="profissional in profissionais" :key="profissional.id">
          <td>{{ profissional.id }}</td>
          <td>{{ profissional.nome }}</td>
          <td>{{ profissional.especialidade }}</td>
          <td>{{ profissional.telefone || '-' }}</td>
          <td>
            <span
              class="status-badge"
              :class="profissional.status ? 'status-active' : 'status-inactive'"
            >
              {{ profissional.status ? 'Ativo' : 'Inativo' }}
            </span>
          </td>
          <td class="table-actions">
            <button
              type="button"
              class="action-button action-button-edit"
              @click="editarProfissional(profissional)"
            >
              Editar
            </button>
            <button
              type="button"
              class="action-button action-button-danger"
              @click="excluirProfissional(profissional)"
            >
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

const profissionais = ref([]);
const carregando = ref(true);
const erro = ref('');
const salvando = ref(false);
const mensagemSucesso = ref('');
const erroFormulario = ref('');
const profissionalEditandoId = ref(null);
const formulario = ref({
  nome: '',
  especialidade: '',
  telefone: '',
  status: true
});

const textoBotaoFormulario = computed(() => {
  if (salvando.value) {
    return 'Salvando...';
  }

  return profissionalEditandoId.value ? 'Atualizar profissional' : 'Cadastrar profissional';
});

function limparFormulario() {
  formulario.value = {
    nome: '',
    especialidade: '',
    telefone: '',
    status: true
  };
  profissionalEditandoId.value = null;
}

async function carregarProfissionais() {
  try {
    erro.value = '';
    const resposta = await api.get('/api/profissionais');
    profissionais.value = resposta.data.profissionais || [];
  } catch (error) {
    erro.value = error.response?.data?.mensagem || 'Erro ao carregar profissionais.';
  } finally {
    carregando.value = false;
  }
}

function editarProfissional(profissional) {
  mensagemSucesso.value = '';
  erroFormulario.value = '';
  profissionalEditandoId.value = profissional.id;
  formulario.value = {
    nome: profissional.nome || '',
    especialidade: profissional.especialidade || '',
    telefone: profissional.telefone || '',
    status: Boolean(profissional.status)
  };
}

function cancelarEdicao() {
  mensagemSucesso.value = '';
  erroFormulario.value = '';
  limparFormulario();
}

async function salvarProfissional() {
  mensagemSucesso.value = '';
  erroFormulario.value = '';

  if (!formulario.value.nome.trim() || !formulario.value.especialidade.trim()) {
    erroFormulario.value = 'Nome e especialidade são obrigatórios.';
    return;
  }

  try {
    salvando.value = true;

    const dadosProfissional = {
      nome: formulario.value.nome,
      especialidade: formulario.value.especialidade,
      telefone: formulario.value.telefone || null,
      status: formulario.value.status
    };

    const resposta = profissionalEditandoId.value
      ? await api.put(`/api/profissionais/${profissionalEditandoId.value}`, dadosProfissional)
      : await api.post('/api/profissionais', dadosProfissional);

    mensagemSucesso.value = resposta.data.mensagem || 'Profissional salvo com sucesso!';
    limparFormulario();
    await carregarProfissionais();
  } catch (error) {
    erroFormulario.value = error.response?.data?.mensagem || 'Erro ao salvar profissional.';
  } finally {
    salvando.value = false;
  }
}

async function excluirProfissional(profissional) {
  const confirmado = confirm(`Deseja excluir o profissional ${profissional.nome}?`);

  if (!confirmado) {
    return;
  }

  mensagemSucesso.value = '';
  erroFormulario.value = '';

  try {
    await api.delete(`/api/profissionais/${profissional.id}`);
    mensagemSucesso.value = 'Profissional excluído com sucesso!';

    if (profissionalEditandoId.value === profissional.id) {
      limparFormulario();
    }

    await carregarProfissionais();
  } catch (error) {
    erroFormulario.value = error.response?.data?.mensagem || 'Erro ao excluir profissional.';
  }
}

onMounted(carregarProfissionais);
</script>
