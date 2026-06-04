import { createRouter, createWebHistory } from 'vue-router';

import LoginView from '../views/LoginView.vue';
import DashboardView from '../views/DashboardView.vue';
import OperacionalView from '../views/OperacionalView.vue';
import ClientesView from '../views/ClientesView.vue';
import ServicosView from '../views/ServicosView.vue';
import ProfissionaisView from '../views/ProfissionaisView.vue';
import AgendamentosView from '../views/AgendamentosView.vue';

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    meta: {
      publicOnly: true
    },
    component: LoginView
  },
  {
    path: '/dashboard',
    meta: {
      requiresAuth: true,
      perfisPermitidos: ['master']
    },
    component: DashboardView
  },
  {
    path: '/operacional',
    meta: {
      requiresAuth: true,
      perfisPermitidos: ['master', 'recepcionista']
    },
    component: OperacionalView
  },
  {
    path: '/clientes',
    meta: {
      requiresAuth: true
    },
    component: ClientesView
  },
  {
    path: '/servicos',
    meta: {
      requiresAuth: true
    },
    component: ServicosView
  },
  {
    path: '/profissionais',
    meta: {
      requiresAuth: true
    },
    component: ProfissionaisView
  },
  {
    path: '/agendamentos',
    meta: {
      requiresAuth: true
    },
    component: AgendamentosView
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to) => {
  const token = localStorage.getItem('token');
  const usuario = obterUsuarioLogado();

  if (to.meta.requiresAuth && !token) {
    return '/login';
  }

  if (to.meta.publicOnly && token) {
    return obterRotaInicial(usuario);
  }

  if (to.meta.perfisPermitidos && !to.meta.perfisPermitidos.includes(usuario?.perfil)) {
    return obterRotaInicial(usuario);
  }

  return true;
});

function obterUsuarioLogado() {
  try {
    return JSON.parse(localStorage.getItem('usuario') || 'null');
  } catch (error) {
    return null;
  }
}

function obterRotaInicial(usuario) {
  return usuario?.perfil === 'master' ? '/dashboard' : '/operacional';
}

export default router;
