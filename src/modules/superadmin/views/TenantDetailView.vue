<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import StatCard from '../components/StatCard.vue'
import StatusPill from '../components/StatusPill.vue'
import ModalShell from '../components/ModalShell.vue'
import { assetUrl, superadminService } from '../services/superadmin.service'
import { useToast } from '@/stores/toast'
import {
  downloadCsv,
  downloadInvoicePdf,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPercent,
  initials,
  monthLabel,
} from '@/shared/utils/format'
import {
  INVOICE_STATUS_LABELS,
  PLANS,
  type PlanKey,
  type TenantDetail,
  type TenantUser,
} from '../types'

const props = defineProps<{ id: string }>()
const router = useRouter()
const { notify } = useToast()

const detail = ref<TenantDetail | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const activeTab = ref<'general' | 'billing' | 'users' | 'modules'>('general')

const userRole = ref<'all' | 'director' | 'teacher'>('all')
const userSearch = ref('')

const editOpen = ref(false)
const editSaving = ref(false)
const editError = ref<string | null>(null)
const editForm = reactive({
  name: '',
  address: '',
  phone: '',
  email: '',
  website: '',
  taxId: '',
  plan: 'standard' as PlanKey,
  ratePerStudent: 0,
  billingCycle: 'monthly' as 'monthly' | 'annual',
  country: '',
  managementType: '',
  studentCapacity: 0,
  cycle: '',
})

const suspendOpen = ref(false)
const suspendLoading = ref(false)

const inviteOpen = ref(false)
const inviteSaving = ref(false)
const inviteError = ref<string | null>(null)
const inviteForm = reactive({
  name: '',
  email: '',
  role: 'teacher' as 'teacher' | 'director',
  docSerial: '',
  phone: '',
})

const credentialOpen = ref(false)
const credentialTitle = ref('')
const credentialSubtitle = ref('')
const credentialPassword = ref('')
const credentialCopied = ref(false)

const tabs = computed(() => [
  { key: 'general' as const, label: 'General & Configuración', icon: 'tune' },
  { key: 'billing' as const, label: 'Facturación', icon: 'receipt_long', badge: String(detail.value?.invoices.length ?? 0) },
  { key: 'users' as const, label: 'Usuarios Administradores', icon: 'manage_accounts', badge: String(detail.value?.users.length ?? 0) },
  { key: 'modules' as const, label: 'Módulos Habilitados', icon: 'extension' },
])

const filteredUsers = computed(() => {
  const users = detail.value?.users ?? []
  const q = userSearch.value.trim().toLowerCase()
  return users.filter((user) => {
    const matchesRole = userRole.value === 'all' || user.role === userRole.value
    const matchesQuery =
      !q ||
      [user.name, user.email, user.docSerial ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q)
    return matchesRole && matchesQuery
  })
})

const userCounts = computed(() => {
  const users = detail.value?.users ?? []
  return {
    all: users.length,
    director: users.filter((user) => user.role === 'director').length,
    teacher: users.filter((user) => user.role === 'teacher').length,
  }
})

const isSuspended = computed(() => detail.value?.billingStatus === 'suspended')

const load = async () => {
  loading.value = true
  error.value = null
  try {
    detail.value = await superadminService.tenant(props.id)
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'No se pudo cargar la institución.'
  } finally {
    loading.value = false
  }
}

const openEdit = () => {
  if (!detail.value) return
  Object.assign(editForm, {
    name: detail.value.name,
    address: detail.value.address ?? '',
    phone: detail.value.phone ?? '',
    email: detail.value.email ?? '',
    website: detail.value.website ?? '',
    taxId: detail.value.taxId ?? '',
    plan: detail.value.plan,
    ratePerStudent: detail.value.ratePerStudent,
    billingCycle: detail.value.billingCycle,
    country: detail.value.country ?? '',
    managementType: detail.value.managementType ?? '',
    studentCapacity: detail.value.studentCapacity ?? detail.value.metrics.capacity,
    cycle: detail.value.cycle ?? String(new Date().getFullYear()),
  })
  editError.value = null
  editOpen.value = true
}

const saveEdit = async () => {
  if (!detail.value || editSaving.value) return
  editSaving.value = true
  editError.value = null
  try {
    detail.value = await superadminService.updateTenant(detail.value.id, {
      name: editForm.name.trim(),
      address: editForm.address || undefined,
      phone: editForm.phone || undefined,
      email: editForm.email || undefined,
      website: editForm.website || undefined,
      taxId: editForm.taxId || undefined,
      plan: editForm.plan,
      ratePerStudent: Number(editForm.ratePerStudent),
      billingCycle: editForm.billingCycle,
      country: editForm.country || undefined,
      managementType: editForm.managementType || undefined,
      studentCapacity: Number(editForm.studentCapacity),
      cycle: editForm.cycle,
    })
    editOpen.value = false
    notify('Datos de la institución actualizados.', 'save')
  } catch (cause) {
    editError.value = cause instanceof Error ? cause.message : 'No se pudo actualizar.'
  } finally {
    editSaving.value = false
  }
}

const toggleSuspension = async () => {
  if (!detail.value || suspendLoading.value) return
  suspendLoading.value = true
  try {
    detail.value = await superadminService.updateTenant(detail.value.id, {
      billingStatus: isSuspended.value ? 'active' : 'suspended',
      isActive: isSuspended.value,
    })
    suspendOpen.value = false
    notify(
      isSuspended.value
        ? 'Institución reactivada correctamente.'
        : 'Institución suspendida. El acceso institucional queda restringido.',
      isSuspended.value ? 'verified_user' : 'pause_circle',
      isSuspended.value ? 'success' : 'info',
    )
  } catch (cause) {
    notify(cause instanceof Error ? cause.message : 'No se pudo cambiar el estado.', 'error', 'error')
  } finally {
    suspendLoading.value = false
  }
}

const openInvite = () => {
  Object.assign(inviteForm, {
    name: '',
    email: '',
    role: 'teacher',
    docSerial: '',
    phone: '',
  })
  inviteError.value = null
  inviteOpen.value = true
}

const inviteUser = async () => {
  if (!detail.value || inviteSaving.value) return
  inviteError.value = null
  if (!inviteForm.name.trim() || !inviteForm.email.trim()) {
    inviteError.value = 'Ingresa el nombre y correo del usuario.'
    return
  }
  inviteSaving.value = true
  try {
    const response = await superadminService.inviteUser(detail.value.id, {
      name: inviteForm.name.trim(),
      email: inviteForm.email.trim(),
      role: inviteForm.role,
      docSerial: inviteForm.docSerial || undefined,
      phone: inviteForm.phone || undefined,
    })
    inviteOpen.value = false
    credentialTitle.value = 'Usuario creado correctamente'
    credentialSubtitle.value = `${response.user.name} · ${response.user.email}`
    credentialPassword.value = response.tempPassword
    credentialCopied.value = false
    credentialOpen.value = true
    await load()
  } catch (cause) {
    inviteError.value = cause instanceof Error ? cause.message : 'No se pudo crear el usuario.'
  } finally {
    inviteSaving.value = false
  }
}

const toggleUser = async (user: TenantUser) => {
  try {
    const updated = await superadminService.toggleUser(user.id, !user.isActive)
    const index = detail.value?.users.findIndex((item) => item.id === user.id) ?? -1
    if (detail.value && index >= 0) detail.value.users[index] = updated
    notify(
      updated.isActive ? 'Usuario activado.' : 'Usuario desactivado.',
      updated.isActive ? 'toggle_on' : 'toggle_off',
      updated.isActive ? 'success' : 'info',
    )
  } catch (cause) {
    notify(cause instanceof Error ? cause.message : 'No se pudo cambiar el estado.', 'error', 'error')
  }
}

const generateTempPassword = async (user: TenantUser) => {
  try {
    const response = await superadminService.tempPassword(user.id)
    credentialTitle.value = 'Contraseña temporal generada'
    credentialSubtitle.value = `${user.name} · ${user.email}`
    credentialPassword.value = response.password
    credentialCopied.value = false
    credentialOpen.value = true
  } catch (cause) {
    notify(cause instanceof Error ? cause.message : 'No se pudo generar la clave.', 'error', 'error')
  }
}

const copyCredential = async () => {
  await navigator.clipboard.writeText(credentialPassword.value)
  credentialCopied.value = true
  window.setTimeout(() => (credentialCopied.value = false), 1800)
  notify('Credencial copiada al portapapeles.', 'content_copy')
}

const copySubdomain = async () => {
  if (!detail.value) return
  await navigator.clipboard.writeText(detail.value.subdomain)
  notify('Subdominio copiado al portapapeles.', 'content_copy')
}

const exportInvoices = () => {
  const invoices = detail.value?.invoices ?? []
  downloadCsv(
    `facturacion-${detail.value?.code ?? 'tenant'}.csv`,
    ['Periodo', 'Alumnos', 'Tarifa', 'Monto', 'Estado', 'Comprobante', 'Emitida', 'Vencimiento', 'Pagada'],
    invoices.map((invoice) => [
      invoice.period,
      invoice.students,
      invoice.rate,
      invoice.amount,
      INVOICE_STATUS_LABELS[invoice.status],
      invoice.documentNumber ?? '',
      invoice.issuedAt,
      invoice.dueAt,
      invoice.paidAt ?? '',
    ]),
  )
  notify('Historial de facturación exportado.', 'download')
}

watch(
  () => props.id,
  () => {
    activeTab.value = 'general'
    load()
  },
)

onMounted(load)
</script>

<template>
  <div>
    <div v-if="loading" class="space-y-4">
      <div class="h-40 animate-pulse rounded-2xl bg-surface-container-lowest"></div>
      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div v-for="item in 4" :key="item" class="h-[150px] animate-pulse rounded-2xl bg-surface-container-lowest"></div>
      </div>
    </div>

    <div v-else-if="error" class="flex flex-col items-center rounded-2xl border border-surface-container bg-surface-container-lowest px-6 py-16 text-center">
      <span class="material-symbols-outlined text-[44px] text-outline">domain_disabled</span>
      <p class="mt-3 font-title-md text-title-md font-semibold">No se pudo cargar la institución</p>
      <p class="mt-1 max-w-md font-body-sm text-body-sm text-on-surface-variant">{{ error }}</p>
      <div class="mt-4 flex gap-2">
        <button class="rounded-lg border border-surface-container px-4 py-2 font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container-low" type="button" @click="router.push('/instituciones')">
          Volver a colegios
        </button>
        <button class="rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary" type="button" @click="load">
          Reintentar
        </button>
      </div>
    </div>

    <template v-else-if="detail">
      <div class="mb-5 flex flex-col gap-4 rounded-2xl border border-surface-container/70 bg-surface-container-lowest p-5 shadow-sm lg:flex-row lg:items-start lg:justify-between">
        <div class="flex items-start gap-4">
          <div class="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary-fixed text-primary">
            <img v-if="detail.logo" :src="assetUrl(detail.logo)" :alt="detail.name" class="h-full w-full object-contain p-1" />
            <span v-else class="font-headline-sm text-headline-sm font-bold">{{ initials(detail.name) }}</span>
          </div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="font-headline-sm text-headline-sm font-bold tracking-tight">{{ detail.name }}</h1>
              <StatusPill :status="detail.billingStatus" />
              <span class="rounded bg-surface-container px-1.5 py-0.5 font-mono text-[9px] text-on-surface-variant">#{{ detail.id }}</span>
            </div>
            <div class="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-body-sm text-body-sm text-on-surface-variant">
              <span class="inline-flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">link</span>
                {{ detail.subdomain }}
                <button class="text-primary hover:opacity-70" type="button" aria-label="Copiar subdominio" @click="copySubdomain">
                  <span class="material-symbols-outlined text-[14px]">content_copy</span>
                </button>
              </span>
              <span class="inline-flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">location_on</span>
                {{ detail.address || 'Sin dirección registrada' }}
              </span>
              <span v-if="detail.cycle" class="inline-flex items-center gap-1">
                <span class="material-symbols-outlined text-[15px]">calendar_month</span>
                Ciclo {{ detail.cycle }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <router-link
            to="/instituciones"
            class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-surface-container bg-surface-container-lowest px-3 font-label-sm text-label-sm font-semibold text-on-surface-variant hover:bg-surface-container-low"
          >
            <span class="material-symbols-outlined text-[17px]">arrow_back</span>
            Volver
          </router-link>
          <button class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-surface-container bg-surface-container-lowest px-3 font-label-sm text-label-sm font-semibold text-primary hover:bg-surface-container-low" type="button" @click="openEdit">
            <span class="material-symbols-outlined text-[17px]">edit</span>
            Editar
          </button>
          <button
            class="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 font-label-sm text-label-sm font-semibold"
            :class="isSuspended ? 'bg-secondary-container text-on-secondary-container' : 'bg-error-container/60 text-on-error-container'"
            type="button"
            @click="suspendOpen = true"
          >
            <span class="material-symbols-outlined text-[17px]">{{ isSuspended ? 'play_circle' : 'pause_circle' }}</span>
            {{ isSuspended ? 'Reactivar' : 'Suspender' }}
          </button>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Alumnos Facturables"
          :value="formatNumber(detail.metrics.students)"
          icon="groups"
          :caption="detail.metrics.capacity > 0 ? `${formatPercent(detail.metrics.occupancy)} de capacidad contratada` : 'Capacidad no definida'"
          :detail="`Cupo: ${formatNumber(detail.metrics.capacity)}`"
          :progress="detail.metrics.occupancy"
          tone="primary"
        />
        <StatCard
          label="MRR / Facturación Mes"
          :value="formatCurrency(detail.metrics.mrr)"
          icon="payments"
          :caption="`${detail.planLabel} · ${formatCurrency(detail.ratePerStudent)} / alumno`"
          :detail="`Ciclo de cobro ${detail.billingCycle === 'annual' ? 'anual' : 'mensual'}`"
          tone="secondary"
        />
        <StatCard
          label="Personal de la Institución"
          :value="`${formatNumber(detail.metrics.staff)} staff`"
          icon="badge"
          :caption="`${detail.metrics.teachers} docentes · ${detail.metrics.directors} directores`"
          :detail="`${formatNumber(detail.metrics.families)} ${detail.metrics.families === 1 ? 'familia vinculada' : 'familias vinculadas'}`"
          tone="tertiary"
        />
        <StatCard
          label="Estado de Cobranza"
          :value="isSuspended ? 'Suspendido' : detail.billingStatus === 'grace' ? 'En gracia' : detail.billingStatus === 'trial' ? 'Trial' : 'Al día'"
          icon="account_balance_wallet"
          :caption="isSuspended ? 'Acceso institucional restringido' : 'Sin procesos automáticos de cobro'"
          :detail="`Último comprobante: ${detail.invoices[0]?.documentNumber ?? '—'}`"
          :tone="isSuspended ? 'error' : 'secondary'"
        />
      </div>

      <div class="mt-5 overflow-x-auto">
        <div class="flex min-w-max items-center gap-1.5">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 font-title-sm text-title-sm transition-colors"
            :class="
              activeTab === tab.key
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
            "
            type="button"
            @click="activeTab = tab.key"
          >
            <span class="material-symbols-outlined text-[18px]">{{ tab.icon }}</span>
            {{ tab.label }}
            <span
              v-if="tab.badge"
              class="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
              :class="activeTab === tab.key ? 'bg-white/20' : 'bg-surface-container-high text-primary'"
            >
              {{ tab.badge }}
            </span>
          </button>
        </div>
      </div>

      <div v-if="activeTab === 'general'" class="mt-4 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section class="rounded-2xl border border-surface-container/70 bg-surface-container-lowest p-5 shadow-sm">
          <div class="mb-4 flex items-center gap-2">
            <span class="material-symbols-outlined text-[20px] text-primary">apartment</span>
            <div>
              <h2 class="font-title-md text-title-md font-bold">Información Institucional &amp; Registro Fiscal</h2>
              <p class="font-body-sm text-body-sm text-on-surface-variant">Datos formales para contratación SaaS y soporte legal.</p>
            </div>
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <div class="rounded-xl bg-surface-container-low p-3">
              <p class="font-label-sm text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Razón social</p>
              <p class="mt-1 font-label-md text-label-md font-semibold">{{ detail.name }}</p>
            </div>
            <div class="rounded-xl bg-surface-container-low p-3">
              <p class="font-label-sm text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">RUC / Identificación</p>
              <p class="mt-1 font-mono font-label-md text-label-md font-semibold">{{ detail.taxId || 'No registrado' }}</p>
            </div>
            <div class="rounded-xl bg-surface-container-low p-3">
              <p class="font-label-sm text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Plan contratado</p>
              <p class="mt-1 font-label-md text-label-md font-semibold">{{ detail.planLabel }}</p>
              <p class="font-body-sm text-[11px] text-on-surface-variant">{{ formatCurrency(detail.ratePerStudent) }} por alumno</p>
            </div>
            <div class="rounded-xl bg-surface-container-low p-3">
              <p class="font-label-sm text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Gestión institucional</p>
              <p class="mt-1 font-label-md text-label-md font-semibold">{{ detail.managementType || 'No registrada' }}</p>
            </div>
            <div class="rounded-xl bg-surface-container-low p-3">
              <p class="font-label-sm text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Contacto institucional</p>
              <p class="mt-1 font-label-md text-label-md font-semibold">{{ detail.email || 'Sin correo' }}</p>
              <p class="font-body-sm text-[11px] text-on-surface-variant">{{ detail.phone || 'Sin teléfono' }}</p>
            </div>
            <div class="rounded-xl bg-surface-container-low p-3">
              <p class="font-label-sm text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Fecha de alta</p>
              <p class="mt-1 font-label-md text-label-md font-semibold">{{ formatDate(detail.createdAt) }}</p>
              <p class="font-body-sm text-[11px] text-on-surface-variant">Registro en la plataforma</p>
            </div>
          </div>
        </section>

        <section class="rounded-2xl border border-surface-container/70 bg-surface-container-lowest p-5 shadow-sm">
          <div class="mb-4 flex items-center gap-2">
            <span class="material-symbols-outlined text-[20px] text-primary">support_agent</span>
            <div>
              <h2 class="font-title-md text-title-md font-bold">Punto de Contacto</h2>
              <p class="font-body-sm text-body-sm text-on-surface-variant">Responsable institucional registrado.</p>
            </div>
          </div>
          <div v-if="detail.director" class="flex flex-col gap-3">
            <div class="flex items-center gap-3">
              <div class="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-on-primary font-title-sm font-bold">
                {{ initials(detail.director.name) }}
              </div>
              <div class="min-w-0">
                <p class="truncate font-title-sm text-title-sm font-bold">{{ detail.director.name }}</p>
                <p class="truncate font-body-sm text-[11px] text-on-surface-variant">Director General</p>
              </div>
            </div>
            <div class="rounded-xl bg-surface-container-low p-3">
              <p class="flex items-center gap-1.5 truncate font-body-sm text-body-sm">
                <span class="material-symbols-outlined text-[16px] text-on-surface-variant">mail</span>
                {{ detail.director.email }}
              </p>
              <p class="mt-1.5 flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
                <span class="material-symbols-outlined text-[16px]">phone</span>
                {{ detail.director.phone || 'Sin teléfono registrado' }}
              </p>
            </div>
            <button class="rounded-lg bg-surface-container-low py-2 font-label-sm text-label-sm font-semibold text-primary hover:bg-surface-container" type="button" @click="activeTab = 'users'">
              Gestionar usuarios del colegio
            </button>
          </div>
          <p v-else class="font-body-sm text-body-sm text-on-surface-variant">No hay un director registrado.</p>
        </section>
      </div>

      <section v-else-if="activeTab === 'billing'" class="mt-4 overflow-hidden rounded-2xl border border-surface-container/70 bg-surface-container-lowest shadow-sm">
        <div class="flex flex-col gap-3 border-b border-surface-container px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 class="font-title-lg text-title-lg font-bold">Historial de Facturación</h2>
            <p class="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">Comprobantes emitidos para la institución.</p>
          </div>
          <button class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-surface-container-low px-3 font-label-md text-label-md font-semibold text-primary hover:bg-surface-container" type="button" @click="exportInvoices">
            <span class="material-symbols-outlined text-[17px]">download</span>
            Exportar historial
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[760px] text-left">
            <thead>
              <tr class="bg-surface-container-low/70 font-label-sm text-label-sm uppercase tracking-wide text-on-surface-variant">
                <th class="px-5 py-3 font-semibold">Periodo</th>
                <th class="px-5 py-3 font-semibold">Alumnos</th>
                <th class="px-5 py-3 font-semibold">Tarifa</th>
                <th class="px-5 py-3 font-semibold">Monto</th>
                <th class="px-5 py-3 font-semibold">Estado</th>
                <th class="px-5 py-3 font-semibold">Comprobante</th>
                <th class="px-5 py-3 text-right font-semibold">PDF</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container/70">
              <tr v-for="invoice in detail.invoices" :key="invoice.id">
                <td class="px-5 py-4 font-label-md text-label-md font-semibold">{{ monthLabel(invoice.period) }}</td>
                <td class="px-5 py-4 font-body-sm text-body-sm">{{ formatNumber(invoice.students) }}</td>
                <td class="px-5 py-4 font-body-sm text-body-sm">{{ formatCurrency(invoice.rate) }}</td>
                <td class="px-5 py-4 font-label-md text-label-md font-bold">{{ formatCurrency(invoice.amount) }}</td>
                <td class="px-5 py-4"><StatusPill :status="invoice.status" :label="INVOICE_STATUS_LABELS[invoice.status]" /></td>
                <td class="px-5 py-4">
                  <p class="font-mono text-[11px]">{{ invoice.documentNumber || '—' }}</p>
                  <p class="font-body-sm text-[10px] text-on-surface-variant">{{ invoice.paidAt ? `Pagada ${formatDate(invoice.paidAt)}` : `Vence ${formatDate(invoice.dueAt)}` }}</p>
                </td>
                <td class="px-5 py-4 text-right">
                  <button class="rounded-lg p-1.5 text-primary hover:bg-surface-container" type="button" aria-label="Descargar factura PDF" @click="downloadInvoicePdf(invoice)">
                    <span class="material-symbols-outlined text-[19px]">picture_as_pdf</span>
                  </button>
                </td>
              </tr>
              <tr v-if="detail.invoices.length === 0">
                <td colspan="7" class="px-5 py-10 text-center font-body-sm text-body-sm text-on-surface-variant">
                  No hay comprobantes emitidos para esta institución.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section v-else-if="activeTab === 'users'" class="mt-4 overflow-hidden rounded-2xl border border-surface-container/70 bg-surface-container-lowest shadow-sm">
        <div class="flex flex-col gap-3 border-b border-surface-container px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 class="font-title-lg text-title-lg font-bold">Gestión de Usuarios del Colegio</h2>
            <p class="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">Administración de credenciales, roles y acceso del personal institucional.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="relative">
              <span class="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant">search</span>
              <input v-model="userSearch" class="h-9 w-56 rounded-lg border border-transparent bg-surface-container-low pl-9 pr-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" placeholder="Buscar usuario o email..." type="text" />
            </div>
            <button class="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 font-label-sm text-label-sm font-semibold text-on-primary hover:bg-primary-container" type="button" @click="openInvite">
              <span class="material-symbols-outlined text-[17px]">person_add</span>
              Crear Usuario
            </button>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-1.5 border-b border-surface-container px-5 py-3">
          <button
            v-for="filter in [
              { key: 'all', label: 'Todos', count: userCounts.all },
              { key: 'director', label: 'Directores', count: userCounts.director },
              { key: 'teacher', label: 'Docentes', count: userCounts.teacher },
            ]"
            :key="filter.key"
            class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-label-sm text-label-sm font-semibold"
            :class="userRole === filter.key ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'"
            type="button"
            @click="userRole = filter.key as 'all' | 'director' | 'teacher'"
          >
            {{ filter.label }}
            <span class="rounded-full px-1.5 py-0.5 text-[9px]" :class="userRole === filter.key ? 'bg-white/20' : 'bg-surface-container'">{{ filter.count }}</span>
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[840px] text-left">
            <thead>
              <tr class="bg-surface-container-low/70 font-label-sm text-label-sm uppercase tracking-wide text-on-surface-variant">
                <th class="px-5 py-3 font-semibold">Usuario &amp; Credencial</th>
                <th class="px-5 py-3 font-semibold">Rol Asignado</th>
                <th class="px-5 py-3 font-semibold">Último Acceso</th>
                <th class="px-5 py-3 font-semibold">Estado</th>
                <th class="px-5 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-surface-container/70">
              <tr v-for="user in filteredUsers" :key="user.id" class="transition-colors hover:bg-surface-container-low/40">
                <td class="px-5 py-4">
                  <div class="flex items-center gap-3">
                    <div class="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-surface-container-high font-label-sm text-label-sm font-bold text-primary">
                      {{ initials(user.name) }}
                    </div>
                    <div class="min-w-0">
                      <p class="truncate font-label-md text-label-md font-semibold">{{ user.name }}</p>
                      <p class="truncate font-body-sm text-[11px] text-on-surface-variant">{{ user.email }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-5 py-4">
                  <span class="inline-flex items-center gap-1.5 rounded-full bg-surface-container px-2.5 py-1 font-label-sm text-[10px] font-semibold text-on-surface-variant">
                    <span class="material-symbols-outlined text-[14px]">{{ user.role === 'director' ? 'stars' : 'badge' }}</span>
                    {{ user.roleLabel }}
                  </span>
                </td>
                <td class="px-5 py-4">
                  <p class="font-body-sm text-body-sm">{{ formatDateTime(user.lastLoginAt) }}</p>
                  <p class="font-body-sm text-[10px] text-on-surface-variant">{{ user.docSerial || 'Sin documento' }}</p>
                </td>
                <td class="px-5 py-4">
                  <StatusPill :status="user.isActive ? 'active' : 'inactive'" :label="user.isActive ? 'Activo' : 'Inactivo'" />
                </td>
                <td class="px-5 py-4">
                  <div class="flex items-center justify-end gap-1">
                    <button class="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-label-sm text-[10px] font-semibold text-primary hover:bg-surface-container-low" type="button" @click="generateTempPassword(user)">
                      <span class="material-symbols-outlined text-[15px]">key</span>
                      Clave temporal
                    </button>
                    <button class="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-label-sm text-[10px] font-semibold" :class="user.isActive ? 'text-error hover:bg-error-container/40' : 'text-secondary hover:bg-secondary-container/40'" type="button" @click="toggleUser(user)">
                      <span class="material-symbols-outlined text-[15px]">{{ user.isActive ? 'toggle_off' : 'toggle_on' }}</span>
                      {{ user.isActive ? 'Desactivar' : 'Activar' }}
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="filteredUsers.length === 0">
                <td colspan="5" class="px-5 py-10 text-center font-body-sm text-body-sm text-on-surface-variant">
                  No hay usuarios que coincidan con el filtro.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section v-else class="mt-4 rounded-2xl border border-surface-container/70 bg-surface-container-lowest p-5 shadow-sm">
        <div class="mb-4">
          <h2 class="font-title-lg text-title-lg font-bold">Módulos Habilitados</h2>
          <p class="mt-0.5 font-body-sm text-body-sm text-on-surface-variant">Funcionalidades disponibles para esta institución dentro de la plataforma.</p>
        </div>
        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <article v-for="module in detail.modules" :key="module.key" class="rounded-xl border border-surface-container bg-surface-container-low/50 p-4">
            <div class="flex items-start justify-between gap-2">
              <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                <span class="material-symbols-outlined text-[21px]">{{ module.icon }}</span>
              </span>
              <StatusPill :status="module.active ? 'active' : 'inactive'" :label="module.active ? 'Disponible' : 'No disponible'" />
            </div>
            <h3 class="mt-3 font-title-sm text-title-sm font-bold">{{ module.name }}</h3>
            <p class="mt-1 font-body-sm text-body-sm leading-relaxed text-on-surface-variant">{{ module.description }}</p>
          </article>
        </div>
      </section>
    </template>

    <ModalShell
      :open="editOpen"
      title="Editar Institución"
      description="Actualiza los datos institucionales y la configuración de facturación."
      width="lg"
      @close="editOpen = false"
    >
      <form class="grid gap-4 sm:grid-cols-2" @submit.prevent="saveEdit">
        <div class="flex flex-col gap-1.5 sm:col-span-2">
          <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-name">Nombre de la institución</label>
          <input id="edit-name" v-model="editForm.name" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-md text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="text" />
        </div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-tax">RUC / Identificación</label><input id="edit-tax" v-model="editForm.taxId" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="text" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-phone">Teléfono</label><input id="edit-phone" v-model="editForm.phone" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="tel" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-email">Correo institucional</label><input id="edit-email" v-model="editForm.email" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="email" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-website">Sitio web</label><input id="edit-website" v-model="editForm.website" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="text" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-address">Dirección</label><input id="edit-address" v-model="editForm.address" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="text" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-country">País</label><input id="edit-country" v-model="editForm.country" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="text" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-management">Gestión</label><input id="edit-management" v-model="editForm.managementType" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="text" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-plan">Plan</label><select id="edit-plan" v-model="editForm.plan" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15"><option v-for="(value, key) in PLANS" :key="key" :value="key">{{ value.label }}</option></select></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-rate">Tarifa por alumno (USD)</label><input id="edit-rate" v-model.number="editForm.ratePerStudent" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" min="0" step="0.01" type="number" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-cycle">Ciclo de facturación</label><select id="edit-cycle" v-model="editForm.billingCycle" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15"><option value="monthly">Mensual</option><option value="annual">Anual</option></select></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-capacity">Capacidad de alumnos</label><input id="edit-capacity" v-model.number="editForm.studentCapacity" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" min="0" type="number" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="edit-cycle-year">Ciclo escolar</label><input id="edit-cycle-year" v-model="editForm.cycle" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="text" /></div>
        <p v-if="editError" class="font-body-sm text-body-sm text-error sm:col-span-2">{{ editError }}</p>
        <div class="flex justify-end gap-2 border-t border-surface-container pt-4 sm:col-span-2">
          <button class="rounded-lg px-3 py-2 font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container" type="button" @click="editOpen = false">Cancelar</button>
          <button class="rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary disabled:opacity-60" type="submit" :disabled="editSaving">{{ editSaving ? 'Guardando...' : 'Guardar cambios' }}</button>
        </div>
      </form>
    </ModalShell>

    <ModalShell
      :open="suspendOpen"
      :title="isSuspended ? 'Reactivar institución' : 'Suspender institución'"
      :description="isSuspended ? 'La institución recuperará el acceso a la plataforma.' : 'El acceso institucional quedará restringido hasta registrar el pago.'"
      width="md"
      @close="suspendOpen = false"
    >
      <p class="font-body-sm text-body-sm leading-relaxed text-on-surface-variant">
        {{ isSuspended
          ? 'Al reactivar, el estado de facturación volverá a activo y los usuarios del colegio podrán iniciar sesión nuevamente.'
          : 'La suspensión no elimina datos ni usuarios. Puedes reactivar la institución cuando se regularice el pago.' }}
      </p>
      <template #footer>
        <button class="rounded-lg px-3 py-2 font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container" type="button" @click="suspendOpen = false">Cancelar</button>
        <button
          class="rounded-lg px-4 py-2 font-label-md text-label-md font-semibold"
          :class="isSuspended ? 'bg-secondary text-on-secondary' : 'bg-error text-on-error'"
          type="button"
          :disabled="suspendLoading"
          @click="toggleSuspension"
        >
          {{ suspendLoading ? 'Procesando...' : isSuspended ? 'Reactivar institución' : 'Suspender institución' }}
        </button>
      </template>
    </ModalShell>

    <ModalShell
      :open="inviteOpen"
      title="Crear Usuario del Colegio"
      description="Se generará una credencial temporal para el nuevo usuario."
      width="md"
      @close="inviteOpen = false"
    >
      <form class="flex flex-col gap-4" @submit.prevent="inviteUser">
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="invite-name">Nombre completo</label><input id="invite-name" v-model="inviteForm.name" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="text" /></div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="invite-email">Correo institucional</label><input id="invite-email" v-model="inviteForm.email" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="email" /></div>
        <div class="grid gap-3 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="invite-role">Rol</label><select id="invite-role" v-model="inviteForm.role" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15"><option value="teacher">Docente</option><option value="director">Director General</option></select></div>
          <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="invite-doc">DNI / Pasaporte</label><input id="invite-doc" v-model="inviteForm.docSerial" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="text" /></div>
        </div>
        <div class="flex flex-col gap-1.5"><label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="invite-phone">Teléfono</label><input id="invite-phone" v-model="inviteForm.phone" class="h-10 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" type="tel" /></div>
        <p v-if="inviteError" class="font-body-sm text-body-sm text-error">{{ inviteError }}</p>
        <div class="flex justify-end gap-2 border-t border-surface-container pt-4">
          <button class="rounded-lg px-3 py-2 font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container" type="button" @click="inviteOpen = false">Cancelar</button>
          <button class="rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary disabled:opacity-60" type="submit" :disabled="inviteSaving">{{ inviteSaving ? 'Creando...' : 'Crear usuario' }}</button>
        </div>
      </form>
    </ModalShell>

    <ModalShell
      :open="credentialOpen"
      :title="credentialTitle"
      :description="credentialSubtitle"
      width="md"
      @close="credentialOpen = false"
    >
      <div class="rounded-xl border border-primary/20 bg-primary-fixed/40 p-4">
        <p class="font-label-sm text-label-sm font-bold uppercase tracking-wide text-primary">Contraseña temporal</p>
        <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
          <code class="break-all font-mono text-title-md font-bold">{{ credentialPassword }}</code>
          <button class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-label-sm text-label-sm font-semibold text-on-primary" type="button" @click="copyCredential">
            <span class="material-symbols-outlined text-[16px]">{{ credentialCopied ? 'check' : 'content_copy' }}</span>
            {{ credentialCopied ? 'Copiada' : 'Copiar' }}
          </button>
        </div>
      </div>
      <p class="mt-3 font-body-sm text-[11px] leading-relaxed text-on-surface-variant">
        Esta contraseña expira cuando el usuario la cambie. Compártela por un canal seguro.
      </p>
      <template #footer>
        <button class="rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary" type="button" @click="credentialOpen = false">Entendido</button>
      </template>
    </ModalShell>
  </div>
</template>
