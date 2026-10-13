import { createRouter, createWebHistory } from 'vue-router'

import { directorRoutes } from '../modules/director/router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../modules/common/layouts/MainLayout.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../modules/auth/views/LoginView.vue'),
    },
    ...directorRoutes,
  ],
})

export default router
