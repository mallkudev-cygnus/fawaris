<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.store'
import ModalShell from '@/modules/superadmin/components/ModalShell.vue'
import { api } from '@/shared/api/client'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const email = ref(import.meta.env.DEV ? 'superadmin@cygnus.com' : '')
const password = ref(import.meta.env.DEV ? 'admin123' : '')
const remember = ref(true)
const showPassword = ref(false)
const formError = ref<string | null>(null)

const recoveryOpen = ref(false)
const step = ref<1 | 2 | 3>(1)
const recovery = reactive({
  email: '',
  code: '',
  password: '',
  confirm: '',
  loading: false,
  error: null as string | null,
})
const showRecoveryPassword = ref(false)
const showRecoveryConfirm = ref(false)

const passwordChecks = computed(() => [
  { label: 'Mínimo 12 caracteres', met: recovery.password.length >= 12 },
  { label: 'Mayúsculas y minúsculas', met: /[A-Z]/.test(recovery.password) && /[a-z]/.test(recovery.password) },
  { label: 'Símbolos y números', met: /[^A-Za-z0-9]/.test(recovery.password) && /\d/.test(recovery.password) },
])

const passwordValid = computed(
  () => passwordChecks.value.every((check) => check.met) && recovery.password === recovery.confirm,
)

const strength = computed(() => {
  const met = passwordChecks.value.filter((check) => check.met).length
  if (!recovery.password) return { label: 'Sin evaluar', width: 0, color: 'bg-surface-container' }
  if (met === 3) return { label: 'Excelente', width: 100, color: 'bg-secondary' }
  if (met === 2) return { label: 'Media', width: 66, color: 'bg-[#d97706]' }
  return { label: 'Débil', width: 33, color: 'bg-error' }
})

const submit = async () => {
  formError.value = null
  if (!email.value.trim() || !password.value) {
    formError.value = 'Ingresa tu correo y contraseña.'
    return
  }
  try {
    await auth.login(email.value, password.value, remember.value)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    router.replace(redirect)
  } catch (cause) {
    formError.value = cause instanceof Error ? cause.message : 'No se pudo iniciar sesión.'
  }
}

const openRecovery = () => {
  recoveryOpen.value = true
  step.value = 1
  recovery.email = email.value
  recovery.code = ''
  recovery.password = ''
  recovery.confirm = ''
  recovery.error = null
}

const closeRecovery = () => {
  recoveryOpen.value = false
  recovery.loading = false
}

const requestCode = async () => {
  recovery.error = null
  if (!recovery.email.trim()) {
    recovery.error = 'Ingresa tu correo maestro.'
    return
  }
  recovery.loading = true
  try {
    await api.post('/auth/forgot-password', { email: recovery.email.trim() })
    step.value = 2
  } catch (cause) {
    recovery.error = cause instanceof Error ? cause.message : 'No se pudo enviar el código.'
  } finally {
    recovery.loading = false
  }
}

const resetPassword = async () => {
  recovery.error = null
  if (recovery.code.trim().length !== 6) {
    recovery.error = 'El código debe tener 6 dígitos.'
    return
  }
  if (!passwordValid.value) {
    recovery.error = 'Verifica los requisitos y la confirmación de la contraseña.'
    return
  }
  recovery.loading = true
  try {
    await api.post('/auth/reset-password', {
      email: recovery.email.trim(),
      code: recovery.code.trim(),
      newPassword: recovery.password,
    })
    step.value = 3
  } catch (cause) {
    recovery.error = cause instanceof Error ? cause.message : 'No se pudo actualizar la contraseña.'
  } finally {
    recovery.loading = false
  }
}

const backToLogin = () => {
  recoveryOpen.value = false
  step.value = 1
  password.value = ''
}
</script>

<template>
  <div class="relative flex min-h-screen flex-col overflow-hidden bg-surface text-on-surface">
    <div class="pointer-events-none absolute inset-0">
      <div class="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-primary-fixed/40 blur-3xl"></div>
      <div class="absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-secondary-fixed/30 blur-3xl"></div>
    </div>

    <header class="relative z-10 flex items-center justify-between px-5 py-5 sm:px-10">
      <div class="flex items-center gap-3">
        <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm">
          <span class="material-symbols-outlined text-[25px]">admin_panel_settings</span>
        </div>
        <div class="flex flex-col">
          <span class="font-headline-sm text-headline-sm leading-tight text-primary">EduAgenda</span>
          <span class="font-label-sm text-label-sm uppercase tracking-[0.14em] text-on-surface-variant">Superadmin OS</span>
        </div>
      </div>
    </header>

    <main class="relative z-10 flex flex-1 items-center justify-center px-4 pb-10">
      <section class="w-full max-w-[620px] overflow-hidden rounded-3xl border border-surface-container bg-surface-container-lowest shadow-[0_24px_80px_rgba(11,28,48,0.12)]">
        <div class="flex items-center justify-between gap-3 bg-surface-container-low px-6 py-3">
          <div class="flex items-center gap-2 text-primary">
            <span class="material-symbols-outlined text-[18px]">security</span>
            <span class="font-label-sm text-label-sm font-bold uppercase tracking-wider">Zona restringida · Nivel 0</span>
          </div>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-secondary-container/60 px-2.5 py-1 font-label-sm text-[10px] font-bold text-secondary">
            <span class="h-1.5 w-1.5 rounded-full bg-secondary"></span>
            Acceso exclusivo
          </span>
        </div>

        <div class="px-6 py-8 sm:px-12">
          <div class="flex flex-col items-center text-center">
            <div class="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-on-primary shadow-md">
              <span class="material-symbols-outlined text-[34px]">admin_panel_settings</span>
            </div>
            <h1 class="mt-5 font-headline-md text-headline-md tracking-tight text-on-surface">
              Iniciar Sesión en Consola Maestra
            </h1>
            <p class="mt-2 max-w-md font-body-sm text-body-sm leading-relaxed text-on-surface-variant">
              Ingresa con tu cuenta de superadministrador de la plataforma EduAgenda.
            </p>
          </div>

          <form class="mt-8 flex flex-col gap-4" @submit.prevent="submit">
            <div class="flex flex-col gap-1.5">
              <label class="font-label-md text-label-md font-medium text-on-surface" for="admin-email">
                Correo Electrónico Maestro
              </label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">
                  admin_panel_settings
                </span>
                <input
                  id="admin-email"
                  v-model="email"
                  autocomplete="username"
                  class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-body-md text-body-md outline-none transition-all placeholder:text-outline focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15"
                  placeholder="superadmin@institución.com"
                  type="email"
                />
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <div class="flex items-center justify-between">
                <label class="font-label-md text-label-md font-medium text-on-surface" for="admin-password">
                  Contraseña Maestra
                </label>
                <button
                  class="font-label-sm text-label-sm font-semibold text-primary hover:underline"
                  type="button"
                  @click="openRecovery"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">
                  key
                </span>
                <input
                  id="admin-password"
                  v-model="password"
                  autocomplete="current-password"
                  class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-12 font-body-md text-body-md outline-none transition-all placeholder:text-outline focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="••••••••••••"
                />
                <button
                  class="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-outline hover:text-on-surface"
                  type="button"
                  :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                  @click="showPassword = !showPassword"
                >
                  <span class="material-symbols-outlined text-[19px]">
                    {{ showPassword ? 'visibility_off' : 'visibility' }}
                  </span>
                </button>
              </div>
            </div>

            <label class="flex items-center gap-2 font-body-sm text-body-sm text-on-surface-variant">
              <input v-model="remember" class="h-4 w-4 rounded accent-primary" type="checkbox" />
              Mantener sesión en este equipo
            </label>

            <div
              v-if="formError || auth.error"
              class="flex items-start gap-2 rounded-lg bg-error-container/60 px-3 py-2.5 text-on-error-container"
            >
              <span class="material-symbols-outlined text-[18px]">error</span>
              <p class="font-body-sm text-body-sm">{{ formError || auth.error }}</p>
            </div>

            <button
              class="flex h-12 items-center justify-center gap-2 rounded-lg bg-primary font-label-lg text-label-lg font-semibold text-on-primary shadow-md transition-all hover:bg-primary-container active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
              type="submit"
              :disabled="auth.loading"
            >
              <span v-if="auth.loading" class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
              <span v-else class="material-symbols-outlined text-[20px]">login</span>
              <span>{{ auth.loading ? 'Validando credenciales...' : 'Acceder a Consola Superadmin' }}</span>
              <span v-if="!auth.loading" class="material-symbols-outlined text-[19px]">arrow_forward</span>
            </button>
          </form>

          <div class="mt-6 border-t border-surface-container pt-4 text-center">
            <p class="font-label-sm text-label-sm text-on-surface-variant">
              Consola de administración de plataforma · Acceso exclusivo para superadministradores
            </p>
          </div>
        </div>
      </section>
    </main>

    <footer class="relative z-10 flex flex-col items-center justify-between gap-2 px-5 pb-5 font-label-sm text-label-sm text-on-surface-variant sm:flex-row sm:px-10">
      <span>© {{ new Date().getFullYear() }} EduAgenda. Consola de superadministración.</span>
      <span>Fawaris · Plataforma multi-institución</span>
    </footer>

    <ModalShell
      :open="recoveryOpen"
      title="Recuperación de Contraseña Maestra"
      description="Restablece el acceso a tu cuenta de superadministrador."
      width="md"
      @close="closeRecovery"
    >
      <div class="mb-5 flex items-center gap-2">
        <template v-for="item in 3" :key="item">
          <div class="flex flex-1 items-center gap-2">
            <span
              class="flex h-6 w-6 items-center justify-center rounded-full font-label-sm text-[10px] font-bold"
              :class="
                step > item
                  ? 'bg-secondary text-on-secondary'
                  : step === item
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface-variant'
              "
            >
              <span v-if="step > item" class="material-symbols-outlined text-[14px]">check</span>
              <span v-else>{{ item }}</span>
            </span>
            <span class="font-label-sm text-[10px] font-semibold" :class="step >= item ? 'text-on-surface' : 'text-on-surface-variant'">
              {{ ['Solicitud', 'Verificación', 'Confirmación'][item - 1] }}
            </span>
          </div>
          <span v-if="item < 3" class="h-px flex-1 bg-surface-container"></span>
        </template>
      </div>

      <form v-if="step === 1" class="flex flex-col gap-4" @submit.prevent="requestCode">
        <p class="font-body-sm text-body-sm leading-relaxed text-on-surface-variant">
          Ingresa tu correo maestro autorizado. Enviaremos un código de verificación de 6 dígitos.
        </p>
        <div class="flex flex-col gap-1.5">
          <label class="font-label-md text-label-md font-medium" for="recovery-email">Correo Electrónico Maestro</label>
          <div class="relative">
            <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">mail</span>
            <input
              id="recovery-email"
              v-model="recovery.email"
              class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-body-md text-body-md outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15"
              type="email"
              required
            />
          </div>
        </div>
        <p class="rounded-lg bg-surface-container-low px-3 py-2.5 font-body-sm text-body-sm text-on-surface-variant">
          El código expira en 15 minutos. Si el correo no está registrado, no se enviará ningún mensaje.
        </p>
        <p v-if="recovery.error" class="font-body-sm text-body-sm text-error">{{ recovery.error }}</p>
        <div class="flex justify-end gap-2">
          <button class="rounded-lg px-3 py-2 font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container" type="button" @click="closeRecovery">
            Cancelar
          </button>
          <button class="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary disabled:opacity-60" type="submit" :disabled="recovery.loading">
            <span class="material-symbols-outlined text-[18px]">send</span>
            {{ recovery.loading ? 'Enviando...' : 'Enviar Código' }}
          </button>
        </div>
      </form>

      <form v-else-if="step === 2" class="flex flex-col gap-4" @submit.prevent="resetPassword">
        <div class="rounded-lg bg-surface-container-low px-3 py-2.5">
          <p class="font-body-sm text-body-sm text-on-surface-variant">Código enviado a:</p>
          <div class="mt-0.5 flex items-center justify-between gap-2">
            <span class="truncate font-label-md text-label-md font-bold">{{ recovery.email }}</span>
            <button class="font-label-sm text-label-sm font-semibold text-primary hover:underline" type="button" @click="step = 1">
              Modificar
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="font-label-md text-label-md font-medium" for="recovery-code">Código de verificación de 6 dígitos</label>
          <input
            id="recovery-code"
            v-model="recovery.code"
            class="h-11 rounded-lg border border-transparent bg-surface-container-low px-4 font-mono text-title-md tracking-[0.35em] outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15"
            inputmode="numeric"
            maxlength="6"
            placeholder="000000"
            type="text"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="font-label-md text-label-md font-medium" for="recovery-password">Nueva Contraseña Maestra</label>
          <div class="relative">
            <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">lock</span>
            <input
              id="recovery-password"
              v-model="recovery.password"
              class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-12 font-body-md text-body-md outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15"
              :type="showRecoveryPassword ? 'text' : 'password'"
            />
            <button class="absolute right-3 top-1/2 -translate-y-1/2 text-outline" type="button" @click="showRecoveryPassword = !showRecoveryPassword">
              <span class="material-symbols-outlined text-[19px]">{{ showRecoveryPassword ? 'visibility_off' : 'visibility' }}</span>
            </button>
          </div>
          <div class="mt-1">
            <div class="flex items-center justify-between">
              <span class="font-label-sm text-[10px] font-semibold text-on-surface-variant">Fortaleza: {{ strength.label }}</span>
            </div>
            <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-container">
              <div class="h-full rounded-full transition-all" :class="strength.color" :style="{ width: `${strength.width}%` }"></div>
            </div>
          </div>
          <div class="mt-1 flex flex-col gap-1">
            <div v-for="check in passwordChecks" :key="check.label" class="flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[14px]" :class="check.met ? 'text-secondary' : 'text-outline'">
                {{ check.met ? 'check_circle' : 'radio_button_unchecked' }}
              </span>
              <span class="font-label-sm text-[10px]" :class="check.met ? 'text-secondary' : 'text-on-surface-variant'">{{ check.label }}</span>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="font-label-md text-label-md font-medium" for="recovery-confirm">Confirmar Nueva Contraseña</label>
          <div class="relative">
            <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">lock_reset</span>
            <input
              id="recovery-confirm"
              v-model="recovery.confirm"
              class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-12 font-body-md text-body-md outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15"
              :type="showRecoveryConfirm ? 'text' : 'password'"
            />
            <button class="absolute right-3 top-1/2 -translate-y-1/2 text-outline" type="button" @click="showRecoveryConfirm = !showRecoveryConfirm">
              <span class="material-symbols-outlined text-[19px]">{{ showRecoveryConfirm ? 'visibility_off' : 'visibility' }}</span>
            </button>
          </div>
        </div>

        <p v-if="recovery.error" class="font-body-sm text-body-sm text-error">{{ recovery.error }}</p>
        <div class="flex justify-end gap-2">
          <button class="rounded-lg px-3 py-2 font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container" type="button" @click="step = 1">
            Atrás
          </button>
          <button class="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary disabled:opacity-60" type="submit" :disabled="recovery.loading">
            <span class="material-symbols-outlined text-[18px]">lock_reset</span>
            {{ recovery.loading ? 'Actualizando...' : 'Restablecer Contraseña' }}
          </button>
        </div>
      </form>

      <div v-else class="flex flex-col items-center gap-4 py-3 text-center">
        <span class="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container">
          <span class="material-symbols-outlined text-[30px]">check_circle</span>
        </span>
        <div>
          <h3 class="font-title-lg text-title-lg font-bold">Contraseña Maestra Actualizada</h3>
          <p class="mt-1 font-body-sm text-body-sm text-on-surface-variant">
            Ya puedes iniciar sesión con tu nueva contraseña.
          </p>
        </div>
        <button class="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-label-md text-label-md font-semibold text-on-primary" type="button" @click="backToLogin">
          <span class="material-symbols-outlined text-[18px]">login</span>
          Regresar e Iniciar Sesión
        </button>
      </div>
    </ModalShell>
  </div>
</template>
