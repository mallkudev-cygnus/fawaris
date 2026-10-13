<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

type Role = 'staff' | 'parent'
type AsyncStatus = 'idle' | 'loading' | 'done'

// Datos institucionales (tenant activo)
const tenantName = 'Colegio San Ignacio'
const tenantDomain = 'sanignacio.eduagenda.app'
const supportEmail = 'soporte@sanignacio.edu.pe'

// Selector de institución / subdominio
const isEditingTenant = ref(false)
const tenantInput = ref('colegio-sanignacio.eduagenda.app')

// Perfil de acceso y credenciales
const role = ref<Role>('staff')
const username = ref('')
const password = ref('')
const remember = ref(false)
const showPassword = ref(false)

const usernamePlaceholder = computed(() =>
  role.value === 'staff' ? 'docente@sanignacio.edu.pe' : 'tutor.apellidos@gmail.com',
)

// Estados de las acciones simuladas
const biometricStatus = ref<AsyncStatus>('idle')
const loginStatus = ref<AsyncStatus>('idle')

let biometricTimer: ReturnType<typeof setTimeout> | undefined
let loginTimer: ReturnType<typeof setTimeout> | undefined

const toggleTenant = () => {
  isEditingTenant.value = !isEditingTenant.value
}

const finishTenantEdit = () => {
  isEditingTenant.value = false
}

const selectRole = (value: Role) => {
  role.value = value
}

const handleBiometric = () => {
  if (biometricStatus.value !== 'idle') return
  biometricStatus.value = 'loading'
  biometricTimer = setTimeout(() => {
    biometricStatus.value = 'done'
    biometricTimer = setTimeout(() => {
      biometricStatus.value = 'idle'
    }, 1800)
  }, 1000)
}

const handleLogin = () => {
  if (loginStatus.value !== 'idle') return
  loginStatus.value = 'loading'
  loginTimer = setTimeout(() => {
    loginStatus.value = 'done'
    loginTimer = setTimeout(() => {
      loginStatus.value = 'idle'
    }, 1500)
  }, 1000)
}

const contactSupport = () => {
  // TODO: integrar con la mesa de ayuda institucional.
}

onBeforeUnmount(() => {
  clearTimeout(biometricTimer)
  clearTimeout(loginTimer)
})
</script>

<template>
  <div class="bg-surface text-on-surface antialiased flex flex-col min-h-screen relative">
    <main class="flex-1 flex flex-col relative w-full pt-safe pb-safe bg-surface">
      <div class="flex flex-col w-full">
        <div class="w-full max-w-md mx-auto px-margin-sm py-space-md flex flex-col gap-space-lg">
          <!-- Top Branding Section -->
          <header class="flex flex-col items-center text-center gap-space-xs pt-space-xs">
            <div
              class="relative flex items-center justify-center p-space-xs rounded-2xl bg-surface-container-low shadow-sm mb-1"
            >
              <img
                alt="Colegio San Ignacio Logo"
                class="w-16 h-16 rounded-xl object-contain bg-surface-container-lowest p-1"
                src="https://lh3.googleusercontent.com/aida/AEtjO1WXWlAF99nL4T5H_6Mmx2Q4bZgZxlAOsciDUg8mqRVqiicsdAn9o8_qpnxwX6bONXxoFzYGObIEfDAyEOcB0tSSCdNBZKtr-_batg_YoekXlVNUSrl7FSNMXaCydWACIyBvFwstNPIZNIMELqOcI_ziSRNScsOur2y7GrQGQ4O0ZH66JwbXfPKZolLaw5ZXz2_Nwx3yRXAcHWK5Qw09JK3AwYCWbq63Y5F9rCOcE4rh99eJcueOCQTI"
              />
              <div
                class="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-on-secondary shadow-sm"
              >
                <span class="material-symbols-outlined text-[12px] leading-none">verified</span>
              </div>
            </div>
            <div class="flex items-center gap-1.5 mt-1">
              <h1 class="font-headline-sm text-headline-sm text-primary tracking-tight">
                EduAgenda
              </h1>
              <span
                class="bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm px-2 py-0.5 rounded-full uppercase tracking-wider"
                >SaaS</span
              >
            </div>
            <div
              class="inline-flex items-center gap-1 bg-surface-container px-3 py-1 rounded-full text-on-surface-variant font-label-md text-label-md"
            >
              <span class="material-symbols-outlined text-[14px]">domain</span>
              <span>Portal Institucional</span>
            </div>
          </header>

          <!-- Main Login Card -->
          <section
            class="bg-surface-container-lowest rounded-2xl shadow-sm p-space-lg flex flex-col gap-space-md"
          >
            <!-- Tenant Selector / Identified Institution -->
            <div class="flex flex-col gap-1.5">
              <label
                class="font-label-md text-label-md text-on-surface-variant flex items-center justify-between"
                for="tenant-input"
              >
                <span>Código de Institución o Subdominio</span>
                <button
                  class="text-primary font-label-sm text-label-sm hover:underline flex items-center gap-0.5"
                  type="button"
                  @click="toggleTenant"
                >
                  <span class="material-symbols-outlined text-[13px]">{{
                    isEditingTenant ? 'check' : 'swap_horiz'
                  }}</span>
                  {{ isEditingTenant ? 'Listo' : 'Cambiar' }}
                </button>
              </label>

              <!-- Active Verified Tenant Badge / Selector -->
              <div
                v-show="!isEditingTenant"
                class="bg-surface-container-low rounded-xl p-2.5 flex items-center justify-between transition-all duration-200"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <div
                    class="w-8 h-8 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center flex-shrink-0"
                  >
                    <span class="material-symbols-outlined text-[18px]">school</span>
                  </div>
                  <div class="flex flex-col min-w-0 text-left">
                    <span class="font-title-sm text-title-sm text-on-surface truncate">{{
                      tenantName
                    }}</span>
                    <span class="font-body-sm text-body-sm text-on-surface-variant truncate">{{
                      tenantDomain
                    }}</span>
                  </div>
                </div>
                <span
                  class="material-symbols-outlined text-secondary text-[20px] flex-shrink-0"
                  style="font-variation-settings: 'FILL' 1"
                  >check_circle</span
                >
              </div>

              <!-- Input view when user wants to re-type domain -->
              <div v-show="isEditingTenant" class="relative">
                <div
                  class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-outline"
                >
                  <span class="material-symbols-outlined text-[18px]">link</span>
                </div>
                <input
                  id="tenant-input"
                  v-model="tenantInput"
                  class="w-full bg-surface-container-lowest text-on-surface font-body-md text-body-md pl-9 pr-3 py-2.5 rounded-xl outline-none transition-all inset-shadow-2xs"
                  placeholder="subdominio.eduagenda.app"
                  type="text"
                  @keyup.enter="finishTenantEdit"
                />
              </div>
            </div>

            <!-- Segmented Role Picker -->
            <div class="flex flex-col gap-1.5">
              <span class="font-label-md text-label-md text-on-surface-variant"
                >Perfil de Acceso</span
              >
              <div class="bg-surface-container p-1 rounded-xl flex relative select-none">
                <button
                  class="flex-1 py-2 px-2.5 rounded-lg font-label-md text-label-md transition-all duration-200 flex items-center justify-center gap-1.5"
                  :class="
                    role === 'staff'
                      ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  "
                  role="tab"
                  type="button"
                  :aria-selected="role === 'staff'"
                  @click="selectRole('staff')"
                >
                  <span class="material-symbols-outlined text-[16px]">badge</span>
                  <span class="truncate">Administrativo / Docente</span>
                </button>
                <button
                  class="flex-1 py-2 px-2.5 rounded-lg font-label-md text-label-md transition-all duration-200 flex items-center justify-center gap-1.5"
                  :class="
                    role === 'parent'
                      ? 'bg-surface-container-lowest text-primary shadow-sm font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  "
                  role="tab"
                  type="button"
                  :aria-selected="role === 'parent'"
                  @click="selectRole('parent')"
                >
                  <span class="material-symbols-outlined text-[16px]">family_restroom</span>
                  <span class="truncate">Padre / Tutor</span>
                </button>
              </div>
            </div>

            <!-- Form Inputs -->
            <form class="flex flex-col gap-space-md" @submit.prevent="handleLogin">
              <!-- User/Email input -->
              <div class="flex flex-col gap-1">
                <label class="font-label-md text-label-md text-on-surface" for="username"
                  >Correo Institucional o Usuario</label
                >
                <div class="relative flex items-center">
                  <span
                    class="material-symbols-outlined absolute left-3.5 text-outline text-[20px] pointer-events-none"
                    >alternate_email</span
                  >
                  <input
                    id="username"
                    v-model="username"
                    name="username"
                    :placeholder="usernamePlaceholder"
                    required
                    class="w-full pl-11 pr-3.5 py-3 rounded-2xl bg-surface-container-lowest text-on-surface font-body-md text-body-md outline-none shadow-sm focus:bg-surface-container-low transition-colors"
                    type="text"
                  />
                </div>
              </div>

              <!-- Password input -->
              <div class="flex flex-col gap-1">
                <label class="font-label-md text-label-md text-on-surface" for="password"
                  >Contraseña</label
                >
                <div class="relative flex items-center">
                  <span
                    class="material-symbols-outlined absolute left-3.5 text-outline text-[20px] pointer-events-none"
                    >lock</span
                  >
                  <input
                    id="password"
                    v-model="password"
                    name="password"
                    placeholder="••••••••••••"
                    required
                    class="w-full pl-11 pr-11 py-3 rounded-2xl bg-surface-container-lowest text-on-surface font-body-md text-body-md outline-none shadow-sm focus:bg-surface-container-low transition-colors"
                    :type="showPassword ? 'text' : 'password'"
                  />
                  <button
                    class="absolute right-3 p-1.5 rounded-full text-outline hover:text-on-surface transition-colors flex items-center justify-center"
                    :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                    type="button"
                    @click="showPassword = !showPassword"
                  >
                    <span class="material-symbols-outlined text-[20px]">{{
                      showPassword ? 'visibility_off' : 'visibility'
                    }}</span>
                  </button>
                </div>
              </div>

              <!-- Auxiliary controls: Remember me & Forgot Password -->
              <div class="flex items-center justify-between pt-0.5">
                <label class="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    id="remember"
                    v-model="remember"
                    name="remember"
                    class="w-4 h-4 rounded text-primary focus:ring-0 cursor-pointer accent-primary"
                    type="checkbox"
                  />
                  <span class="font-label-md text-label-md text-on-surface-variant"
                    >Recordarme</span
                  >
                </label>
                <a
                  class="font-label-md text-label-md text-primary font-semibold hover:underline"
                  href="#recuperar-clave"
                >
                  ¿Olvidaste tu contraseña?
                </a>
              </div>

              <!-- Submit Button -->
              <button
                class="w-full py-3.5 px-4 mt-1 bg-primary text-on-primary rounded-2xl font-label-lg text-label-lg font-semibold flex items-center justify-center gap-2 shadow-md hover:bg-primary-container active:scale-[0.99] transition-all"
                type="submit"
                :disabled="loginStatus !== 'idle'"
              >
                <span v-if="loginStatus === 'idle'">Iniciar Sesión</span>
                <span v-else-if="loginStatus === 'loading'">Iniciando...</span>
                <span v-else>Bienvenido</span>
                <span
                  class="material-symbols-outlined text-[18px]"
                  :class="{ 'animate-spin': loginStatus === 'loading' }"
                >
                  {{
                    loginStatus === 'idle'
                      ? 'arrow_forward'
                      : loginStatus === 'loading'
                        ? 'progress_activity'
                        : 'check'
                  }}
                </span>
              </button>
            </form>

            <!-- Biometric Option Divider & Button -->
            <div class="flex flex-col gap-space-sm pt-1">
              <div class="flex items-center gap-3">
                <div class="flex-1 h-px bg-surface-container-high"></div>
                <span class="font-label-sm text-label-sm text-outline uppercase tracking-wider"
                  >o acceso rápido</span
                >
                <div class="flex-1 h-px bg-surface-container-high"></div>
              </div>
              <button
                class="w-full py-3 px-4 rounded-2xl bg-surface-container-low text-primary hover:bg-surface-container font-label-md text-label-md font-semibold flex items-center justify-center gap-2.5 transition-all active:scale-[0.99]"
                type="button"
                :disabled="biometricStatus !== 'idle'"
                @click="handleBiometric"
              >
                <span
                  class="material-symbols-outlined text-[22px]"
                  :class="{
                    'text-secondary': biometricStatus !== 'loading',
                    'animate-spin': biometricStatus === 'loading',
                  }"
                >
                  {{
                    biometricStatus === 'idle'
                      ? 'fingerprint'
                      : biometricStatus === 'loading'
                        ? 'sync'
                        : 'check_circle'
                  }}
                </span>
                <span v-if="biometricStatus === 'idle'">Acceder con Huella / Face ID</span>
                <span v-else-if="biometricStatus === 'loading'"
                  >Autenticando datos biométricos...</span
                >
                <span v-else>Acceso concedido</span>
              </button>
            </div>
          </section>

          <!-- Contextual Assistance Card (School Support Micro-Widget) -->
          <div
            class="bg-surface-container-low rounded-2xl p-space-md flex items-center justify-between gap-3 shadow-xs"
          >
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center flex-shrink-0"
              >
                <span class="material-symbols-outlined text-[18px]">support_agent</span>
              </div>
              <div class="flex flex-col min-w-0">
                <span class="font-title-sm text-title-sm text-on-surface truncate"
                  >Mesa de Ayuda del Colegio</span
                >
                <span class="font-body-sm text-body-sm text-on-surface-variant truncate">{{
                  supportEmail
                }}</span>
              </div>
            </div>
            <button
              class="text-primary font-label-md text-label-md font-semibold hover:underline flex-shrink-0 px-2 py-1 rounded-lg bg-surface-container-lowest shadow-xs"
              type="button"
              @click="contactSupport"
            >
              Contactar
            </button>
          </div>

          <!-- Security Footnote & SaaS Architecture Meta -->
          <footer
            class="flex flex-col items-center justify-center text-center gap-1.5 pb-space-lg text-on-surface-variant"
          >
            <div class="flex items-center gap-1.5 font-label-sm text-label-sm">
              <span class="material-symbols-outlined text-[14px] text-secondary">encrypted</span>
              <span>Plataforma SaaS Multitenant Segura</span>
              <span>•</span>
              <span>v2.4</span>
            </div>
            <div class="flex items-center gap-3 font-label-sm text-label-sm">
              <a class="hover:underline text-primary" href="#ayuda">Ayuda y Soporte</a>
              <span>•</span>
              <a class="hover:underline" href="#privacidad">Privacidad Institucional</a>
            </div>
          </footer>
        </div>
      </div>
    </main>
  </div>
</template>
