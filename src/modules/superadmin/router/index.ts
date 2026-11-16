import type { RouteRecordRaw } from 'vue-router'

export const superadminRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('../../auth/views/LoginView.vue'),
    meta: { public: true },
  },
  {
    path: '/',
    component: () => import('../layouts/SuperadminLayout.vue'),
    children: [
      {
        path: '',
        redirect: '/dashboard',
      },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('../views/DashboardView.vue'),
      },
      {
        path: 'instituciones',
        name: 'tenants',
        component: () => import('../views/TenantsView.vue'),
      },
      {
        path: 'instituciones/nueva',
        name: 'tenant-create',
        component: () => import('../views/TenantCreateView.vue'),
      },
      {
        path: 'instituciones/:id',
        name: 'tenant-detail',
        component: () => import('../views/TenantDetailView.vue'),
        props: true,
      },
      {
        path: 'cobros',
        name: 'billing',
        component: () => import('../views/BillingReportView.vue'),
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]
