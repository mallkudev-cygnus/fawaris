<script setup lang="ts">
import { useToast } from '@/stores/toast'

const { toasts, dismiss } = useToast()
</script>

<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2">
      <TransitionGroup
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="translate-y-3 opacity-0"
        enter-to-class="translate-y-0 opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="translate-y-0 opacity-100"
        leave-to-class="translate-y-3 opacity-0"
      >
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3 shadow-xl"
          :class="
            toast.tone === 'error'
              ? 'bg-error-container text-on-error-container'
              : toast.tone === 'info'
                ? 'bg-surface-container-high text-on-surface'
                : 'bg-inverse-surface text-inverse-on-surface'
          "
        >
          <span
            class="material-symbols-outlined text-[20px]"
            :class="toast.tone === 'success' ? 'text-secondary-fixed' : ''"
          >
            {{ toast.icon }}
          </span>
          <p class="flex-1 font-body-sm text-body-sm font-medium leading-snug">{{ toast.message }}</p>
          <button
            class="rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
            type="button"
            aria-label="Cerrar notificación"
            @click="dismiss(toast.id)"
          >
            <span class="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>
