import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { api, ApiError } from '@/shared/api/client'
import {
  clearSession,
  readStoredToken,
  readStoredUser,
  storeSession,
  type StoredAuthUser,
} from '../auth.storage'

interface LoginResponse {
  token: string
  refreshToken: string
  user: StoredAuthUser
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<StoredAuthUser | null>(readStoredUser())
  const token = ref<string | null>(readStoredToken())
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const isSuperAdmin = computed(() => user.value?.role === 'super_admin')
  const displayName = computed(() => user.value?.name || 'Superadmin')

  const login = async (email: string, password: string, remember: boolean) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.post<LoginResponse>('/auth/login', {
        email: email.trim(),
        password,
        client: 'fawaris',
      })
      if (response.user.role !== 'super_admin') {
        throw new ApiError(
          'Esta consola solo permite cuentas de superadministrador.',
          403,
        )
      }
      user.value = response.user
      token.value = response.token
      storeSession(response.token, response.user, remember)
      return response.user
    } catch (cause) {
      error.value =
        cause instanceof Error
          ? cause.message
          : 'No se pudo iniciar sesión.'
      throw cause
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      if (token.value) await api.post('/auth/logout')
    } catch {
      // La sesión local se cierra igualmente.
    }
    user.value = null
    token.value = null
    error.value = null
    clearSession()
  }

  const clearError = () => {
    error.value = null
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    isSuperAdmin,
    displayName,
    login,
    logout,
    clearError,
  }
})
