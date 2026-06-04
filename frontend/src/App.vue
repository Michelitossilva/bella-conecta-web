<template>
  <div class="app">
    <aside class="sidebar">
      <div class="sidebar-inner">
        <div class="brand">
          <span class="brand-mark">BC</span>
          <div>
            <p>Bella Conecta</p>
            <small>Instituto premium</small>
          </div>
        </div>

        <nav class="main-nav">
          <span class="nav-label">Menu</span>
          <RouterLink v-if="!estaLogado" to="/login">Login</RouterLink>
          <RouterLink v-if="podeAcessarDashboard" to="/dashboard">Dashboard</RouterLink>
          <RouterLink v-if="estaLogado" to="/operacional">Operacional</RouterLink>
          <RouterLink to="/clientes">Clientes</RouterLink>
          <RouterLink to="/servicos">Serviços</RouterLink>
          <RouterLink to="/profissionais">Profissionais</RouterLink>
          <RouterLink to="/agendamentos">Agendamentos</RouterLink>
        </nav>

        <div class="sidebar-footer">
          <button v-if="estaLogado" type="button" @click="sair">Sair</button>
        </div>
      </div>
    </aside>

    <div class="main-area">
      <header class="topbar">
        <div>
          <p>Gestão de beleza, agenda e relacionamento</p>
          <h1>{{ tituloPagina }}</h1>
        </div>
      </header>

      <main class="content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const estaLogado = computed(() => {
  route.fullPath;
  return Boolean(localStorage.getItem('token'));
});
const usuarioLogado = computed(() => {
  route.fullPath;

  try {
    return JSON.parse(localStorage.getItem('usuario') || 'null');
  } catch (error) {
    return null;
  }
});
const podeAcessarDashboard = computed(() => usuarioLogado.value?.perfil === 'master');
const titulosPorRota = {
  '/login': 'Acesso',
  '/dashboard': 'Dashboard',
  '/operacional': 'Operacional',
  '/clientes': 'Clientes',
  '/servicos': 'Serviços',
  '/profissionais': 'Profissionais',
  '/agendamentos': 'Agendamentos'
};
const tituloPagina = computed(() => titulosPorRota[route.path] || 'Bella Conecta');

function sair() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  router.push('/login');
}
</script>
