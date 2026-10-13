<script setup lang="ts">
import { inject } from 'vue'

import MainViewButton from '../../common/widgets/MainViewButton.vue'
import { OPEN_DRAWER_KEY } from '../layouts/DirectorLayout.vue'

type ColorPreset = 'primary' | 'secondary' | 'tertiary' | 'neutral' | 'danger'

interface ModuleCard {
  icon: string
  title: string
  description: string
  pill: string
  to: string
  color: ColorPreset
}

const modules: ModuleCard[] = [
  {
    icon: 'meeting_room',
    title: 'Aulas y secciones',
    description: 'Grados, turnos y aforos',
    pill: '18 secc.',
    to: '/director/aulas',
    color: 'neutral',
  },
  {
    icon: 'school',
    title: 'Gestión de alumnos',
    description: 'Matrículas y legajos',
    pill: '480 reg.',
    to: '/director/alumnos',
    color: 'primary',
  },
  {
    icon: 'badge',
    title: 'Gestión de docentes',
    description: 'Asignaturas y horarios',
    pill: '32 activos',
    to: '/director/docentes',
    color: 'secondary',
  },
  {
    icon: 'receipt_long',
    title: 'Conceptos de pago',
    description: 'Matrícula, pensiones',
    pill: '14 conceptos',
    to: '/director/conceptos-pago',
    color: 'neutral',
  },
  {
    icon: 'point_of_sale',
    title: 'Registro de pagos',
    description: 'Comprobantes y recibos',
    pill: '8 hoy',
    to: '/director/registro-pagos',
    color: 'tertiary',
  },
  {
    icon: 'mark_chat_unread',
    title: 'Mensajes',
    description: 'Comunicados y avisos',
    pill: '5 sin leer',
    to: '/director/mensajes',
    color: 'danger',
  },
  {
    icon: 'event_available',
    title: 'Calendario',
    description: 'Agenda y eventos escolares',
    pill: 'Exámenes',
    to: '/director/calendario',
    color: 'secondary',
  },
]

const openDrawer = inject(OPEN_DRAWER_KEY, () => {})
</script>

<template>
  <div class="flex flex-col w-full">
    <div class="px-space-md pb-space-lg flex flex-col gap-space-md">
      <!-- Tarjeta de saludo institucional -->
      <section
        class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm relative overflow-hidden"
      >
        <div
          class="pt-space-sm bg-surface-container-low/70 rounded-lg p-space-sm flex flex-col gap-2"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-title-sm font-title-sm text-primary font-bold">
                ¡Hola, Lic. Mariana Ruiz!
              </span>
              <span class="text-title-sm">👋</span>
            </div>
            <button
              class="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-primary-fixed text-on-primary-fixed text-label-sm font-label-sm font-semibold hover:bg-primary-fixed-dim transition-colors active:scale-95 shadow-sm"
              type="button"
              @click="openDrawer"
            >
              <span class="material-symbols-outlined text-[16px]">menu_open</span>
              <span>Menú</span>
            </button>
          </div>

          <!-- Métricas -->
          <div class="grid grid-cols-3 gap-2 text-center pt-1">
            <div
              class="bg-surface-container-lowest rounded-md p-1.5 shadow-sm flex flex-col items-center"
            >
              <span class="text-label-sm font-label-sm text-on-surface-variant leading-none"
                >Alumnos</span
              >
              <span class="text-title-sm font-title-sm text-primary font-bold mt-1">480</span>
              <span class="text-label-sm font-label-sm text-secondary font-medium">Activos</span>
            </div>
            <div
              class="bg-surface-container-lowest rounded-md p-1.5 shadow-sm flex flex-col items-center"
            >
              <span class="text-label-sm font-label-sm text-on-surface-variant leading-none"
                >Avisos</span
              >
              <span class="text-title-sm font-title-sm text-error font-bold mt-1">3</span>
              <span class="text-label-sm font-label-sm text-on-surface-variant font-medium"
                >Pendientes</span
              >
            </div>
            <div
              class="bg-surface-container-lowest rounded-md p-1.5 shadow-sm flex flex-col items-center"
            >
              <span class="text-label-sm font-label-sm text-on-surface-variant leading-none"
                >Cobranza</span
              >
              <span class="text-title-sm font-title-sm text-secondary font-bold mt-1">92%</span>
              <span class="text-label-sm font-label-sm text-on-surface-variant font-medium"
                >Octubre</span
              >
            </div>
          </div>
        </div>
      </section>

      <!-- Título de sección -->
      <div class="flex items-center justify-between px-1">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-primary text-[20px]">grid_view</span>
          <h2 class="text-title-md font-title-md text-on-surface font-bold">Módulos de Gestión</h2>
        </div>
        <span class="text-label-sm font-label-sm text-on-surface-variant">7 Accesos rápidos</span>
      </div>

      <!-- Grid de accesos rápidos -->
      <div class="grid grid-cols-2 gap-space-sm">
        <MainViewButton v-for="mod in modules" :key="mod.to" v-bind="mod" />
      </div>
    </div>
  </div>
</template>
