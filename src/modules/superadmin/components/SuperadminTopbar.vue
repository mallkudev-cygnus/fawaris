<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/modules/auth/stores/auth.store'
import { formatCurrency } from '@/shared/utils/format'
import type { OverviewResponse } from '../types'

const props = defineProps<{
  alerts: OverviewResponse['alerts']
  unreadCount: number
}>()

const emit = defineEmits<{
  openMobile: []
}>()

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const search = ref('')
const searchRef = ref<HTMLInputElement | null>(null)
const notificationsOpen = ref(false)
const profileOpen = ref(false)
const notificationsBox = ref<HTMLElement | null>(null)
const profileBox = ref<HTMLElement | null>(null)

const goSearch = () => {
  const query = search.value.trim()
  if (!query) return
  router.push({ path: '/instituciones', query: { q: query } })
  search.value = ''
}

const logout = async () => {
  await auth.logout()
  router.replace('/login')
}

const onPointerDown = (event: PointerEvent) => {
  const target = event.target as Node
  if (
    notificationsOpen.value &&
    !notificationsBox.value?.contains(target)
  ) {
    notificationsOpen.value = false
  }
  if (profileOpen.value && !profileBox.value?.contains(target)) {
    profileOpen.value = false
  }
}

const onKeydown = (event: KeyboardEvent) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    searchRef.value?.focus()
  }
  if (event.key === 'Escape') {
    notificationsOpen.value = false
    profileOpen.value = false
  }
}

watch(
  () => route.fullPath,
  () => {
    notificationsOpen.value = false
    profileOpen.value = false
  },
)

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
  <header
    class="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-surface-container/70 bg-surface/95 px-4 backdrop-blur-xl lg:px-8"
  >
    <div class="flex min-w-0 flex-1 items-center gap-3">
      <button
        class="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high lg:hidden"
        type="button"
        aria-label="Abrir menú"
        @click="emit('openMobile')"
      >
        <span class="material-symbols-outlined text-[24px]">menu</span>
      </button>
      <div class="relative w-full max-w-xl">
        <span class="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant">
          search
        </span>
        <input
          ref="searchRef"
          v-model="search"
          class="h-10 w-full rounded-lg border border-transparent bg-surface-container-lowest pl-10 pr-16 font-body-sm text-body-sm text-on-surface shadow-sm outline-none transition-all placeholder:text-on-surface-variant focus:border-primary/30 focus:ring-2 focus:ring-primary/15"
          placeholder="Buscar por colegio, subdominio o ID de tenant..."
          type="text"
          @keyup.enter="goSearch"
        />
        <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded bg-surface-container px-1.5 py-0.5 font-mono text-label-sm text-on-surface-variant">
          ⌘K
        </span>
      </div>
    </div>

    <div class="flex items-center gap-1 sm:gap-2">
      <div ref="notificationsBox" class="relative">
        <button
          class="relative flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
          type="button"
          aria-label="Notificaciones"
          @click="notificationsOpen = !notificationsOpen"
        >
          <span class="material-symbols-outlined text-[21px]">notifications</span>
          <span
            v-if="unreadCount > 0"
            class="absolute right-2 top-2 h-2 w-2 rounded-full bg-error ring-2 ring-surface"
          ></span>
        </button>

        <div
          v-if="notificationsOpen"
          class="absolute right-0 top-12 w-80 overflow-hidden rounded-2xl border border-surface-container bg-surface-container-lowest shadow-[0_18px_50px_rgba(11,28,48,0.18)]"
        >
          <div class="flex items-center justify-between border-b border-surface-container bg-surface-container-low/60 px-4 py-3">
            <span class="font-title-sm text-title-sm font-bold">Alertas de cobro</span>
            <span class="rounded-full bg-error-container px-2 py-0.5 font-label-sm text-[10px] font-bold text-on-error-container">
              {{ props.alerts.length }}
            </span>
          </div>
          <div v-if="props.alerts.length === 0" class="px-4 py-6 text-center">
            <span class="material-symbols-outlined text-[28px] text-secondary">check_circle</span>
            <p class="mt-2 font-body-sm text-body-sm text-on-surface-variant">
              No hay instituciones con pagos vencidos.
            </p>
          </div>
          <div v-else class="max-h-80 overflow-y-auto">
            <router-link
              v-for="alert in props.alerts"
              :key="alert.tenantId"
              :to="`/instituciones/${alert.tenantId}`"
              class="flex items-start gap-3 border-b border-surface-container/60 px-4 py-3 transition-colors hover:bg-surface-container-low"
              @click="notificationsOpen = false"
            >
              <span class="mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-error-container text-on-error-container">
                <span class="material-symbols-outlined text-[17px]">warning</span>
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate font-title-sm text-title-sm font-semibold">{{ alert.tenantName }}</p>
                <p class="font-body-sm text-body-sm text-on-surface-variant">
                  {{ formatCurrency(alert.amount) }} · {{ alert.daysOverdue }} días de mora
                </p>
              </div>
            </router-link>
          </div>
          <router-link
            class="flex items-center justify-center gap-1 border-t border-surface-container py-2.5 font-label-sm text-label-sm font-bold text-primary hover:bg-surface-container-low"
            to="/cobros?status=overdue"
            @click="notificationsOpen = false"
          >
            Ver cobros vencidos
            <span class="material-symbols-outlined text-[16px]">arrow_forward</span>
          </router-link>
        </div>
      </div>

      <div ref="profileBox" class="relative">
        <button
          class="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-surface-container-high"
          type="button"
          @click="profileOpen = !profileOpen"
        >
          <span class="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-on-primary">
            <span class="material-symbols-outlined text-[19px]">person</span>
          </span>
          <div class="hidden flex-col text-left lg:flex">
            <span class="max-w-[160px] truncate font-title-sm text-title-sm font-medium leading-none">
              {{ auth.displayName }}
            </span>
            <span class="mt-1 max-w-[160px] truncate font-label-sm text-label-sm leading-none text-on-surface-variant">
              {{ auth.user?.email }}
            </span>
          </div>
          <span class="material-symbols-outlined hidden text-[18px] text-on-surface-variant lg:block">expand_more</span>
        </button>

        <div
          v-if="profileOpen"
          class="absolute right-0 top-12 w-64 overflow-hidden rounded-2xl border border-surface-container bg-surface-container-lowest shadow-[0_18px_50px_rgba(11,28,48,0.18)]"
        >
          <div class="border-b border-surface-container bg-surface-container-low/60 px-4 py-3">
            <p class="font-title-sm text-title-sm font-bold">{{ auth.displayName }}</p>
            <p class="truncate font-body-sm text-body-sm text-on-surface-variant">{{ auth.user?.email }}</p>
            <span class="mt-2 inline-flex rounded-full bg-secondary-container px-2 py-0.5 font-label-sm text-[9px] font-bold uppercase tracking-wide text-on-secondary-container">
              Superadministrador
            </span>
          </div>
          <button
            class="flex w-full items-center gap-2 px-4 py-3 text-left font-body-md text-body-md text-error transition-colors hover:bg-error-container/40"
            type="button"
            @click="logout"
          >
            <span class="material-symbols-outlined text-[20px]">logout</span>
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
