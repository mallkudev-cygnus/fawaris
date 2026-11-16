<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    status: string
    label?: string
    dot?: boolean
  }>(),
  { label: '', dot: true },
)

const MAP: Record<string, { label: string; classes: string; dot: string }> = {
  active: {
    label: 'Activo',
    classes: 'bg-secondary-container/60 text-on-secondary-container',
    dot: 'bg-secondary',
  },
  trial: {
    label: 'Trial',
    classes: 'bg-primary-fixed text-primary',
    dot: 'bg-primary',
  },
  grace: {
    label: 'En gracia',
    classes: 'bg-[#fef3c7] text-[#92400e]',
    dot: 'bg-[#d97706]',
  },
  suspended: {
    label: 'Suspendido',
    classes: 'bg-error-container text-on-error-container',
    dot: 'bg-error',
  },
  paid: {
    label: 'Pagado',
    classes: 'bg-secondary-container/60 text-on-secondary-container',
    dot: 'bg-secondary',
  },
  pending: {
    label: 'Pendiente',
    classes: 'bg-[#fef3c7] text-[#92400e]',
    dot: 'bg-[#d97706]',
  },
  overdue: {
    label: 'Vencido',
    classes: 'bg-error-container text-on-error-container',
    dot: 'bg-error',
  },
  inactive: {
    label: 'Inactivo',
    classes: 'bg-surface-container text-on-surface-variant',
    dot: 'bg-outline',
  },
  inactive_user: {
    label: 'Inactivo',
    classes: 'bg-surface-container text-on-surface-variant',
    dot: 'bg-outline',
  },
}

const config = computed(
  () =>
    MAP[props.status] ?? {
      label: props.label || props.status,
      classes: 'bg-surface-container text-on-surface-variant',
      dot: 'bg-outline',
    },
)
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-label-sm text-[10px] font-bold"
    :class="config.classes"
  >
    <span v-if="dot" class="h-1.5 w-1.5 rounded-full" :class="config.dot"></span>
    {{ label || config.label }}
  </span>
</template>
