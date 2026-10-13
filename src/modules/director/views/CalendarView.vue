<script setup lang="ts">
import Calendar from '../../common/widgets/Calendar.vue'

const nuevoEvento = () => {
  // TODO: abrir el formulario de creación de evento.
}
</script>

<template>
  <div class="flex flex-col w-full">
    <Calendar />

    <!-- Botón flotante de acción (FAB) -->
    <div class="fixed bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] right-4 z-30">
      <button
        aria-label="Crear nuevo evento en calendario"
        class="flex items-center gap-2 bg-primary hover:bg-primary-container text-on-primary px-4 py-3 rounded-2xl shadow-[0_8px_20px_rgba(0,35,111,0.35)] active:scale-95 transition-all"
        type="button"
        @click="nuevoEvento"
      >
        <span class="material-symbols-outlined text-[22px]">add</span>
        <span class="text-label-lg font-label-lg font-bold">Nuevo Evento</span>
      </button>
    </div>
  </div>
</template>
