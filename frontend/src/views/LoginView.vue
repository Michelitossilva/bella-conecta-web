<template>
  <section class="login-page">
    <div class="login-card">
      <div class="login-brand">
        <span class="login-brand-mark">BC</span>
        <p>Bella Conecta</p>
      </div>

      <h2>Login</h2>
      <p class="page-subtitle">Acesse o painel administrativo do instituto.</p>

      <form class="form login-form" @submit.prevent="fazerLogin">
        <label>
          E-mail
          <input v-model="email" type="email" placeholder="seuemail@exemplo.com" required />
        </label>

        <label>
          Senha
          <input v-model="senha" type="password" placeholder="Digite sua senha" required />
        </label>

        <button type="submit">Entrar</button>
      </form>

      <p v-if="mensagem" class="message message-error login-message">{{ mensagem }}</p>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import api from '../services/api';

const router = useRouter();
const email = ref('');
const senha = ref('');
const mensagem = ref('');

async function fazerLogin() {
  try {
    const resposta = await api.post('/api/auth/login', {
      email: email.value,
      senha: senha.value
    });

    localStorage.setItem('token', resposta.data.token);
    localStorage.setItem('usuario', JSON.stringify(resposta.data.usuario || {}));
    mensagem.value = resposta.data.mensagem;
    router.push(obterRotaInicial(resposta.data.usuario));
  } catch (error) {
    mensagem.value = error.response?.data?.mensagem || 'Erro ao realizar login.';
  }
}

function obterRotaInicial(usuario) {
  return usuario?.perfil === 'master' ? '/dashboard' : '/operacional';
}
</script>
