<script setup lang="ts">
import { formatPercent } from '@/shared/utils/format'

withDefaults(
  defineProps<{
    label: string
    value: string
    icon: string
    caption?: string
    badge?: string
    tone?: 'primary' | 'secondary' | 'tertiary' | 'error'
    progress?: number | null
    trend?: number | null
    detail?: string
  }>(),
  {
    caption: '',
    badge: '',
    tone: 'primary',
    progress: null,
    trend: null,
    detail: '',
  },
)

const toneClasses = {
  primary: {
    iconBg: 'bg-primary-fixed text-primary',
    accent: 'bg-primary',
    value: 'text-on-surface',
  },
  secondary: {
    iconBg: 'bg-secondary-fixed text-secondary',
    accent: 'bg-secondary',
    value: 'text-secondary',
  },
  tertiary: {
    iconBg: 'bg-surface-container-high text-primary',
    accent: 'bg-primary-container',
    value: 'text-on-surface',
  },
  error: {
    iconBg: 'bg-error-container text-on-error-container',
    accent: 'bg-error',
    value: 'text-error',
  },
}
</script>

<template>
  <article class="flex min-h-[190px] flex-col rounded-2xl border border-surface-container/60 bg-surface-container-lowest p-5 shadow-sm">
    <div class="flex items-start justify-between gap-3">
      <span class="font-label-sm text-label-sm font-semibold uppercase tracking-wide text-on-surface-variant">
        {{ label }}
      </span>
      <span
        class="flex h-9 w-9 items-center justify-center rounded-xl"
        :class="toneClasses[tone].iconBg"
      >
        <span class="material-symbols-outlined text-[20px]">{{ icon }}</span>
      </span>
    </div>

    <div class="mt-4 flex flex-wrap items-baseline gap-2">
      <span class="font-headline-lg text-headline-lg leading-none tracking-tight" :class="toneClasses[tone].value">
        {{ value }}
      </span>
      <span
        v-if="trend !== null && trend !== 0"
        class="rounded-full px-2 py-0.5 font-label-sm text-[10px] font-bold"
        :class="
          trend >= 0
            ? 'bg-secondary-container/60 text-secondary'
            : 'bg-error-container text-on-error-container'
        "
      >
        {{ formatPercent(trend) }}
      </span>
      <span v-if="badge" class="rounded-full bg-surface-container px-2 py-0.5 font-label-sm text-[10px] font-bold text-on-surface-variant">
        {{ badge }}
      </span>
    </div>

    <p v-if="caption" class="mt-2 font-body-sm text-body-sm text-on-surface-variant">{{ caption }}</p>
    <p v-if="detail" class="mt-1 font-label-sm text-label-sm text-on-surface-variant">{{ detail }}</p>

    <div v-if="progress !== null" class="mt-auto pt-4">
      <div class="h-2 overflow-hidden rounded-full bg-surface-container">
        <div
          class="h-full rounded-full transition-all"
          :class="toneClasses[tone].accent"
          :style="{ width: `${Math.min(100, Math.max(0, progress))}%` }"
        ></div>
      </div>
    </div>
  </article>
</template>
