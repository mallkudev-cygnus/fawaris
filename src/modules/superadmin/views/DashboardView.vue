<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import PageHeader from '../components/PageHeader.vue'
import StatCard from '../components/StatCard.vue'
import StatusPill from '../components/StatusPill.vue'
import { superadminService } from '../services/superadmin.service'
import { useToast } from '@/stores/toast'
import {
  downloadCsv,
  formatCurrency,
  formatNumber,
  formatPercent,
  initials,
  monthLabel,
} from '@/shared/utils/format'
import type { OverviewResponse } from '../types'

const { notify } = useToast()
const loading = ref(true)
const exporting = ref(false)
const error = ref<string | null>(null)
const overview = ref<OverviewResponse | null>(null)
const search = ref('')

const load = async () => {
  loading.value = true
  error.value = null
  try {
    overview.value = await superadminService.overview()
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'No se pudo cargar el panel.'
  } finally {
    loading.value = false
  }
}

const filteredTenants = computed(() => {
  const rows = overview.value?.recentTenants ?? []
  const q = search.value.trim().toLowerCase()
  if (!q) return rows
  return rows.filter((row) =>
    [row.name, row.subdomain, row.id].join(' ').toLowerCase().includes(q),
  )
})

const alertAmount = computed(
  () => overview.value?.alerts.reduce((sum, alert) => sum + alert.amount, 0) ?? 0,
)

const alertNames = computed(() =>
  (overview.value?.alerts ?? []).map((alert) => alert.tenantName).join(', '),
)

const exportTenants = async () => {
  if (exporting.value) return
  exporting.value = true
  try {
    const response = await superadminService.tenants({ limit: 50 })
    downloadCsv(
      'instituciones_educativas.csv',
      ['Colegio', 'Subdominio', 'Plan', 'Tarifa', 'Alumnos', 'Familias', 'Staff', 'MRR USD', 'Estado'],
      response.items.map((tenant) => [
        tenant.name,
        tenant.subdomain,
        tenant.planLabel,
        tenant.ratePerStudent,
        tenant.students,
        tenant.families,
        tenant.staff,
        tenant.mrr,
        tenant.billingStatus,
      ]),
    )
    notify('Dataset de instituciones exportado.', 'download')
  } catch (cause) {
    notify(cause instanceof Error ? cause.message : 'No se pudo exportar.', 'error', 'error')
  } finally {
    exporting.value = false
  }
}

onMounted(load)
</script>

<template>
  <div>
    <PageHeader
      title="Panel Central Multi-Tenant"
      badge="Vista global"
      subtitle="Monitoreo operativo y facturación recurrente de las instituciones conectadas a la plataforma."
      :breadcrumbs="[{ label: 'Superadmin' }, { label: 'Dashboard / Métricas' }]"
    >
      <template #actions>
        <button
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-surface-container bg-surface-container-lowest px-3 font-label-md text-label-md font-semibold text-primary shadow-sm transition-colors hover:bg-surface-container-low"
          type="button"
          @click="load"
        >
          <span class="material-symbols-outlined text-[19px]" :class="loading ? 'animate-spin' : ''">refresh</span>
          Actualizar
        </button>
      </template>
    </PageHeader>

    <div v-if="loading" class="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
      <div v-for="item in 4" :key="item" class="h-[190px] animate-pulse rounded-2xl bg-surface-container-lowest"></div>
    </div>

    <div v-else-if="error" class="flex flex-col items-center rounded-2xl border border-surface-container bg-surface-container-lowest px-6 py-14 text-center">
      <span class="material-symbols-outlined text-[42px] text-outline">cloud_off</span>
      <p class="mt-3 font-title-md text-title-md font-semibold">No se pudo cargar el panel</p>
      <p class="mt-1 max-w-md font-body-sm text-body-sm text-on-surface-variant">{{ error }}</p>
      <button class="mt-4 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary" type="button" @click="load">
        Reintentar
      </button>
    </div>

    <template v-else-if="overview">
      <section
        v-if="overview.alerts.length > 0"
        class="mb-5 overflow-hidden rounded-2xl border border-error/20 bg-error-container/25"
      >
        <div class="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div class="flex items-start gap-3">
            <span class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-error-container text-on-error-container">
              <span class="material-symbols-outlined text-[22px]">warning</span>
            </span>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="font-title-sm text-title-sm font-bold text-on-surface">
                  Alerta de facturación: {{ overview.alerts.length }} institución(es) con pago vencido
                </h2>
                <span class="rounded-full bg-error-container px-2 py-0.5 font-label-sm text-[9px] font-bold uppercase text-on-error-container">
                  {{ formatCurrency(alertAmount) }} en mora
                </span>
              </div>
              <p class="mt-1 font-body-sm text-body-sm text-on-surface-variant">
                {{ alertNames }}
              </p>
            </div>
          </div>
          <router-link
            to="/cobros?status=overdue"
            class="inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-error px-3 font-label-sm text-label-sm font-semibold text-on-error transition-colors hover:opacity-90"
          >
            <span class="material-symbols-outlined text-[17px]">forward_to_inbox</span>
            Ver cobros en mora
          </router-link>
        </div>
      </section>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Colegios (Tenants)"
          :value="formatNumber(overview.tenants.total)"
          icon="corporate_fare"
          :badge="`+${overview.tenants.newThisMonth} este mes`"
          :caption="`${overview.tenants.active} activos · ${overview.tenants.trial} en trial`"
          :progress="overview.tenants.total > 0 ? (overview.tenants.active / overview.tenants.total) * 100 : 0"
          tone="primary"
        />
        <StatCard
          label="Población de Usuarios"
          :value="formatNumber(overview.population.students)"
          icon="group"
          :caption="`${formatNumber(overview.population.families)} familias · ${formatNumber(overview.population.staff)} staff`"
          :detail="`${formatNumber(overview.population.teachers)} docentes · ${formatNumber(overview.population.directors)} directores`"
          tone="tertiary"
        />
        <StatCard
          label="Facturación Recurrente"
          :value="formatCurrency(overview.mrr.amount)"
          icon="payments"
          :trend="overview.mrr.variation"
          :caption="`${monthLabel(overview.mrr.period)} · vs mes anterior`"
          :detail="`Tarifa media: ${formatCurrency(overview.mrr.averagePerStudent)} / alumno`"
          tone="secondary"
        />
        <StatCard
          label="Cobranza Pendiente"
          :value="formatCurrency(overview.collection.pending + overview.collection.overdue)"
          icon="pending_actions"
          :badge="`${overview.collection.overdueTenants} en mora`"
          :caption="`Recaudado: ${formatPercent(overview.collection.collectionRate)} del periodo`"
          :detail="`Vencido: ${formatCurrency(overview.collection.overdue)}`"
          :progress="overview.collection.collectionRate"
          tone="error"
        />
      </div>

      <section class="mt-6 overflow-hidden rounded-2xl border border-surface-container/70 bg-surface-container-lowest shadow-sm">
        <div class="flex flex-col gap-3 border-b border-surface-container px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 class="font-title-lg text-title-lg font-bold">Colegios y Directorio de Tenants</h2>
            <p class="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">
              Instituciones registradas recientemente en la plataforma.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="relative">
              <span class="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant">search</span>
              <input
                v-model="search"
                class="h-10 w-64 rounded-lg border border-transparent bg-surface-container-low pl-9 pr-3 font-body-sm text-body-sm outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/15"
                placeholder="Filtrar por nombre o slug..."
                type="text"
              />
            </div>
            <button
              class="inline-flex h-10 items-center gap-2 rounded-lg border border-surface-container bg-surface-container-lowest px-3 font-label-md text-label-md font-semibold text-primary hover:bg-surface-container-low"
              type="button"
              :disabled="exporting"
              @click="exportTenants"
            >
              <span class="material-symbols-outlined text-[18px]">download</span>
              CSV
            </button>
            <router-link
              to="/instituciones"
              class="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-3 font-label-md text-label-md font-semibold text-on-primary hover:bg-primary-container"
            >
              Ver todas
              <span class="material-symbols-outlined text-[17px]">arrow_forward</span>
            </router-link>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[820px] text-left">
            <thead>
              <tr class="bg-surface-container-low/70 font-label-sm text-label-sm uppercase tracking-wide text-on-surface-variant">
                <th class="px-5 py-3 font-semibold">Colegio &amp; Entorno</th>
                <th class="px-5 py-3 font-semibold">Plan &amp; Tarifa Alumno</th>
                <th class="px-5 py-3 font-semibold">Alumnos / Estado</th>
                <th class="px-5 py-3 text-right font-semibold">Acciones Directas</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container/70">
              <tr v-for="tenant in filteredTenants" :key="tenant.id" class="transition-colors hover:bg-surface-container-low/40">
                <td class="px-5 py-4">
                  <div class="flex items-center gap-3">
                    <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-fixed font-title-sm text-title-sm font-bold text-primary">
                      {{ initials(tenant.name) }}
                    </div>
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5">
                        <p class="truncate font-title-sm text-title-sm font-bold">{{ tenant.name }}</p>
                        <span v-if="tenant.billingStatus === 'active'" class="material-symbols-outlined text-[15px] text-secondary">verified</span>
                      </div>
                      <p class="truncate font-body-sm text-[11px] text-on-surface-variant">
                        {{ tenant.subdomain }} · {{ tenant.address || tenant.country || 'Sin dirección' }}
                      </p>
                    </div>
                  </div>
                </td>
                <td class="px-5 py-4">
                  <p class="font-label-md text-label-md font-semibold">{{ tenant.planLabel }}</p>
                  <p class="font-body-sm text-[11px] text-on-surface-variant">{{ formatCurrency(tenant.ratePerStudent) }} / alumno</p>
                </td>
                <td class="px-5 py-4">
                  <p class="font-label-md text-label-md font-semibold">{{ formatNumber(tenant.students) }} activos</p>
                  <StatusPill class="mt-1" :status="tenant.billingStatus" />
                </td>
                <td class="px-5 py-4 text-right">
                  <router-link
                    :to="`/instituciones/${tenant.id}`"
                    class="inline-flex items-center gap-1.5 rounded-lg bg-surface-container-high px-2.5 py-1.5 font-label-sm text-label-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary"
                  >
                    <span class="material-symbols-outlined text-[16px]">visibility</span>
                    Ver detalle
                  </router-link>
                </td>
              </tr>
              <tr v-if="filteredTenants.length === 0">
                <td colspan="4" class="px-5 py-12 text-center">
                  <span class="material-symbols-outlined text-[34px] text-outline">search_off</span>
                  <p class="mt-2 font-body-sm text-body-sm text-on-surface-variant">No hay instituciones que coincidan con la búsqueda.</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="border-t border-surface-container/70 px-5 py-3">
          <p class="font-label-sm text-label-sm text-on-surface-variant">
            Mostrando {{ filteredTenants.length }} de {{ overview.tenants.total }} instituciones registradas.
          </p>
        </div>
      </section>
    </template>
  </div>
</template>
