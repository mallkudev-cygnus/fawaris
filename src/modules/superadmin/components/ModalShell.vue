<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    description?: string
    width?: 'md' | 'lg' | 'xl'
  }>(),
  { description: '', width: 'lg' },
)

const emit = defineEmits<{
  close: []
}>()

const widths = {
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

let previousOverflow = ''

const lockScroll = (locked: boolean) => {
  if (locked) {
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = previousOverflow
  }
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.open) emit('close')
}

watch(
  () => props.open,
  (open) => {
    lockScroll(open)
    if (open) document.addEventListener('keydown', onKeydown)
    else document.removeEventListener('keydown', onKeydown)
  },
)

onBeforeUnmount(() => {
  lockScroll(false)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-inverse-surface/45 p-4 backdrop-blur-sm sm:items-center sm:p-6"
        @click.self="emit('close')"
      >
        <div
          class="relative my-auto w-full rounded-2xl border border-surface-container bg-surface-container-lowest shadow-[0_24px_80px_rgba(11,28,48,0.25)]"
          :class="widths[width]"
        >
          <div class="flex items-start justify-between gap-4 border-b border-surface-container px-6 py-4">
            <div>
              <h2 class="font-title-lg text-title-lg font-bold text-on-surface">{{ title }}</h2>
              <p v-if="description" class="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
                {{ description }}
              </p>
            </div>
            <button
              class="flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container"
              type="button"
              aria-label="Cerrar"
              @click="emit('close')"
            >
              <span class="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
          <div class="max-h-[calc(90vh-80px)] overflow-y-auto px-6 py-5">
            <slot />
          </div>
          <div v-if="$slots.footer" class="flex flex-wrap items-center justify-end gap-2 border-t border-surface-container px-6 py-4">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
