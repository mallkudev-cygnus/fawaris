<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  page: number
  totalPages: number
  total: number
  limit: number
  label?: string
}>()

const emit = defineEmits<{
  'update:page': [page: number]
}>()

const from = computed(() =>
  props.total === 0 ? 0 : (props.page - 1) * props.limit + 1,
)
const to = computed(() => Math.min(props.total, props.page * props.limit))

const pages = computed<(number | '...')[]>(() => {
  const total = props.totalPages
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const current = props.page
  const values: (number | '...')[] = [1]
  if (current > 3) values.push('...')
  for (let page = Math.max(2, current - 1); page <= Math.min(total - 1, current + 1); page += 1) {
    values.push(page)
  }
  if (current < total - 2) values.push('...')
  values.push(total)
  return values
})

const go = (page: number) => {
  if (page < 1 || page > props.totalPages || page === props.page) return
  emit('update:page', page)
}
</script>

<template>
  <div class="flex flex-col gap-3 border-t border-surface-container/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
    <p class="font-label-sm text-label-sm text-on-surface-variant">
      {{ label || `Mostrando ${from} a ${to} de ${total}` }}
    </p>
    <div class="flex items-center gap-1">
      <button
        class="flex h-8 items-center gap-1 rounded-lg px-2 font-label-sm text-label-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 enabled:hover:bg-surface-container"
        type="button"
        :disabled="page <= 1"
        @click="go(page - 1)"
      >
        <span class="material-symbols-outlined text-[16px]">chevron_left</span>
        <span class="hidden sm:inline">Anterior</span>
      </button>
      <template v-for="(item, index) in pages" :key="`${item}-${index}`">
        <span v-if="item === '...'" class="px-1 font-label-sm text-label-sm text-on-surface-variant">…</span>
        <button
          v-else
          class="flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 font-label-sm text-label-sm font-semibold transition-colors"
          :class="
            item === page
              ? 'bg-primary text-on-primary'
              : 'text-on-surface-variant hover:bg-surface-container'
          "
          type="button"
          @click="go(item)"
        >
          {{ item }}
        </button>
      </template>
      <button
        class="flex h-8 items-center gap-1 rounded-lg px-2 font-label-sm text-label-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 enabled:hover:bg-surface-container"
        type="button"
        :disabled="page >= totalPages"
        @click="go(page + 1)"
      >
        <span class="hidden sm:inline">Siguiente</span>
        <span class="material-symbols-outlined text-[16px]">chevron_right</span>
      </button>
    </div>
  </div>
</template>
