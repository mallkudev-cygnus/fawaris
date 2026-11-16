import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/modules/auth/stores/auth.store'
import { superadminRoutes } from '@/modules/superadmin/router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: superadminRoutes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.meta.public) {
    if (auth.isAuthenticated && auth.isSuperAdmin) return '/dashboard'
    return true
  }

  if (!auth.isAuthenticated || !auth.isSuperAdmin) {
    return {
      name: 'login',
      query: to.fullPath === '/' ? {} : { redirect: to.fullPath },
    }
  }

  return true
})

export default router
