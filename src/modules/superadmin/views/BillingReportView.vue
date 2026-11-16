<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import PageHeader from '../components/PageHeader.vue'
import StatCard from '../components/StatCard.vue'
import StatusPill from '../components/StatusPill.vue'
import PaginationBar from '../components/PaginationBar.vue'
import ModalShell from '../components/ModalShell.vue'
import ExportMenu from '../components/ExportMenu.vue'
import { superadminService } from '../services/superadmin.service'
import { useToast } from '@/stores/toast'
import {
  downloadCsv,
  downloadInvoicePdf,
  downloadXlsx,
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  initials,
  monthLabel,
  monthOptions,
} from '@/shared/utils/format'
import {
  INVOICE_STATUS_LABELS,
  METHOD_LABELS,
  type InvoiceListResponse,
  type InvoiceStatus,
  type TenantInvoice,
} from '../types'

const route = useRoute()
const { notify } = useToast()

const periods = monthOptions(9)
const period = ref(periods[0]?.value ?? '')
const q = ref('')
const status = ref<'all' | InvoiceStatus>(
  route.query.status === 'overdue'
    ? 'overdue'
    : route.query.status === 'paid'
      ? 'paid'
      : route.query.status === 'pending'
        ? 'pending'
        : 'all',
)
const method = ref('')
const page = ref(1)
const limit = 10

const loading = ref(true)
const error = ref<string | null>(null)
const data = ref<InvoiceListResponse | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined

const paymentOpen = ref(false)
const paymentSaving = ref(false)
const paymentError = ref<string | null>(null)
const selected = ref<TenantInvoice | null>(null)
const voucherFile = ref<File | null>(null)
const voucherInput = ref<HTMLInputElement | null>(null)
const payment = reactive({
  amount: 0,
  method: 'transferencia',
  reference: '',
  paidAt: new Date().toISOString().slice(0, 10),
  notes: '',
})

const tabs = computed(() => [
  { key: 'all' as const, label: 'Todos', count: data.value?.counts.all ?? 0 },
  { key: 'paid' as const, label: 'Pagados', count: data.value?.counts.paid ?? 0 },
  { key: 'pending' as const, label: 'Pendientes', count: data.value?.counts.pending ?? 0 },
  { key: 'overdue' as const, label: 'Vencidos', count: data.value?.counts.overdue ?? 0 },
])

const statusFilters = [
  'transferencia',
  'efectivo',
  'cheque',
  'deposito',
  'otro',
]

const load = async () => {
  loading.value = true
  error.value = null
  try {
    data.value = await superadminService.invoices({
      period: period.value,
      q: q.value.trim() || undefined,
      status: status.value,
      method: method.value || undefined,
      page: page.value,
      limit,
    })
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'No se pudo cargar el reporte.'
  } finally {
    loading.value = false
  }
}

const scheduleLoad = (resetPage = true) => {
  if (resetPage) page.value = 1
  window.clearTimeout(timer)
  timer = window.setTimeout(load, 280)
}

watch([q, status, method, period], () => scheduleLoad(true))
watch(page, () => load())

const openPayment = (invoice: TenantInvoice) => {
  selected.value = invoice
  payment.amount = Number(invoice.amount)
  payment.method = 'transferencia'
  payment.reference = ''
  payment.paidAt = new Date().toISOString().slice(0, 10)
  payment.notes = ''
  paymentError.value = null
  voucherFile.value = null
  if (voucherInput.value) voucherInput.value.value = ''
  paymentOpen.value = true
}

const pickVoucher = (event: Event) => {
  const input = event.target as HTMLInputElement
  voucherFile.value = input.files?.[0] ?? null
}

const submitPayment = async () => {
  if (!selected.value || paymentSaving.value) return
  paymentError.value = null
  if (!payment.amount || payment.amount <= 0) {
    paymentError.value = 'Ingresa el monto recibido.'
    return
  }
  if (payment.amount + 0.01 < selected.value.amount) {
    paymentError.value = `El monto recibido no puede ser menor a ${formatCurrency(selected.value.amount)}.`
    return
  }
  paymentSaving.value = true
  try {
    let voucherUrl: string | undefined
    if (voucherFile.value) {
      const uploaded = await superadminService.uploadVoucher(voucherFile.value)
      voucherUrl = uploaded.url
    }
    await superadminService.payInvoice(selected.value.id, {
      amount: Number(payment.amount),
      method: payment.method,
      reference: payment.reference || undefined,
      paidAt: payment.paidAt || undefined,
      notes: payment.notes || undefined,
      voucherUrl,
    })
    paymentOpen.value = false
    notify('Pago registrado y factura conciliada.', 'check_circle')
    await load()
  } catch (cause) {
    paymentError.value = cause instanceof Error ? cause.message : 'No se pudo registrar el pago.'
  } finally {
    paymentSaving.value = false
  }
}

const exportData = async (format: string) => {
  try {
    const response = await superadminService.invoices({
      period: period.value,
      q: q.value.trim() || undefined,
      status: status.value,
      method: method.value || undefined,
      page: 1,
      limit: 50,
    })
    const headers = [
      'Institución',
      'Subdominio',
      'Periodo',
      'Alumnos',
      'Tarifa USD',
      'Monto USD',
      'Estado',
      'Método',
      'Referencia',
      'Comprobante',
      'Emitida',
      'Vencimiento',
      'Pagada',
    ]
    const rows = response.items.map((invoice) => [
      invoice.tenantName,
      invoice.subdomain,
      invoice.period,
      invoice.students,
      invoice.rate,
      invoice.amount,
      INVOICE_STATUS_LABELS[invoice.status],
      invoice.method ? METHOD_LABELS[invoice.method] ?? invoice.method : '',
      invoice.reference ?? '',
      invoice.documentNumber ?? '',
      invoice.issuedAt,
      invoice.dueAt,
      invoice.paidAt ?? '',
    ])
    if (format === 'xlsx') {
      await downloadXlsx(
        `reporte_cobranzas_${period.value}.xlsx`,
        'Cobranzas',
        headers,
        rows,
      )
    } else {
      downloadCsv(`reporte_cobranzas_${period.value}.csv`, headers, rows)
    }
    notify('Reporte exportado correctamente.', 'download')
  } catch (cause) {
    notify(cause instanceof Error ? cause.message : 'No se pudo exportar.', 'error', 'error')
  }
}

onMounted(load)
onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <div>
    <PageHeader
      title="Reporte de Pagos y Cobranzas SaaS"
      badge="Módulo financiero"
      subtitle="Control centralizado de facturación recurrente, estados de cobro y registro manual de transferencias o depósitos."
      :breadcrumbs="[{ label: 'Superadmin' }, { label: 'Gestión de cobros' }]"
    >
      <template #actions>
        <select
          v-model="period"
          class="h-10 rounded-lg border border-surface-container bg-surface-container-lowest px-3 font-label-md text-label-md font-semibold text-on-surface shadow-sm outline-none focus:ring-2 focus:ring-primary/15"
        >
          <option v-for="option in periods" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
        <ExportMenu
          label="Exportar Informe"
          :options="[
            { key: 'xlsx', label: 'Exportar a Excel (.xlsx)', icon: 'table_chart', description: 'Hojas de cálculo con formato' },
            { key: 'csv', label: 'Exportar a CSV (.csv)', icon: 'description', description: 'Compatible con ERP y contabilidad' },
          ]"
          @export="exportData"
        />
      </template>
    </PageHeader>

    <div v-if="loading && !data" class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div v-for="item in 4" :key="item" class="h-[190px] animate-pulse rounded-2xl bg-surface-container-lowest"></div>
    </div>

    <div v-else-if="error && !data" class="flex flex-col items-center rounded-2xl border border-surface-container bg-surface-container-lowest px-6 py-14 text-center">
      <span class="material-symbols-outlined text-[42px] text-outline">cloud_off</span>
      <p class="mt-3 font-title-md text-title-md font-semibold">No se pudo cargar el reporte</p>
      <p class="mt-1 max-w-md font-body-sm text-body-sm text-on-surface-variant">{{ error }}</p>
      <button class="mt-4 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary" type="button" @click="load">
        Reintentar
      </button>
    </div>

    <template v-else-if="data">
      <div class="mb-4 flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1.5 font-label-sm text-label-sm text-on-surface-variant">
          <span class="material-symbols-outlined text-[16px]">calendar_month</span>
          {{ monthLabel(period) }} · Ciclo de facturación
        </span>
        <span class="font-body-sm text-[11px] text-on-surface-variant">
          Los importes se calculan con los alumnos registrados y la tarifa contractual.
        </span>
      </div>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Facturación Proyectada (MRR)"
          :value="formatCurrency(data.meta.projected)"
          icon="monitoring"
          :trend="data.meta.variation"
          caption="vs. mes anterior"
          :detail="`${formatNumber(data.meta.students)} alumnos facturados`"
          tone="primary"
        />
        <StatCard
          label="Cobrado / Recaudado"
          :value="formatCurrency(data.meta.collected)"
          icon="check_circle"
          :caption="`Tasa de recaudación ${formatPercent(data.meta.collectionRate)}`"
          :progress="data.meta.collectionRate"
          tone="secondary"
        />
        <StatCard
          label="Pendiente de Cobro"
          :value="formatCurrency(data.meta.pending)"
          icon="pending_actions"
          :badge="`${data.counts.pending} facturas`"
          caption="Instituciones en período de gracia"
          :detail="`Vencen en el mes de ${monthLabel(period)}`"
          tone="tertiary"
        />
        <StatCard
          label="Pagos Vencidos / Mora"
          :value="formatCurrency(data.meta.overdue)"
          icon="warning"
          :badge="`${data.counts.overdue} instituciones`"
          caption="Requieren seguimiento de cobranza"
          detail="Sin suspensión automática"
          tone="error"
        />
      </div>

      <section class="mt-5 overflow-hidden rounded-2xl border border-surface-container/70 bg-surface-container-lowest shadow-sm">
        <div class="flex flex-col gap-3 border-b border-surface-container px-5 py-4">
          <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div class="relative min-w-0 flex-1 lg:max-w-xl">
              <span class="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[19px] text-on-surface-variant">search</span>
              <input
                v-model="q"
                class="h-10 w-full rounded-lg border border-transparent bg-surface-container-low pl-9 pr-3 font-body-sm text-body-sm outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15"
                placeholder="Buscar por institución, subdominio, comprobante o referencia..."
                type="text"
              />
            </div>
            <div class="flex items-center gap-2">
              <select
                v-model="method"
                class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15"
              >
                <option value="">Todos los métodos de pago</option>
                <option v-for="key in statusFilters" :key="key" :value="key">
                  {{ METHOD_LABELS[key] }}
                </option>
              </select>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-1.5">
            <button
              v-for="tab in tabs"
              :key="tab.key"
              class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-label-sm text-label-sm font-semibold transition-colors"
              :class="status === tab.key ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'"
              type="button"
              @click="status = tab.key"
            >
              {{ tab.label }} ({{ tab.count }})
            </button>
          </div>
        </div>

        <div v-if="loading" class="flex flex-col gap-3 p-5">
          <div v-for="item in 5" :key="item" class="h-16 animate-pulse rounded-lg bg-surface-container-low"></div>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[1080px] text-left">
            <thead>
              <tr class="bg-surface-container-low/70 font-label-sm text-label-sm uppercase tracking-wide text-on-surface-variant">
                <th class="px-5 py-3 font-semibold">Institución Educativa &amp; Subdominio</th>
                <th class="px-5 py-3 font-semibold">Alumnos Activos</th>
                <th class="px-5 py-3 font-semibold">Tarifa / Alumno</th>
                <th class="px-5 py-3 font-semibold">Monto Facturado</th>
                <th class="px-5 py-3 font-semibold">Estado del Mes</th>
                <th class="px-5 py-3 font-semibold">Último Comprobante / Ref</th>
                <th class="px-5 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container/70">
              <tr v-for="invoice in data.items" :key="invoice.id" class="transition-colors hover:bg-surface-container-low/40">
                <td class="px-5 py-4">
                  <div class="flex items-center gap-3">
                    <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary-fixed font-title-sm text-title-sm font-bold text-primary">
                      {{ initials(invoice.tenantName) }}
                    </div>
                    <div class="min-w-0">
                      <router-link :to="`/instituciones/${invoice.tenantId}`" class="flex items-center gap-1.5 hover:text-primary">
                        <p class="truncate font-title-sm text-title-sm font-bold">{{ invoice.tenantName }}</p>
                        <span v-if="invoice.status === 'paid'" class="material-symbols-outlined text-[14px] text-secondary">verified</span>
                      </router-link>
                      <p class="truncate font-body-sm text-[11px] text-on-surface-variant">{{ invoice.subdomain }}</p>
                      <p class="font-mono text-[10px] text-on-surface-variant">{{ invoice.tenantId }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-5 py-4">
                  <p class="font-label-md text-label-md font-semibold">{{ formatNumber(invoice.students) }}</p>
                  <p class="font-body-sm text-[10px] text-on-surface-variant">matriculados</p>
                </td>
                <td class="px-5 py-4">
                  <p class="font-label-md text-label-md font-semibold">{{ formatCurrency(invoice.rate) }}</p>
                  <p class="font-body-sm text-[10px] text-on-surface-variant">USD / mes</p>
                </td>
                <td class="px-5 py-4">
                  <p class="font-label-md text-label-md font-bold">{{ formatCurrency(invoice.amount) }}</p>
                  <p class="font-body-sm text-[10px] text-on-surface-variant">{{ invoice.status === 'paid' ? 'Liquidado' : invoice.status === 'overdue' ? 'Deuda acumulada' : 'Por cobrar' }}</p>
                </td>
                <td class="px-5 py-4">
                  <StatusPill :status="invoice.status" :label="INVOICE_STATUS_LABELS[invoice.status]" />
                  <p class="mt-1 font-body-sm text-[10px] text-on-surface-variant">
                    {{ invoice.paidAt ? `Abono: ${formatDate(invoice.paidAt)}` : `Vence: ${formatDate(invoice.dueAt)}` }}
                  </p>
                  <p v-if="invoice.status === 'overdue'" class="font-body-sm text-[10px] font-semibold text-error">
                    {{ invoice.daysOverdue }} días de mora
                  </p>
                  <p v-else-if="invoice.method" class="font-body-sm text-[10px] text-on-surface-variant">
                    {{ METHOD_LABELS[invoice.method] ?? invoice.method }}
                  </p>
                </td>
                <td class="px-5 py-4">
                  <p class="font-mono text-[11px] font-semibold">{{ invoice.documentNumber || 'Sin comprobante' }}</p>
                  <p class="font-body-sm text-[10px] text-on-surface-variant">{{ invoice.reference || (invoice.paidAt ? `Emitida: ${formatDate(invoice.issuedAt)}` : 'Pendiente de abono') }}</p>
                </td>
                <td class="px-5 py-4">
                  <div class="flex items-center justify-end gap-1">
                    <button
                      class="rounded-lg p-1.5 text-primary hover:bg-surface-container"
                      type="button"
                      aria-label="Descargar comprobante PDF"
                      title="Descargar comprobante PDF"
                      @click="downloadInvoicePdf(invoice)"
                    >
                      <span class="material-symbols-outlined text-[18px]">picture_as_pdf</span>
                    </button>
                    <button
                      v-if="invoice.status !== 'paid'"
                      class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-label-sm text-[10px] font-semibold"
                      :class="invoice.status === 'overdue' ? 'bg-error-container text-on-error-container hover:bg-error/20' : 'bg-primary-fixed text-primary hover:bg-primary hover:text-on-primary'"
                      type="button"
                      @click="openPayment(invoice)"
                    >
                      <span class="material-symbols-outlined text-[15px]">add_card</span>
                      Registrar pago
                    </button>
                    <span v-else class="inline-flex items-center gap-1 rounded-lg bg-secondary-container/50 px-2 py-1 font-label-sm text-[10px] font-semibold text-secondary">
                      <span class="material-symbols-outlined text-[14px]">task_alt</span>
                      Conciliado
                    </span>
                  </div>
                </td>
              </tr>
              <tr v-if="data.items.length === 0">
                <td colspan="7" class="px-5 py-14 text-center">
                  <span class="material-symbols-outlined text-[38px] text-outline">receipt_long</span>
                  <p class="mt-2 font-title-sm text-title-sm font-semibold">Sin facturas para este filtro</p>
                  <p class="mt-1 font-body-sm text-body-sm text-on-surface-variant">Cambia el periodo o los filtros de estado.</p>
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
          :label="`Mostrando ${data.total === 0 ? 0 : (data.page - 1) * data.limit + 1} a ${Math.min(data.total, data.page * data.limit)} de ${data.total} instituciones facturadas`"
          @update:page="page = $event"
        />
      </section>
    </template>

    <ModalShell
      :open="paymentOpen"
      title="Registrar Pago de Institución"
      description="Ingreso y conciliación manual de abonos directos, transferencias o cheques."
      width="lg"
      @close="paymentOpen = false"
    >
      <div v-if="selected" class="flex flex-col gap-4">
        <div class="flex items-center gap-3 rounded-xl bg-surface-container-low p-3">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-fixed font-title-sm font-bold text-primary">
            {{ initials(selected.tenantName) }}
          </div>
          <div class="min-w-0">
            <p class="truncate font-title-sm text-title-sm font-bold">{{ selected.tenantName }}</p>
            <p class="truncate font-body-sm text-[11px] text-on-surface-variant">{{ selected.subdomain }} · {{ formatNumber(selected.students) }} alumnos · {{ monthLabel(selected.period) }}</p>
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="payment-amount">Monto Recibido (USD)</label>
            <div class="relative">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-label-md text-label-md text-on-surface-variant">$</span>
              <input id="payment-amount" v-model.number="payment.amount" class="h-10 w-full rounded-lg border border-transparent bg-surface-container-low pl-7 pr-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" min="0" step="0.01" type="number" />
            </div>
            <p class="font-label-sm text-[10px] text-on-surface-variant">Monto facturado: {{ formatCurrency(selected.amount) }}</p>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="payment-method">Método de Liquidación</label>
            <select id="payment-method" v-model="payment.method" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15">
              <option v-for="key in statusFilters" :key="key" :value="key">{{ METHOD_LABELS[key] }}</option>
            </select>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="payment-reference">N° Operación / Referencia</label>
            <input id="payment-reference" v-model="payment.reference" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" placeholder="Ej. OP-8932014-BCP" type="text" />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="payment-date">Fecha del Depósito</label>
            <input id="payment-date" v-model="payment.paidAt" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="date" />
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="payment-notes">Notas internas</label>
          <textarea id="payment-notes" v-model="payment.notes" class="min-h-20 rounded-lg border border-transparent bg-surface-container-low px-3 py-2 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" placeholder="Observaciones de conciliación (opcional)" />
        </div>

        <div class="flex flex-col gap-1.5">
          <p class="font-label-sm text-label-sm font-semibold text-on-surface-variant">Adjuntar Voucher o Comprobante</p>
          <input ref="voucherInput" class="hidden" type="file" accept="application/pdf,image/png,image/jpeg" @change="pickVoucher" />
          <button class="flex items-center gap-3 rounded-xl border border-dashed border-surface-container-high bg-surface-container-low/60 px-3 py-3 text-left hover:bg-surface-container-low" type="button" @click="voucherInput?.click()">
            <span class="material-symbols-outlined text-[22px] text-primary">cloud_upload</span>
            <span class="min-w-0 flex-1">
              <span class="block truncate font-label-md text-label-md font-semibold">{{ voucherFile?.name || 'Seleccionar archivo PDF, PNG o JPG' }}</span>
              <span class="block font-body-sm text-[10px] text-on-surface-variant">Máximo 10 MB</span>
            </span>
          </button>
        </div>

        <p v-if="paymentError" class="rounded-lg bg-error-container/50 px-3 py-2 font-body-sm text-body-sm text-on-error-container">{{ paymentError }}</p>
      </div>

      <template #footer>
        <button class="rounded-lg px-3 py-2 font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container" type="button" @click="paymentOpen = false">Cancelar</button>
        <button
          class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary disabled:opacity-60"
          type="button"
          :disabled="paymentSaving"
          @click="submitPayment"
        >
          <span class="material-symbols-outlined text-[18px]">check_circle</span>
          {{ paymentSaving ? 'Registrando...' : 'Confirmar y Registrar Pago' }}
        </button>
      </template>
    </ModalShell>
  </div>
</template>
