import type { RouteRecordRaw } from 'vue-router'

export const directorRoutes: RouteRecordRaw[] = [
  {
    path: '/director',
    component: () => import('../layouts/DirectorLayout.vue'),
    children: [
      {
        path: '',
        name: 'director-dashboard',
        component: () => import('../views/MainView.vue'),
      },
    ],
  },
]
