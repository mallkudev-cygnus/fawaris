<script lang="ts">
import type { InjectionKey } from 'vue'

/** Clave para que las vistas hijas puedan abrir el menú lateral. */
export const OPEN_DRAWER_KEY: InjectionKey<() => void> = Symbol('director:open-drawer')
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref } from 'vue'
import { useRoute } from 'vue-router'

interface NavItem {
  label: string
  icon: string
  to: string
  badge?: string
  fab?: boolean
}

interface ProfileItem {
  label: string
  icon: string
  to: string
}

interface Notification {
  id: number
  icon: string
  iconBg: string
  iconColor: string
  title: string
  description: string
  time: string
  read: boolean
}

// Recursos de marca
const schoolLogo =
  'https://lh3.googleusercontent.com/aida/AEtjO1WXWlAF99nL4T5H_6Mmx2Q4bZgZxlAOsciDUg8mqRVqiicsdAn9o8_qpnxwX6bONXxoFzYGObIEfDAyEOcB0tSSCdNBZKtr-_batg_YoekXlVNUSrl7FSNMXaCydWACIyBvFwstNPIZNIMELqOcI_ziSRNScsOur2y7GrQGQ4O0ZH66JwbXfPKZolLaw5ZXz2_Nwx3yRXAcHWK5Qw09JK3AwYCWbq63Y5F9rCOcE4rh99eJcueOCQTI'
const profilePhoto =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDz1e-RS04PC0bevLW9S0L-7qkI5NJGbvzSnsZnyd-WsolW64IFDlaqr4CH2LKzZN-dt4KUVIX4xkU1vQ4ZC_RjLdmwoiWopOeRwT-zMpkbXABxB16Hjv0Xo15jT0NZRUww_k1D9PjlerYONnBn_fKAeodrBFb3x0ROTkr5U0M42DT96Ils02t013VD2XZP9EbGrEGuylBu2HjmrerLBJ2lSoTxJ-8TAwxle--v2CN2c38r1Rkr1w'

// Estado del drawer y popovers
const isDrawerOpen = ref(false)
const isNotificationsOpen = ref(false)
const isProfileOpen = ref(false)

const closeMenus = () => {
  isNotificationsOpen.value = false
  isProfileOpen.value = false
}

const openDrawer = () => {
  closeMenus()
  isDrawerOpen.value = true
}

const closeDrawer = () => {
  isDrawerOpen.value = false
}

const toggleNotifications = () => {
  const next = !isNotificationsOpen.value
  closeMenus()
  isNotificationsOpen.value = next
}

const toggleProfile = () => {
  const next = !isProfileOpen.value
  closeMenus()
  isProfileOpen.value = next
}

provide(OPEN_DRAWER_KEY, openDrawer)

// Notificaciones
const notifications = ref<Notification[]>([
  {
    id: 1,
    icon: 'campaign',
    iconBg: 'bg-error-container',
    iconColor: 'text-on-error-container',
    title: 'Circular de Dirección',
    description: 'Suspensión de clases presenciales el día viernes por jornada pedagógica docente.',
    time: 'Hace 10 min',
    read: false,
  },
  {
    id: 2,
    icon: 'receipt_long',
    iconBg: 'bg-secondary-container',
    iconColor: 'text-on-secondary-container',
    title: 'Comprobante de pago emitido',
    description:
      'Recibo #4829 correspondiente a pensión Octubre - Alumno: Mateo Gómez (3° Primaria).',
    time: 'Hace 45 min',
    read: false,
  },
  {
    id: 3,
    icon: 'badge',
    iconBg: 'bg-primary-fixed',
    iconColor: 'text-primary',
    title: 'Solicitud de permiso docente',
    description: 'Prof. Alberto Vega solicita suplencia para Matemática en 5to Grado B.',
    time: 'Hace 2 h',
    read: false,
  },
  {
    id: 4,
    icon: 'event_available',
    iconBg: 'bg-surface-variant',
    iconColor: 'text-on-surface-variant',
    title: 'Calendario de Evaluaciones',
    description: 'Se han publicado las fechas del II Examen Bimestral en el módulo Agenda.',
    time: 'Ayer, 16:30',
    read: true,
  },
])

const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length)
const allRead = computed(() => unreadCount.value === 0)

const markAllRead = () => {
  notifications.value.forEach((n) => {
    n.read = true
  })
}

// Navegación
const drawerNav: NavItem[] = [
  { label: 'Inicio', icon: 'dashboard', to: '/director' },
  { label: 'Gestión de alumnos', icon: 'school', to: '/director/alumnos' },
  { label: 'Gestión de docentes', icon: 'badge', to: '/director/docentes' },
  {
    label: 'Gestión de conceptos de pago',
    icon: 'receipt_long',
    to: '/director/conceptos-pago',
  },
  { label: 'Registro de pagos', icon: 'payments', to: '/director/registro-pagos' },
  { label: 'Mensajes', icon: 'mail', to: '/director/mensajes', badge: '5' },
  { label: 'Calendario', icon: 'calendar_month', to: '/director/calendario' },
]

const drawerSetting: NavItem = {
  label: 'Configuración del tenant',
  icon: 'tune',
  to: '/director/configuracion',
}

const bottomNav: NavItem[] = [
  { label: 'Inicio', icon: 'home', to: '/director' },
  { label: 'Pagos', icon: 'payments', to: '/director/registro-pagos' },
  { label: 'Agenda', icon: 'calendar_month', to: '/director/calendario', fab: true },
  { label: 'Alumnos', icon: 'school', to: '/director/alumnos' },
  { label: 'Mensajes', icon: 'chat_bubble', to: '/director/mensajes' },
]

const profileMenu: ProfileItem[] = [
  { label: 'Mi Perfil', icon: 'account_circle', to: '/director/perfil' },
  { label: 'Configuración de Cuenta', icon: 'settings', to: '/director/cuenta' },
  { label: 'Cambiar de Sede / Institución', icon: 'swap_horiz', to: '/director/cambiar-sede' },
  { label: 'Centro de Ayuda y Soporte', icon: 'help', to: '/director/ayuda' },
]

const route = useRoute()
const isActive = (to: string) => route.path === to

// Cierre al hacer clic fuera / Escape
const notifMenuRef = ref<HTMLElement | null>(null)
const notifBtnRef = ref<HTMLElement | null>(null)
const profileMenuRef = ref<HTMLElement | null>(null)
const profileBtnRef = ref<HTMLElement | null>(null)

const onPointerDown = (event: PointerEvent) => {
  const target = event.target as Node
  if (
    isNotificationsOpen.value &&
    !notifMenuRef.value?.contains(target) &&
    !notifBtnRef.value?.contains(target)
  ) {
    isNotificationsOpen.value = false
  }
  if (
    isProfileOpen.value &&
    !profileMenuRef.value?.contains(target) &&
    !profileBtnRef.value?.contains(target)
  ) {
    isProfileOpen.value = false
  }
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape') return
  closeMenus()
  closeDrawer()
}

onMounted(() => {
  document.addEventListener('pointerdown', onPointerDown)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div class="bg-surface text-on-surface antialiased flex flex-col min-h-screen relative">
    <!-- Drawer backdrop -->
    <div
      v-if="isDrawerOpen"
      class="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm transition-opacity duration-300"
      @click="closeDrawer"
    ></div>

    <!-- Menú lateral -->
    <aside
      class="fixed top-0 bottom-0 left-0 z-50 w-80 max-w-[85vw] bg-surface-container-lowest flex flex-col shadow-2xl transition-transform duration-300 ease-out pt-safe pb-safe"
      :class="isDrawerOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <div class="p-space-lg bg-surface-container-low flex flex-col gap-space-sm">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-space-sm">
            <img
              alt="Colegio San Ignacio Logo"
              class="h-9 w-auto object-contain"
              :src="schoolLogo"
            />
            <span
              class="text-label-sm font-label-sm uppercase tracking-wider text-secondary font-bold bg-secondary-container px-space-xs py-0.5 rounded"
              >Ciclo 2025</span
            >
          </div>
          <button
            aria-label="Cerrar menú"
            class="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-variant/40 active:scale-95 transition-all"
            type="button"
            @click="closeDrawer"
          >
            <span class="material-symbols-outlined text-[22px]">close</span>
          </button>
        </div>
        <div class="mt-space-xs">
          <h2 class="text-title-md font-title-md text-on-surface font-bold leading-tight">
            Colegio San Ignacio
          </h2>
          <p class="text-body-sm font-body-sm text-on-surface-variant">
            Sede Principal • Campus Central
          </p>
        </div>
        <router-link
          to="/director/cambiar-sede"
          class="mt-space-xs flex items-center justify-between px-space-md py-2.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors"
          @click="closeDrawer"
        >
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-primary text-[20px]">swap_horiz</span>
            <span class="text-label-md font-label-md font-semibold text-primary"
              >Cambiar institución / Sede</span
            >
          </div>
          <span class="material-symbols-outlined text-[18px] text-on-surface-variant"
            >arrow_forward_ios</span
          >
        </router-link>
      </div>

      <nav class="flex-1 overflow-y-auto px-space-sm py-space-md space-y-1">
        <router-link
          v-for="item in drawerNav"
          :key="item.to"
          :to="item.to"
          class="flex items-center justify-between px-space-md py-space-sm rounded-lg min-h-[44px] transition-colors"
          :class="
            isActive(item.to)
              ? 'bg-surface-container text-primary font-bold'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          "
          @click="closeDrawer"
        >
          <div class="flex items-center gap-space-md">
            <span class="material-symbols-outlined text-[22px]">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </div>
          <span
            v-if="item.badge"
            class="px-2 py-0.5 rounded-full bg-error text-on-error text-label-sm font-label-sm font-bold"
            >{{ item.badge }}</span
          >
        </router-link>

        <div class="my-space-sm border-t border-surface-container"></div>

        <router-link
          :to="drawerSetting.to"
          class="flex items-center gap-space-md px-space-md py-space-sm rounded-lg min-h-[44px] transition-colors"
          :class="
            isActive(drawerSetting.to)
              ? 'bg-surface-container text-primary font-bold'
              : 'text-on-surface-variant hover:bg-surface-container-low'
          "
          @click="closeDrawer"
        >
          <span class="material-symbols-outlined text-[22px]">{{ drawerSetting.icon }}</span>
          <span>{{ drawerSetting.label }}</span>
        </router-link>
      </nav>

      <div class="p-space-md bg-surface-container-lowest">
        <router-link
          to="/login"
          class="flex items-center gap-space-md px-space-md py-space-sm rounded-lg text-error hover:bg-error-container/20 min-h-[44px]"
          @click="closeDrawer"
        >
          <span class="material-symbols-outlined text-[22px]">logout</span>
          <span class="font-semibold">Cerrar sesión</span>
        </router-link>
      </div>
    </aside>

    <!-- Barra superior -->
    <header
      class="fixed top-0 w-full z-40 bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] pt-safe"
    >
      <div class="h-16 px-space-md flex items-center justify-between gap-space-sm">
        <div class="flex items-center gap-space-xs">
          <button
            aria-label="Abrir menú"
            class="w-11 h-11 flex items-center justify-center rounded-lg text-on-surface cursor-pointer hover:bg-surface-container-low active:bg-surface-container"
            type="button"
            @click="openDrawer"
          >
            <span class="material-symbols-outlined text-[24px]">menu</span>
          </button>
          <img alt="Colegio San Ignacio Logo" class="h-8 w-auto object-contain" :src="schoolLogo" />
          <div class="flex flex-col ml-1">
            <span class="text-title-sm font-title-sm text-primary leading-tight font-bold"
              >Colegio San Ignacio</span
            >
            <div class="flex items-center gap-1">
              <span class="inline-block w-1.5 h-1.5 rounded-full bg-secondary"></span>
              <span class="text-label-sm font-label-sm text-on-surface-variant font-medium"
                >Sede Principal</span
              >
            </div>
          </div>
        </div>
        <div class="flex items-center gap-space-xs relative">
          <button
            ref="notifBtnRef"
            aria-label="Notificaciones"
            :aria-expanded="isNotificationsOpen"
            class="relative w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-low active:scale-95 transition-all"
            type="button"
            @click="toggleNotifications"
          >
            <span class="material-symbols-outlined text-[22px]">notifications</span>
            <span
              v-if="!allRead"
              class="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-error border-2 border-surface-container-lowest"
            ></span>
          </button>
          <button
            ref="profileBtnRef"
            aria-label="Menú de usuario"
            :aria-expanded="isProfileOpen"
            class="relative flex items-center justify-center p-0.5 rounded-full hover:ring-2 hover:ring-primary/20 focus:outline-none transition-all active:scale-95 cursor-pointer"
            type="button"
            @click="toggleProfile"
          >
            <img
              alt="Foto de perfil de Lic. Mariana Ruiz"
              class="w-8 h-8 rounded-full object-cover border border-surface-container"
              :src="profilePhoto"
            />
          </button>
        </div>
      </div>
    </header>

    <!-- Popover de notificaciones -->
    <div
      v-show="isNotificationsOpen"
      ref="notifMenuRef"
      aria-label="Menú de notificaciones"
      class="fixed top-16 right-3 left-3 sm:left-auto sm:w-96 z-50 bg-surface-container-lowest rounded-2xl shadow-[0_12px_36px_rgba(11,28,48,0.18)] border border-surface-container flex flex-col overflow-hidden"
      role="dialog"
    >
      <div
        class="px-space-md py-3 bg-surface-container-low/70 border-b border-surface-container flex items-center justify-between"
      >
        <div class="flex items-center gap-2">
          <span class="text-title-sm font-title-sm font-bold text-on-surface">Notificaciones</span>
          <span
            class="px-2 py-0.5 rounded-full text-label-sm font-label-sm tracking-tight transition-all"
            :class="
              allRead
                ? 'bg-surface-variant text-on-surface-variant font-medium'
                : 'bg-error-container text-on-error-container font-bold'
            "
            >{{ unreadCount }} nuevas</span
          >
        </div>
        <button
          :disabled="allRead"
          class="inline-flex items-center gap-1 text-label-sm font-label-sm font-semibold px-2 py-1 rounded-lg transition-colors active:scale-95"
          :class="
            allRead
              ? 'text-secondary'
              : 'text-primary hover:text-primary-container hover:bg-surface-container'
          "
          title="Marcar todas como leídas"
          type="button"
          @click="markAllRead"
        >
          <span class="material-symbols-outlined text-[17px]">{{
            allRead ? 'check_circle' : 'done_all'
          }}</span>
          <span>{{ allRead ? 'Leídas' : 'Marcar leídas' }}</span>
        </button>
      </div>

      <div class="max-h-[340px] overflow-y-auto divide-y divide-surface-container/60">
        <div
          v-for="note in notifications"
          :key="note.id"
          class="p-space-sm hover:bg-surface-container-low/60 transition-colors flex items-start gap-3 cursor-pointer"
          :class="note.read ? 'opacity-75' : 'bg-surface-container-lowest'"
        >
          <div
            class="w-9 h-9 rounded-full flex items-center justify-center shrink-0 mt-0.5"
            :class="[note.iconBg, note.iconColor]"
          >
            <span class="material-symbols-outlined text-[19px]">{{ note.icon }}</span>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between gap-1">
              <h4
                class="text-title-sm font-title-sm text-on-surface truncate"
                :class="note.read ? 'font-semibold' : 'font-bold'"
              >
                {{ note.title }}
              </h4>
              <span v-if="!note.read" class="w-2 h-2 rounded-full bg-error shrink-0"></span>
            </div>
            <p class="text-body-sm font-body-sm text-on-surface-variant line-clamp-2 mt-0.5">
              {{ note.description }}
            </p>
            <span class="text-label-sm font-label-sm text-outline mt-1 block">{{ note.time }}</span>
          </div>
        </div>
      </div>

      <div class="p-2.5 bg-surface-container-lowest border-t border-surface-container text-center">
        <router-link
          to="/director/mensajes"
          class="inline-flex items-center justify-center gap-1 text-label-sm font-label-sm font-bold text-primary hover:text-primary-container py-1 px-3 rounded-lg hover:bg-surface-container/60 transition-colors"
        >
          <span>Ver todas las notificaciones</span>
          <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
        </router-link>
      </div>
    </div>

    <!-- Dropdown de perfil -->
    <div
      v-show="isProfileOpen"
      ref="profileMenuRef"
      aria-label="Menú de cuenta de usuario"
      class="fixed top-16 right-3 z-50 w-72 max-w-[calc(100vw-1.5rem)] bg-surface-container-lowest rounded-2xl shadow-[0_12px_36px_rgba(11,28,48,0.18)] border border-surface-container flex flex-col overflow-hidden"
      role="menu"
    >
      <div
        class="p-space-md bg-surface-container-low/70 border-b border-surface-container flex items-start gap-3"
      >
        <img
          alt="Foto de perfil"
          class="w-10 h-10 rounded-full object-cover shrink-0 border border-surface-container"
          :src="profilePhoto"
        />
        <div class="flex-1 min-w-0">
          <h3 class="text-title-sm font-title-sm font-bold text-on-surface truncate">
            Lic. Mariana Ruiz
          </h3>
          <p
            class="text-label-sm font-label-sm text-secondary font-semibold leading-tight mt-0.5 truncate"
          >
            Directora General • Sede Principal
          </p>
          <p class="text-body-sm font-body-sm text-on-surface-variant truncate mt-0.5">
            mariana.ruiz@sanignacio.edu.pe
          </p>
        </div>
      </div>

      <div class="py-1.5 px-space-xs flex flex-col gap-0.5">
        <router-link
          v-for="item in profileMenu"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 px-space-sm py-2 rounded-lg text-body-md font-body-md text-on-surface hover:bg-surface-container-low transition-colors group"
          role="menuitem"
          @click="closeMenus"
        >
          <span
            class="material-symbols-outlined text-[20px] text-on-surface-variant group-hover:text-primary transition-colors"
            >{{ item.icon }}</span
          >
          <span class="font-medium">{{ item.label }}</span>
        </router-link>
      </div>

      <div class="border-t border-surface-container my-1"></div>

      <div class="px-space-xs pb-1.5">
        <router-link
          to="/login"
          class="flex items-center gap-3 px-space-sm py-2 rounded-lg text-body-md font-body-md text-error hover:bg-error-container/20 transition-colors group"
          role="menuitem"
        >
          <span class="material-symbols-outlined text-[20px] text-error">logout</span>
          <span class="font-semibold">Cerrar Sesión</span>
        </router-link>
      </div>
    </div>

    <!-- Contenido -->
    <main class="flex-1 flex flex-col relative w-full pt-16 pb-20 bg-surface">
      <router-view />
    </main>

    <!-- Barra inferior -->
    <nav
      class="fixed bottom-0 w-full z-40 pb-safe bg-surface-container-lowest/90 backdrop-blur-xl shadow-[0_-2px_10px_rgba(0,0,0,0.03)]"
    >
      <div class="flex justify-around items-center h-16 px-space-xs">
        <router-link
          v-for="item in bottomNav"
          :key="item.to"
          :to="item.to"
          class="flex flex-col items-center justify-center flex-1 h-full transition-colors min-h-[44px]"
          :class="isActive(item.to) ? 'text-primary font-semibold' : 'text-on-surface-variant'"
        >
          <template v-if="item.fab">
            <div
              class="w-10 h-10 -mt-3 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-md"
            >
              <span class="material-symbols-outlined text-[22px]">{{ item.icon }}</span>
            </div>
            <span
              class="text-label-sm font-label-sm mt-0.5"
              :class="isActive(item.to) ? 'font-semibold text-primary' : ''"
              >{{ item.label }}</span
            >
          </template>
          <template v-else>
            <span class="material-symbols-outlined text-[22px]">{{ item.icon }}</span>
            <span class="text-label-sm font-label-sm mt-0.5">{{ item.label }}</span>
          </template>
        </router-link>
      </div>
    </nav>
  </div>
</template>
