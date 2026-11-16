<script setup lang="ts">
import { useRoute } from 'vue-router'

defineProps<{
  collapsed: boolean
  mobileOpen: boolean
}>()

const emit = defineEmits<{
  toggle: []
  close: []
}>()

const route = useRoute()

const navItems = [
  {
    label: 'Dashboard / Métricas',
    icon: 'dashboard',
    to: '/dashboard',
  },
  {
    label: 'Instituciones Educativas',
    icon: 'corporate_fare',
    to: '/instituciones',
  },
  {
    label: 'Gestión de cobros',
    icon: 'receipt_long',
    to: '/cobros',
  },
]

const isActive = (to: string) =>
  route.path === to || (to !== '/dashboard' && route.path.startsWith(to))
</script>

<template>
  <div
    v-if="mobileOpen"
    class="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-sm lg:hidden"
    @click="emit('close')"
  ></div>

  <aside
    class="fixed inset-y-0 left-0 z-50 flex flex-col bg-surface-container-lowest border-r border-surface-container shadow-[0_1px_12px_rgba(11,28,48,0.06)] transition-all duration-300"
    :class="[
      collapsed ? 'lg:w-20' : 'lg:w-72',
      mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      'w-72',
    ]"
  >
    <div
      class="flex h-16 items-center border-b border-surface-container px-4"
      :class="collapsed ? 'lg:justify-center' : 'justify-between'"
    >
      <div class="flex min-w-0 items-center gap-3">
        <div
          class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary text-on-primary"
        >
          <span class="material-symbols-outlined text-[22px]">school</span>
        </div>
        <div v-if="!collapsed" class="hidden min-w-0 flex-col lg:flex">
          <span class="truncate font-title-md text-title-md leading-tight text-primary">
            EduAgenda
          </span>
          <span class="truncate font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
            Superadmin OS
          </span>
        </div>
      </div>
      <button
        class="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
        type="button"
        :aria-label="collapsed ? 'Expandir menú' : 'Colapsar menú'"
        @click="emit('toggle')"
      >
        <span class="material-symbols-outlined text-[20px]">
          {{ collapsed ? 'dock_to_right' : 'dock_to_left' }}
        </span>
      </button>
      <button
        class="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high lg:hidden"
        type="button"
        aria-label="Cerrar menú"
        @click="emit('close')"
      >
        <span class="material-symbols-outlined text-[20px]">close</span>
      </button>
    </div>

    <div v-if="!collapsed" class="mx-4 mt-4 hidden rounded-xl bg-surface-container-low px-3 py-2 lg:block">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="h-2 w-2 rounded-full bg-secondary"></span>
          <span class="font-label-sm text-label-sm font-semibold text-on-surface">
            Multi-Tenant Hub
          </span>
        </div>
        <span class="rounded-full bg-surface-container px-2 py-0.5 font-label-sm text-[9px] font-bold uppercase text-on-surface-variant">
          Global
        </span>
      </div>
    </div>

    <nav class="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        :title="item.label"
        class="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all"
        :class="
          isActive(item.to)
            ? 'bg-primary-container text-on-primary-container font-semibold'
            : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
        "
        @click="emit('close')"
      >
        <span class="material-symbols-outlined flex-shrink-0 text-[21px]">{{ item.icon }}</span>
        <span v-if="!collapsed" class="truncate font-title-sm text-title-sm">{{ item.label }}</span>
      </router-link>
    </nav>

    <div class="border-t border-surface-container p-4">
      <div
        class="flex items-center gap-2 rounded-lg bg-surface-container-low px-3 py-2 text-on-surface-variant"
        :class="collapsed ? 'justify-center px-0' : ''"
      >
        <span class="material-symbols-outlined text-[18px] text-primary">verified_user</span>
        <div v-if="!collapsed" class="flex min-w-0 flex-col">
          <span class="font-label-sm text-[10px] font-semibold text-on-surface">Consola de plataforma</span>
          <span class="font-label-sm text-[9px]">Acceso restringido</span>
        </div>
      </div>
    </div>
  </aside>
</template>
