import { createRouter, createWebHistory } from 'vue-router'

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
    {
      path: '/director',
      component: () => import('../modules/director/layouts/DirectorLayout.vue'),
      children: [
        {
          path: '',
          name: 'director-dashboard',
          component: () => import('../modules/director/views/MainView.vue'),
        },
      ],
    },
  ],
})

export default router
