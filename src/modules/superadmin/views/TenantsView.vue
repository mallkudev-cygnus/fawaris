<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageHeader from '../components/PageHeader.vue'
import StatusPill from '../components/StatusPill.vue'
import PaginationBar from '../components/PaginationBar.vue'
import { superadminService } from '../services/superadmin.service'
import { useToast } from '@/stores/toast'
import {
  downloadCsv,
  formatCurrency,
  formatNumber,
  initials,
} from '@/shared/utils/format'
import { PLANS, type TenantListResponse } from '../types'

const route = useRoute()
const router = useRouter()
const { notify } = useToast()

const q = ref(typeof route.query.q === 'string' ? route.query.q : '')
const plan = ref('')
const status = ref('all')
const sort = ref('recent')
const country = ref('')
const advanced = ref(false)
const page = ref(1)
const limit = 10

const loading = ref(true)
const exporting = ref(false)
const error = ref<string | null>(null)
const data = ref<TenantListResponse | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined

const tabs = computed(() => [
  { key: 'all', label: 'Todos', count: data.value?.counts.all ?? 0, tone: 'text-on-surface' },
  { key: 'active', label: 'Activos al Día', count: data.value?.counts.active ?? 0, tone: 'text-secondary' },
  { key: 'trial', label: 'Trial Demo', count: data.value?.counts.trial ?? 0, tone: 'text-primary' },
  { key: 'overdue', label: 'Por Facturar / Mora', count: data.value?.counts.overdue ?? 0, tone: 'text-error' },
])

const statSummary = computed(() => {
  if (!data.value) return ''
  return `${data.value.total} instituciones · ${data.value.counts.active} activas · ${data.value.counts.overdue} en mora`
})

const load = async () => {
  loading.value = true
  error.value = null
  try {
    data.value = await superadminService.tenants({
      q: q.value.trim() || undefined,
      plan: plan.value || undefined,
      status: status.value,
      country: country.value.trim() || undefined,
      sort: sort.value,
      page: page.value,
      limit,
    })
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'No se pudieron cargar las instituciones.'
  } finally {
    loading.value = false
  }
}

const scheduleLoad = (resetPage = true) => {
  if (resetPage) page.value = 1
  window.clearTimeout(timer)
  timer = window.setTimeout(load, 280)
}

watch([q, plan, status, sort, country], () => {
  scheduleLoad(true)
  if (q.value) {
    router.replace({ query: { ...route.query, q: q.value } })
  }
})

watch(
  () => route.query.q,
  (value) => {
    const next = typeof value === 'string' ? value : ''
    if (next !== q.value) q.value = next
  },
)
watch(page, () => load())

const setStatus = (key: string) => {
  status.value = key
}

const exportCsv = async () => {
  if (exporting.value) return
  exporting.value = true
  try {
    const response = await superadminService.tenants({
      q: q.value.trim() || undefined,
      plan: plan.value || undefined,
      status: status.value,
      country: country.value.trim() || undefined,
      sort: sort.value,
      page: 1,
      limit: 50,
    })
    downloadCsv(
      'instituciones_educativas.csv',
      ['Colegio', 'Código', 'Subdominio', 'Plan', 'Tarifa USD', 'Alumnos', 'Familias', 'Staff', 'MRR USD', 'Estado'],
      response.items.map((tenant) => [
        tenant.name,
        tenant.id,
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
    notify('Listado de instituciones exportado.', 'download')
  } catch (cause) {
    notify(cause instanceof Error ? cause.message : 'No se pudo exportar.', 'error', 'error')
  } finally {
    exporting.value = false
  }
}

const clearFilters = () => {
  q.value = ''
  plan.value = ''
  status.value = 'all'
  sort.value = 'recent'
  country.value = ''
  router.replace({ query: {} })
}

load()
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <div>
    <PageHeader
      title="Gestión de Instituciones Educativas"
      :badge="data ? `${data.counts.all} colegios en total` : undefined"
      subtitle="Administra las instituciones conectadas, sus planes y el estado de facturación de la plataforma."
      :breadcrumbs="[{ label: 'Superadmin OS' }, { label: 'Infraestructura Escolar' }, { label: 'Tenants (Colegios)' }]"
    >
      <template #actions>
        <button
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-surface-container bg-surface-container-lowest px-3 font-label-md text-label-md font-semibold text-primary shadow-sm hover:bg-surface-container-low disabled:opacity-60"
          type="button"
          :disabled="exporting"
          @click="exportCsv"
        >
          <span class="material-symbols-outlined text-[18px]">download</span>
          Exportar CSV
        </button>
        <button
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-surface-container bg-surface-container-lowest px-3 font-label-md text-label-md font-semibold text-on-surface hover:bg-surface-container-low"
          type="button"
          @click="advanced = !advanced"
        >
          <span class="material-symbols-outlined text-[18px]">tune</span>
          Filtros Avanzados
        </button>
        <router-link
          to="/instituciones/nueva"
          class="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 font-label-md text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary-container"
        >
          <span class="material-symbols-outlined text-[19px]">add_business</span>
          + Alta de Nuevo Colegio
        </router-link>
      </template>
    </PageHeader>

    <section class="mb-5 rounded-2xl border border-surface-container/70 bg-surface-container-lowest p-4 shadow-sm">
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="relative min-w-0 flex-1">
          <span class="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant">search</span>
          <input
            v-model="q"
            class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-10 pr-16 font-body-sm text-body-sm outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15"
            placeholder="Buscar colegio por nombre, subdominio o código..."
            type="text"
          />
          <span class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded bg-surface-container px-1.5 py-0.5 font-mono text-label-sm text-on-surface-variant">ESC</span>
        </div>

        <select
          v-model="plan"
          class="h-11 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/15"
        >
          <option value="">Todos los Planes</option>
          <option v-for="(value, key) in PLANS" :key="key" :value="key">{{ value.label }}</option>
        </select>

        <select
          v-model="sort"
          class="h-11 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/15"
        >
          <option value="recent">Ordenar: Recientes</option>
          <option value="students">Mayor Cantidad de Alumnos</option>
          <option value="mrr">Mayor Facturación</option>
          <option value="name">Nombre Alfabético</option>
        </select>
      </div>

      <div v-if="advanced" class="mt-3 grid gap-3 border-t border-surface-container pt-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1">
          <label class="font-label-sm text-label-sm text-on-surface-variant" for="tenant-country">País / jurisdicción</label>
          <input
            id="tenant-country"
            v-model="country"
            class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/15"
            placeholder="Ej. Perú"
            type="text"
          />
        </div>
        <div class="flex items-end">
          <button class="h-10 rounded-lg px-3 font-label-md text-label-md font-semibold text-primary hover:bg-surface-container-low" type="button" @click="clearFilters">
            Limpiar filtros
          </button>
        </div>
      </div>

      <div class="mt-3 flex flex-col gap-2 border-t border-surface-container pt-3 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-label-sm text-label-sm font-semibold transition-colors"
            :class="
              status === tab.key
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
            "
            type="button"
            @click="setStatus(tab.key)"
          >
            {{ tab.label }}
            <span
              class="rounded-full px-1.5 py-0.5 text-[9px] font-bold"
              :class="status === tab.key ? 'bg-white/20 text-on-primary' : 'bg-surface-container text-on-surface-variant'"
            >
              {{ tab.count }}
            </span>
          </button>
        </div>
        <p class="font-label-sm text-label-sm text-on-surface-variant">{{ statSummary }}</p>
      </div>
    </section>

    <section class="overflow-hidden rounded-2xl border border-surface-container/70 bg-surface-container-lowest shadow-sm">
      <div v-if="loading" class="flex flex-col gap-3 p-5">
        <div v-for="item in 6" :key="item" class="h-14 animate-pulse rounded-lg bg-surface-container-low"></div>
      </div>

      <div v-else-if="error" class="flex flex-col items-center px-6 py-14 text-center">
        <span class="material-symbols-outlined text-[42px] text-outline">cloud_off</span>
        <p class="mt-3 font-title-md text-title-md font-semibold">No se pudieron cargar las instituciones</p>
        <p class="mt-1 max-w-md font-body-sm text-body-sm text-on-surface-variant">{{ error }}</p>
        <button class="mt-4 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary" type="button" @click="load">
          Reintentar
        </button>
      </div>

      <template v-else-if="data">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[900px] text-left">
            <thead>
              <tr class="bg-surface-container-low/70 font-label-sm text-label-sm uppercase tracking-wide text-on-surface-variant">
                <th class="px-5 py-3 font-semibold">Colegio &amp; Entorno</th>
                <th class="px-5 py-3 font-semibold">Plan &amp; Tarifa Alumno</th>
                <th class="px-5 py-3 font-semibold">Alumnos / Estado</th>
                <th class="px-5 py-3 font-semibold">Staff</th>
                <th class="px-5 py-3 text-right font-semibold">Acciones Directas</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container/70">
              <tr v-for="tenant in data.items" :key="tenant.id" class="transition-colors hover:bg-surface-container-low/40">
                <td class="px-5 py-4">
                  <div class="flex items-center gap-3">
                    <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-fixed font-title-sm text-title-sm font-bold text-primary">
                      {{ initials(tenant.name) }}
                    </div>
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5">
                        <p class="truncate font-title-sm text-title-sm font-bold">{{ tenant.name }}</p>
                        <span v-if="tenant.billingStatus === 'active'" class="material-symbols-outlined text-[15px] text-secondary">verified</span>
                        <span v-if="tenant.billingStatus === 'trial'" class="rounded bg-primary-fixed px-1.5 py-0.5 font-label-sm text-[8px] font-bold uppercase text-primary">Piloto</span>
                      </div>
                      <p class="truncate font-body-sm text-[11px] text-on-surface-variant">
                        {{ tenant.subdomain }} · {{ tenant.address || tenant.country || 'Sin dirección' }}
                      </p>
                      <p class="font-mono text-[10px] text-on-surface-variant">{{ tenant.id }}</p>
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
                <td class="px-5 py-4">
                  <p class="font-label-md text-label-md font-semibold">{{ formatNumber(tenant.staff) }}</p>
                  <p class="font-body-sm text-[11px] text-on-surface-variant">{{ tenant.teachers }} docentes · {{ tenant.directors }} dir.</p>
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
              <tr v-if="data.items.length === 0">
                <td colspan="5" class="px-5 py-14 text-center">
                  <span class="material-symbols-outlined text-[38px] text-outline">domain_disabled</span>
                  <p class="mt-2 font-title-sm text-title-sm font-semibold">Sin resultados</p>
                  <p class="mt-1 font-body-sm text-body-sm text-on-surface-variant">Prueba con otros filtros o registra una nueva institución.</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <PaginationBar
          :page="data.page"
          :total-pages="data.totalPages"
          :total="data.total"
          :limit="data.limit"
          :label="`Mostrando ${data.total === 0 ? 0 : (data.page - 1) * data.limit + 1} a ${Math.min(data.total, data.page * data.limit)} de ${data.total} colegios`"
          @update:page="page = $event"
        />
      </template>
    </section>
  </div>
</template>
