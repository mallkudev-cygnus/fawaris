<script setup lang="ts">
import { ref } from 'vue'

// Estado reactivo para el menú lateral (drawer)
const isDrawerOpen = ref(false)

const openDrawer = () => {
  isDrawerOpen.value = true
  document.body.style.overflow = 'hidden'
}

const closeDrawer = () => {
  isDrawerOpen.value = false
  document.body.style.overflow = ''
}
</script>

<template>
  <div class="bg-surface font-body-md text-body-md text-on-surface antialiased flex flex-col min-h-screen">

    <!-- CABECERA SUPERIOR -->
    <header class="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] pt-safe">
      <div class="h-16 px-gutter-sm flex items-center justify-between">
        <div class="flex items-center gap-space-sm">
          <button @click="openDrawer" aria-label="Abrir menú lateral"
            class="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors focus:outline-none"
            type="button">
            <span class="material-symbols-outlined text-[24px]">menu</span>
          </button>
          <div
            class="w-9 h-9 rounded-lg bg-primary-container text-on-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-[20px]">school</span>
          </div>
          <div class="flex flex-col min-w-0">
            <span class="font-title-sm text-title-sm text-primary leading-tight truncate">Colegio San Martín</span>
            <span class="font-label-sm text-label-sm text-on-surface-variant leading-tight truncate">Portal
              Familia</span>
          </div>
        </div>
        <div class="flex items-center gap-space-xs">
          <button
            class="relative w-11 h-11 flex items-center justify-center text-on-surface-variant hover:text-primary rounded-full transition-colors"
            type="button">
            <span class="material-symbols-outlined text-[24px]">notifications</span>
            <span class="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-error"></span>
          </button>
          <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
            <span class="material-symbols-outlined text-on-primary text-[18px]">person</span>
          </div>
        </div>
      </div>
    </header>

    <!-- CONTENEDOR PRINCIPAL (DINÁMICO) -->
    <main class="flex-1 flex flex-col relative w-full pt-16 pb-20 bg-surface">
      <!-- Aquí se renderizarán las vistas secundarias en Vue Router -->
      <slot />
    </main>

    <!-- BARRA INFERIOR DE NAVEGACIÓN -->
    <nav class="fixed bottom-0 w-full z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-1px_8px_rgba(0,0,0,0.04)]">
      <div class="flex items-center justify-around h-16 px-space-xs">
        <router-link to="/"
          class="flex flex-col items-center justify-center min-w-[56px] min-h-[44px] text-on-surface-variant hover:text-primary transition-colors">
          <span class="material-symbols-outlined text-[24px]">family_restroom</span>
          <span class="font-label-sm text-label-sm mt-0.5">Mis Hijos</span>
        </router-link>
        <router-link to="/calendario"
          class="flex flex-col items-center justify-center min-w-[56px] min-h-[44px] text-on-surface-variant hover:text-primary transition-colors">
          <span class="material-symbols-outlined text-[24px]">calendar_month</span>
          <span class="font-label-sm text-label-sm mt-0.5">Calendario</span>
        </router-link>
        <router-link to="/cuaderno"
          class="flex flex-col items-center justify-center min-w-[56px] min-h-[44px] text-on-surface-variant hover:text-primary transition-colors">
          <span class="material-symbols-outlined text-[24px]">menu_book</span>
          <span class="font-label-sm text-label-sm mt-0.5">Cuaderno</span>
        </router-link>
        <router-link to="/mensajes"
          class="flex flex-col items-center justify-center min-w-[56px] min-h-[44px] text-on-surface-variant hover:text-primary transition-colors">
          <span class="material-symbols-outlined text-[24px]">chat</span>
          <span class="font-label-sm text-label-sm mt-0.5">Mensajes</span>
        </router-link>
        <router-link to="/perfil"
          class="flex flex-col items-center justify-center min-w-[56px] min-h-[44px] text-on-surface-variant hover:text-primary transition-colors">
          <span class="material-symbols-outlined text-[24px]">account_circle</span>
          <span class="font-label-sm text-label-sm mt-0.5">Perfil</span>
        </router-link>
      </div>
    </nav>

    <!-- MENÚ LATERAL (DRAWER) -->
    <div aria-hidden="true" class="fixed inset-0 z-50 transition-opacity duration-300"
      :class="isDrawerOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'">
      <!-- Backdrop -->
      <div @click="closeDrawer" class="absolute inset-0 bg-inverse-surface/40 backdrop-blur-sm transition-opacity"
        :class="isDrawerOpen ? 'pointer-events-auto' : 'pointer-events-none'"></div>

      <!-- Panel Lateral -->
      <aside
        class="relative z-10 w-[300px] max-w-[85vw] h-full bg-surface-container-lowest shadow-xl flex flex-col justify-between overflow-y-auto transform transition-transform duration-300 ease-in-out pointer-events-auto"
        :class="isDrawerOpen ? 'translate-x-0' : '-translate-x-full'">
        <div class="flex flex-col">
          <div class="p-space-md border-b border-surface-container-high bg-surface-container-low">
            <div class="flex items-center justify-between mb-3">
              <span class="text-label-sm font-label-sm text-primary uppercase font-bold tracking-wider">Portal
                Familia</span>
              <button @click="closeDrawer" aria-label="Cerrar menú"
                class="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container-highest transition-colors"
                type="button">
                <span class="material-symbols-outlined text-[22px]">close</span>
              </button>
            </div>
            <div class="flex items-center gap-3">
              <div
                class="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-surface-container-highest shadow-sm bg-surface-variant">
                <img alt="Familia Valdivia" class="w-full h-full object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuALDq4YzMAxsvXhbzcbA5erqsKQxnxlanLTd-n1HqrMIWWkLFTnQDCVHcO-Arl6iATH4nWEAA22kfe8lOuJ0tOgToHLCPkKOCtWI_EFPRIP4IJ6rE1Oq2b8kmU-Kah0ZrUdMRwxFgTjvshqxDt5E5PkZmaHTEGDAwi1hjRylQKeohmOsvZxG_PfEkjEqnd_bfUp3w7dZjEaTWsMMSJjI34VHp_SxTi7c8LYjCvFqN-3JUwk8IOhKw">
              </div>
              <div class="flex flex-col min-w-0">
                <h3 class="font-title-md text-title-md text-on-surface font-bold leading-tight truncate">Familia
                  Valdivia</h3>
                <p class="font-body-sm text-body-sm text-on-surface-variant truncate">Apoderado Titular</p>
                <span
                  class="mt-1 w-fit px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-[10px] font-semibold">2
                  Hijos en Sede Central</span>
              </div>
            </div>
          </div>

          <!-- Opciones de Navegación del Drawer -->
          <nav class="p-space-sm flex flex-col gap-1">
            <router-link to="/" @click="closeDrawer"
              class="flex items-center justify-between px-3 py-2.5 rounded-lg bg-surface-container text-primary font-semibold transition-colors">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[22px]"
                  style="font-variation-settings: 'FILL' 1;">home</span>
                <span class="font-body-md text-body-md">Inicio / Resumen</span>
              </div>
              <span class="w-2 h-2 rounded-full bg-primary"></span>
            </router-link>
            <router-link to="/mensajes" @click="closeDrawer"
              class="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface hover:bg-surface-container transition-colors">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[22px] text-on-surface-variant">chat</span>
                <span class="font-body-md text-body-md">Mensajes</span>
              </div>
              <span class="px-2 py-0.5 rounded-full bg-error text-on-error font-label-sm text-[10px] font-semibold">2
                nuevos</span>
            </router-link>
            <router-link to="/calendario" @click="closeDrawer"
              class="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface hover:bg-surface-container transition-colors">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[22px] text-on-surface-variant">calendar_month</span>
                <span class="font-body-md text-body-md">Calendario Escolar</span>
              </div>
            </router-link>
            <router-link to="/asistencia" @click="closeDrawer"
              class="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface hover:bg-surface-container transition-colors">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[22px] text-on-surface-variant">how_to_reg</span>
                <span class="font-body-md text-body-md">Asistencia y Horarios</span>
              </div>
            </router-link>
            <router-link to="/cuaderno" @click="closeDrawer"
              class="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface hover:bg-surface-container transition-colors">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[22px] text-on-surface-variant">menu_book</span>
                <span class="font-body-md text-body-md">Cuaderno de Control</span>
              </div>
            </router-link>
            <router-link to="/qr" @click="closeDrawer"
              class="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface hover:bg-surface-container transition-colors">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[22px] text-on-surface-variant">qr_code_scanner</span>
                <span class="font-body-md text-body-md">Pase de Salida QR</span>
              </div>
            </router-link>
            <router-link to="/pagos" @click="closeDrawer"
              class="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface hover:bg-surface-container transition-colors">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[22px] text-on-surface-variant">payments</span>
                <span class="font-body-md text-body-md">Estado de Pagos</span>
              </div>
            </router-link>
            <router-link to="/configuracion" @click="closeDrawer"
              class="flex items-center justify-between px-3 py-2.5 rounded-lg text-on-surface hover:bg-surface-container transition-colors">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-[22px] text-on-surface-variant">settings</span>
                <span class="font-body-md text-body-md">Configuración</span>
              </div>
            </router-link>
          </nav>
        </div>

        <!-- Botón Cerrar Sesión -->
        <div class="p-space-md border-t border-surface-container-high bg-surface-container-lowest">
          <button
            class="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-surface-container-low text-error hover:bg-error-container hover:text-on-error-container transition-colors font-label-md text-label-md font-semibold"
            type="button">
            <span class="material-symbols-outlined text-[20px]">logout</span>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>
    </div>

  </div>
</template>
