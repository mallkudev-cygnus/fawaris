<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import SuperadminSidebar from '../components/SuperadminSidebar.vue'
import SuperadminTopbar from '../components/SuperadminTopbar.vue'
import ToastHost from '../components/ToastHost.vue'
import { superadminService } from '../services/superadmin.service'
import type { OverviewResponse } from '../types'

const collapsed = ref(localStorage.getItem('fawaris_sidebar_collapsed') === 'true')
const mobileOpen = ref(false)
const alerts = ref<OverviewResponse['alerts']>([])

const unreadCount = computed(() => alerts.value.length)

watch(collapsed, (value) => {
  localStorage.setItem('fawaris_sidebar_collapsed', String(value))
})

const loadAlerts = async () => {
  try {
    const overview = await superadminService.overview()
    alerts.value = overview.alerts
  } catch {
    alerts.value = []
  }
}

onMounted(loadAlerts)
</script>

<template>
  <div class="min-h-screen bg-surface text-on-surface antialiased">
    <SuperadminSidebar
      :collapsed="collapsed"
      :mobile-open="mobileOpen"
      @toggle="collapsed = !collapsed"
      @close="mobileOpen = false"
    />

    <div
      class="flex min-h-screen flex-col transition-all duration-300"
      :class="collapsed ? 'lg:pl-20' : 'lg:pl-72'"
    >
      <SuperadminTopbar
        :alerts="alerts"
        :unread-count="unreadCount"
        @open-mobile="mobileOpen = true"
      />
      <main class="flex-1 px-4 py-6 lg:px-8 lg:py-8">
        <router-view />
      </main>
    </div>

    <ToastHost />
  </div>
</template>
