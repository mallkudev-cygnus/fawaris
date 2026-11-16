<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

export interface ExportOption {
  key: string
  label: string
  icon: string
  description?: string
}

withDefaults(
  defineProps<{
    label?: string
    options: ExportOption[]
    disabled?: boolean
  }>(),
  { label: 'Exportar', disabled: false },
)

const emit = defineEmits<{
  export: [key: string]
}>()

const open = ref(false)
const box = ref<HTMLElement | null>(null)

const choose = (key: string) => {
  open.value = false
  emit('export', key)
}

const onPointerDown = (event: PointerEvent) => {
  if (!box.value?.contains(event.target as Node)) open.value = false
}

onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown))
</script>

<template>
  <div ref="box" class="relative">
    <button
      class="inline-flex h-10 items-center gap-2 rounded-lg border border-surface-container bg-surface-container-lowest px-3 font-label-md text-label-md font-semibold text-primary shadow-sm transition-colors hover:bg-surface-container-low disabled:cursor-not-allowed disabled:opacity-50"
      type="button"
      :disabled="disabled"
      @click="open = !open"
    >
      <span class="material-symbols-outlined text-[19px]">download</span>
      {{ label }}
      <span class="material-symbols-outlined text-[17px] transition-transform" :class="open ? 'rotate-180' : ''">
        expand_more
      </span>
    </button>
    <div
      v-if="open"
      class="absolute right-0 top-12 z-20 w-64 overflow-hidden rounded-xl border border-surface-container bg-surface-container-lowest py-1 shadow-xl"
    >
      <button
        v-for="option in options"
        :key="option.key"
        class="flex w-full items-start gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-container-low"
        type="button"
        @click="choose(option.key)"
      >
        <span class="mt-0.5 text-primary">
          <span class="material-symbols-outlined text-[19px]">{{ option.icon }}</span>
        </span>
        <span class="min-w-0">
          <span class="block font-label-md text-label-md font-semibold text-on-surface">{{ option.label }}</span>
          <span v-if="option.description" class="block font-body-sm text-[11px] text-on-surface-variant">
            {{ option.description }}
          </span>
        </span>
      </button>
    </div>
  </div>
</template>
