<script setup lang="ts">
import { computed } from 'vue'

type ColorPreset = 'primary' | 'secondary' | 'tertiary' | 'neutral' | 'danger'

interface Props {
  /** Nombre del icono de Material Symbols */
  icon: string
  /** Título de la tarjeta */
  title: string
  /** Descripción breve */
  description: string
  /** Ruta de destino del enlace */
  to: string
  /** Texto del badge superior (opcional) */
  pill?: string
  /** Preset de color de la tarjeta */
  color?: ColorPreset
}

const props = withDefaults(defineProps<Props>(), {
  pill: '',
  color: 'primary',
})

interface Theme {
  iconBg: string
  iconColor: string
  iconHover: string
  pillBg: string
  pillText: string
  accent: string
  accentHover: string
  titleHover: string
}

const THEMES: Record<ColorPreset, Theme> = {
  primary: {
    iconBg: 'bg-primary-fixed',
    iconColor: 'text-primary',
    iconHover: 'group-hover:bg-primary group-hover:text-on-primary',
    pillBg: 'bg-primary-container',
    pillText: 'text-on-primary-container',
    accent: 'bg-primary/20',
    accentHover: 'group-hover:bg-primary',
    titleHover: 'group-hover:text-primary',
  },
  secondary: {
    iconBg: 'bg-secondary-fixed',
    iconColor: 'text-secondary',
    iconHover: 'group-hover:bg-secondary group-hover:text-on-secondary',
    pillBg: 'bg-secondary-container',
    pillText: 'text-on-secondary-container',
    accent: 'bg-secondary/20',
    accentHover: 'group-hover:bg-secondary',
    titleHover: 'group-hover:text-secondary',
  },
  tertiary: {
    iconBg: 'bg-tertiary-fixed',
    iconColor: 'text-tertiary',
    iconHover: 'group-hover:bg-tertiary group-hover:text-on-tertiary',
    pillBg: 'bg-error-container',
    pillText: 'text-on-error-container',
    accent: 'bg-tertiary/20',
    accentHover: 'group-hover:bg-tertiary',
    titleHover: 'group-hover:text-tertiary',
  },
  neutral: {
    iconBg: 'bg-surface-container-high',
    iconColor: 'text-primary',
    iconHover: 'group-hover:bg-primary group-hover:text-on-primary',
    pillBg: 'bg-surface-variant',
    pillText: 'text-on-surface-variant',
    accent: 'bg-surface-tint/20',
    accentHover: 'group-hover:bg-surface-tint',
    titleHover: 'group-hover:text-primary',
  },
  danger: {
    iconBg: 'bg-surface-variant',
    iconColor: 'text-on-surface-variant',
    iconHover: 'group-hover:bg-primary-container group-hover:text-on-primary',
    pillBg: 'bg-error-container',
    pillText: 'text-on-error-container',
    accent: 'bg-outline-variant/30',
    accentHover: 'group-hover:bg-primary',
    titleHover: 'group-hover:text-primary',
  },
}

const theme = computed<Theme>(() => THEMES[props.color])
</script>

<template>
  <router-link
    :to="to"
    class="group bg-surface-container-lowest rounded-xl p-space-md shadow-sm hover:shadow-md transition-all active:scale-[0.98] flex flex-col justify-between relative overflow-hidden min-h-[148px]"
  >
    <div class="flex items-start justify-between">
      <div
        class="w-11 h-11 rounded-xl flex items-center justify-center transition-colors"
        :class="[theme.iconBg, theme.iconColor, theme.iconHover]"
      >
        <span class="material-symbols-outlined text-[24px]">{{ icon }}</span>
      </div>
      <span
        v-if="pill"
        class="px-2 py-0.5 rounded-full text-label-sm font-label-sm font-semibold tracking-tight"
        :class="[theme.pillBg, theme.pillText]"
      >
        {{ pill }}
      </span>
    </div>

    <div class="mt-space-sm flex flex-col">
      <h3
        class="text-title-sm font-title-sm text-on-surface font-bold transition-colors leading-snug"
        :class="theme.titleHover"
      >
        {{ title }}
      </h3>
      <p class="text-body-sm font-body-sm text-on-surface-variant line-clamp-1 mt-0.5">
        {{ description }}
      </p>
    </div>

    <div
      class="absolute bottom-0 left-0 right-0 h-1 transition-colors"
      :class="[theme.accent, theme.accentHover]"
    ></div>
  </router-link>
</template>
