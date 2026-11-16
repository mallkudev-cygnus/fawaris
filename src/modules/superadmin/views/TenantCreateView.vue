<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import PageHeader from '../components/PageHeader.vue'
import ModalShell from '../components/ModalShell.vue'
import { superadminService } from '../services/superadmin.service'
import { useToast } from '@/stores/toast'
import { formatCurrency, formatNumber } from '@/shared/utils/format'
import { PLANS, type CreateTenantResponse, type PlanKey } from '../types'

const router = useRouter()
const { notify } = useToast()
const DRAFT_KEY = 'fawaris_tenant_draft'

const form = reactive({
  name: '',
  code: '',
  taxId: '',
  estimatedStudents: 500,
  country: 'Perú',
  managementType: 'Privada Independiente',
  address: '',
  phone: '',
  email: '',
  plan: 'standard' as PlanKey,
  ratePerStudent: 0.7,
  billingCycle: 'monthly' as 'monthly' | 'annual',
  directorName: '',
  directorEmail: '',
  directorPhone: '',
  directorDoc: '',
  cycle: String(new Date().getFullYear()),
})

const slugTouched = ref(false)
const logoFile = ref<File | null>(null)
const logoPreview = ref('')
const logoInput = ref<HTMLInputElement | null>(null)
const submitting = ref(false)
const error = ref<string | null>(null)
const successOpen = ref(false)
const result = ref<CreateTenantResponse | null>(null)
const copied = ref(false)

const monthlyTotal = computed(
  () => Number(form.estimatedStudents || 0) * Number(form.ratePerStudent || 0),
)
const annualTotal = computed(() =>
  form.billingCycle === 'annual' ? monthlyTotal.value * 12 : monthlyTotal.value,
)
const subdomain = computed(() => `${form.code || 'subdominio'}.eduagenda.pe`)

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

watch(
  () => form.name,
  (value) => {
    if (!slugTouched.value) form.code = slugify(value)
  },
)

const applyPlanRate = () => {
  form.ratePerStudent = PLANS[form.plan].rate
}

watch(
  () => form.code,
  (value) => {
    const clean = value.toLowerCase().replace(/[^a-z0-9-]/g, '')
    if (clean !== value) form.code = clean
  },
)

const chooseTemplate = () => {
  Object.assign(form, {
    name: 'Colegio Innova Schools San Isidro',
    code: 'innovaschools',
    taxId: '20601834921',
    estimatedStudents: 650,
    country: 'Perú',
    managementType: 'Privada / Consorcio de Colegios',
    address: 'Av. Javier Prado 1550, San Isidro, Lima',
    phone: '01 421 8890',
    email: 'contacto@innovaschools.edu.pe',
    plan: 'enterprise',
    ratePerStudent: 0.68,
    billingCycle: 'annual',
    directorName: 'Dra. María Elena Fernández',
    directorEmail: 'direccion@innovaschools.edu.pe',
    directorPhone: '+51 984 210 934',
    directorDoc: '09847122',
    cycle: String(new Date().getFullYear()),
  })
  slugTouched.value = true
  notify('Plantilla modelo cargada en el formulario.', 'auto_fix_high', 'info')
}

const saveDraft = () => {
  localStorage.setItem(DRAFT_KEY, JSON.stringify(form))
  notify('Borrador guardado en este navegador.', 'bookmark_added', 'info')
}

const restoreDraft = () => {
  const raw = localStorage.getItem(DRAFT_KEY)
  if (!raw) return
  try {
    const draft = JSON.parse(raw) as Partial<typeof form>
    Object.assign(form, draft)
    slugTouched.value = true
    notify('Se restauró el borrador guardado.', 'history', 'info')
  } catch {
    localStorage.removeItem(DRAFT_KEY)
  }
}

const pickLogo = (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  if (file.size > 5 * 1024 * 1024) {
    notify('El logo no debe superar los 5 MB.', 'error', 'error')
    return
  }
  logoFile.value = file
  if (logoPreview.value) URL.revokeObjectURL(logoPreview.value)
  logoPreview.value = URL.createObjectURL(file)
}

const clearLogo = () => {
  if (logoPreview.value) URL.revokeObjectURL(logoPreview.value)
  logoPreview.value = ''
  logoFile.value = null
  if (logoInput.value) logoInput.value.value = ''
}

const validate = () => {
  if (!form.name.trim()) return 'Ingresa el nombre oficial de la institución.'
  if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(form.code)) return 'El slug debe tener entre 3 y 40 caracteres alfanuméricos o guiones.'
  if (!form.taxId.trim()) return 'Ingresa el RUC o identificación fiscal.'
  if (!form.estimatedStudents || form.estimatedStudents < 1) return 'El alumnado estimado debe ser mayor a cero.'
  if (!form.directorName.trim()) return 'Ingresa el nombre del director.'
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.directorEmail)) return 'Ingresa un correo válido para el director.'
  return null
}

const submit = async () => {
  error.value = validate()
  if (error.value) return
  submitting.value = true
  try {
    const created = await superadminService.createTenant({
      name: form.name.trim(),
      code: form.code,
      taxId: form.taxId.trim(),
      estimatedStudents: Number(form.estimatedStudents),
      country: form.country,
      managementType: form.managementType,
      plan: form.plan,
      ratePerStudent: Number(form.ratePerStudent),
      billingCycle: form.billingCycle,
      directorName: form.directorName.trim(),
      directorEmail: form.directorEmail.trim(),
      directorPhone: form.directorPhone || undefined,
      directorDoc: form.directorDoc || undefined,
      address: form.address || undefined,
      phone: form.phone || undefined,
      email: form.email || undefined,
      cycle: form.cycle,
    })

    if (logoFile.value) {
      try {
        const uploaded = await superadminService.uploadLogo(logoFile.value)
        await superadminService.updateTenant(created.id, { logo: uploaded.url })
      } catch {
        notify('La institución se creó, pero el logo no pudo subirse.', 'warning', 'info')
      }
    }

    result.value = created
    successOpen.value = true
    localStorage.removeItem(DRAFT_KEY)
    notify('Institución aprovisionada correctamente.', 'domain_add')
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'No se pudo crear la institución.'
  } finally {
    submitting.value = false
  }
}

const copyPassword = async () => {
  if (!result.value) return
  await navigator.clipboard.writeText(result.value.tempPassword)
  copied.value = true
  window.setTimeout(() => (copied.value = false), 1800)
  notify('Credencial copiada al portapapeles.', 'content_copy')
}

const goDetail = () => {
  if (!result.value) return
  router.push(`/instituciones/${result.value.id}`)
}

onMounted(restoreDraft)
</script>

<template>
  <div>
    <PageHeader
      title="Nueva Institución Educativa"
      badge="Tenant Provisioning"
      subtitle="Configura el espacio multi-inquilino de la institución y la cuenta del director para administración escolar."
      :breadcrumbs="[{ label: 'Superadmin' }, { label: 'Colegios (Tenants)', to: '/instituciones' }, { label: 'Nuevo Tenant' }]"
    >
      <template #actions>
        <button
          class="inline-flex h-10 items-center gap-2 rounded-lg border border-surface-container bg-surface-container-lowest px-3 font-label-md text-label-md font-semibold text-primary shadow-sm hover:bg-surface-container-low"
          type="button"
          @click="chooseTemplate"
        >
          <span class="material-symbols-outlined text-[18px]">auto_fix_high</span>
          Cargar Plantilla Modelo
        </button>
      </template>
    </PageHeader>

    <div class="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
      <div class="flex flex-col gap-5">
        <section class="rounded-2xl border border-surface-container/70 bg-surface-container-lowest p-5 shadow-sm sm:p-6">
          <div class="mb-5 flex items-start gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-fixed text-primary">
              <span class="material-symbols-outlined text-[21px]">account_balance</span>
            </span>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="font-title-md text-title-md font-bold">1. Información de la Institución</h2>
                <span class="rounded bg-surface-container px-1.5 py-0.5 font-mono text-[9px] text-on-surface-variant">SEC_01</span>
              </div>
              <p class="font-body-sm text-body-sm text-on-surface-variant">Datos formales y de identificación para el campus virtual.</p>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div class="flex flex-col gap-1.5 sm:col-span-2">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-name">Nombre Oficial del Colegio / Institución Educativa *</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">domain</span>
                <input id="tenant-name" v-model="form.name" placeholder="Ej. Colegio San Ignacio" class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-body-md text-body-md outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="text" />
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-slug">Slug / Subdominio *</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">link</span>
                <input
                  id="tenant-slug" placeholder="colegio-san-ignacio"
                  v-model="form.code"
                  class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-mono text-body-sm outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15"
                  type="text"
                  @input="slugTouched = true"
                />
              </div>
              <p class="font-label-sm text-[10px] text-on-surface-variant">{{ subdomain }}</p>
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-tax">RUC / Identificación Fiscal *</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">badge</span>
                <input id="tenant-tax" v-model="form.taxId" placeholder="20549281901" class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-mono text-body-sm outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="text" />
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-students">Alumnado Estimado *</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">groups</span>
                <input id="tenant-students" v-model.number="form.estimatedStudents" class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-body-md text-body-md outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" min="1" type="number" />
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-country">País &amp; Jurisdicción</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">public</span>
                <select id="tenant-country" v-model="form.country" class="h-11 w-full appearance-none rounded-lg border border-transparent bg-surface-container-low pl-11 pr-8 font-body-md text-body-md outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/15">
                  <option>Perú</option>
                  <option>Colombia</option>
                  <option>Chile</option>
                  <option>México</option>
                </select>
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-management">Tipo de Gestión Institucional</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">apartment</span>
                <select id="tenant-management" v-model="form.managementType" class="h-11 w-full appearance-none rounded-lg border border-transparent bg-surface-container-low pl-11 pr-8 font-body-md text-body-sm outline-none focus:border-primary/30 focus:ring-2 focus:ring-primary/15">
                  <option>Privada Independiente</option>
                  <option>Privada / Consorcio de Colegios</option>
                  <option>Parroquial / Subvencionada</option>
                  <option>Pública Experimental</option>
                  <option>Convenio Institucional</option>
                </select>
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-address">Dirección</label>
              <input id="tenant-address" v-model="form.address" placeholder="Distrito, ciudad y dirección" class="h-11 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-md text-body-sm outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="text" />
            </div>

            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-phone">Teléfono Institucional</label>
              <input id="tenant-phone" v-model="form.phone" placeholder="01 421 8890" class="h-11 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-md text-body-sm outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="tel" />
            </div>

            <div class="flex flex-col gap-1.5 sm:col-span-2">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-email">Correo Institucional de Contacto</label>
              <input id="tenant-email" v-model="form.email" placeholder="contacto@colegio.edu.pe" class="h-11 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-md text-body-md outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="email" />
            </div>
          </div>

          <div class="mt-5 border-t border-surface-container pt-4">
            <p class="mb-2 font-label-sm text-label-sm font-semibold text-on-surface-variant">Insignia / Escudo Oficial</p>
            <div class="flex flex-col gap-3 rounded-xl border border-dashed border-surface-container-high bg-surface-container-low/60 p-3 sm:flex-row sm:items-center">
              <div class="flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-container-lowest text-primary">
                <img v-if="logoPreview" :src="logoPreview" alt="Logo de la institución" class="h-full w-full object-contain p-1" />
                <span v-else class="material-symbols-outlined text-[28px]">school</span>
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate font-label-md text-label-md font-semibold">{{ logoFile?.name || 'Sin archivo seleccionado' }}</p>
                <p class="font-body-sm text-[11px] text-on-surface-variant">PNG, JPG o SVG · máximo 5 MB</p>
              </div>
              <div class="flex items-center gap-1">
                <input ref="logoInput" class="hidden" type="file" accept="image/png,image/jpeg,image/svg+xml" @change="pickLogo" />
                <button class="rounded-lg bg-surface-container px-3 py-1.5 font-label-sm text-label-sm font-semibold text-primary hover:bg-surface-container-high" type="button" @click="logoInput?.click()">
                  {{ logoFile ? 'Reemplazar' : 'Seleccionar' }}
                </button>
                <button v-if="logoFile" class="rounded-lg p-1.5 text-error hover:bg-error-container/40" type="button" aria-label="Quitar logo" @click="clearLogo">
                  <span class="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <section class="rounded-2xl border border-surface-container/70 bg-surface-container-lowest p-5 shadow-sm sm:p-6">
          <div class="mb-5 flex items-start gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary-container/70 text-secondary">
              <span class="material-symbols-outlined text-[21px]">admin_panel_settings</span>
            </span>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="font-title-md text-title-md font-bold">2. Administrador Maestro del Colegio</h2>
                <span class="rounded bg-surface-container px-1.5 py-0.5 font-mono text-[9px] text-on-surface-variant">SEC_04</span>
              </div>
              <p class="font-body-sm text-body-sm text-on-surface-variant">Primer usuario custodio con privilegios de Director General.</p>
            </div>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div class="flex flex-col gap-1.5 sm:col-span-2">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="director-name">Nombre Completo del Director / Titular *</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">person</span>
                <input id="director-name" v-model="form.directorName" placeholder="Nombres y apellidos del director" class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-body-md text-body-md outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="text" />
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="director-email">Correo Electrónico Root Principal *</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">mail</span>
                <input id="director-email" v-model="form.directorEmail" placeholder="direccion@colegio.edu.pe" class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-body-md text-body-md outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="email" />
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="director-phone">Teléfono Directo / WhatsApp</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">phone_iphone</span>
                <input id="director-phone" v-model="form.directorPhone" placeholder="+51 984 210 934" class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-body-md text-body-md outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="tel" />
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="director-doc">DNI / Pasaporte</label>
              <div class="relative">
                <span class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline">badge</span>
                <input id="director-doc" v-model="form.directorDoc" placeholder="09847122" class="h-11 w-full rounded-lg border border-transparent bg-surface-container-low pl-11 pr-4 font-mono text-body-sm outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="text" />
              </div>
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="font-label-sm text-label-sm font-semibold text-on-surface-variant" for="tenant-cycle">Ciclo Escolar</label>
              <input id="tenant-cycle" v-model="form.cycle" class="h-11 rounded-lg border border-transparent bg-surface-container-low px-3 font-body-md text-body-sm outline-none focus:border-primary/30 focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/15" type="text" />
            </div>
          </div>

          <div class="mt-4 flex items-start gap-2 rounded-xl bg-surface-container-low px-3 py-2.5">
            <span class="material-symbols-outlined text-[18px] text-primary">info</span>
            <p class="font-body-sm text-[11px] leading-relaxed text-on-surface-variant">
              Se generará una contraseña temporal para el director. Compártela por un canal seguro y solicita el cambio en el primer inicio de sesión.
            </p>
          </div>
        </section>

        <div
          v-if="error"
          class="flex items-start gap-2 rounded-xl bg-error-container/60 px-3 py-2.5 text-on-error-container"
        >
          <span class="material-symbols-outlined text-[18px]">error</span>
          <p class="font-body-sm text-body-sm">{{ error }}</p>
        </div>
      </div>

      <aside class="flex flex-col gap-4 xl:sticky xl:top-24 xl:self-start">
        <section class="rounded-2xl border border-surface-container/70 bg-surface-container-lowest p-5 shadow-sm">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-[21px] text-primary">bolt</span>
              <h2 class="font-title-md text-title-md font-bold">Resumen de Aprovisionamiento</h2>
            </div>
            <span class="rounded-full bg-secondary-container px-2 py-0.5 font-label-sm text-[9px] font-bold uppercase text-on-secondary-container">Ready</span>
          </div>

          <div class="mt-4 space-y-2 rounded-xl bg-surface-container-low p-3">
            <div class="flex items-center justify-between gap-2">
              <span class="font-label-sm text-label-sm text-on-surface-variant">Slug Tenant</span>
              <span class="truncate font-mono font-label-sm text-label-sm font-semibold text-primary">{{ form.code || 'subdominio' }}</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="font-label-sm text-label-sm text-on-surface-variant">Subdominio</span>
              <span class="truncate font-label-sm text-[10px] font-semibold">{{ subdomain }}</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="font-label-sm text-label-sm text-on-surface-variant">Director</span>
              <span class="max-w-[170px] truncate font-label-sm text-[10px] font-semibold">{{ form.directorName || 'No asignado' }}</span>
            </div>
            <div class="flex items-center justify-between gap-2">
              <span class="font-label-sm text-label-sm text-on-surface-variant">Ciclo</span>
              <span class="font-label-sm text-[10px] font-semibold">{{ form.cycle }}</span>
            </div>
          </div>

          <div class="mt-4 border-t border-surface-container pt-4">
            <p class="mb-2 font-label-sm text-label-sm font-bold uppercase tracking-wide text-on-surface-variant">Desglose de Facturación</p>
            <div class="flex flex-col gap-2">
              <div class="flex flex-col gap-1">
                <label class="font-label-sm text-[10px] text-on-surface-variant" for="tenant-plan">Plan contratado</label>
                <select id="tenant-plan" v-model="form.plan" class="h-9 rounded-lg border border-transparent bg-surface-container-low px-2 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" @change="applyPlanRate">
                  <option v-for="(value, key) in PLANS" :key="key" :value="key">{{ value.label }}</option>
                </select>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div class="flex flex-col gap-1">
                  <label class="font-label-sm text-[10px] text-on-surface-variant" for="tenant-rate">Tarifa / alumno</label>
                  <input id="tenant-rate" v-model.number="form.ratePerStudent" class="h-9 rounded-lg border border-transparent bg-surface-container-low px-2 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15" min="0" step="0.01" type="number" />
                </div>
                <div class="flex flex-col gap-1">
                  <label class="font-label-sm text-[10px] text-on-surface-variant" for="tenant-cycle-billing">Ciclo</label>
                  <select id="tenant-cycle-billing" v-model="form.billingCycle" class="h-9 rounded-lg border border-transparent bg-surface-container-low px-2 font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary/15">
                    <option value="monthly">Mensual</option>
                    <option value="annual">Anual</option>
                  </select>
                </div>
              </div>
              <div class="flex items-center justify-between font-body-sm text-body-sm">
                <span class="text-on-surface-variant">Base calculada</span>
                <span class="font-semibold">{{ formatNumber(form.estimatedStudents) }} alumnos × {{ formatCurrency(form.ratePerStudent) }}</span>
              </div>
              <div class="mt-1 flex items-end justify-between border-t border-surface-container pt-3">
                <div>
                  <p class="font-label-sm text-label-sm text-on-surface-variant">Total {{ form.billingCycle === 'annual' ? 'anual' : 'mensual' }}</p>
                  <p class="font-headline-md text-headline-md font-bold text-primary">{{ formatCurrency(annualTotal) }}</p>
                </div>
                <span class="font-label-sm text-[10px] text-on-surface-variant">USD</span>
              </div>
            </div>
          </div>

          <button
            class="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary font-label-lg text-label-lg font-semibold text-on-primary shadow-md transition-all hover:bg-primary-container active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
            type="button"
            :disabled="submitting"
            @click="submit"
          >
            <span v-if="submitting" class="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
            <span v-else class="material-symbols-outlined text-[19px]">rocket_launch</span>
            {{ submitting ? 'Aprovisionando institución...' : 'Crear Institución' }}
          </button>

          <button
            class="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-surface-container-low font-label-md text-label-md font-semibold text-primary hover:bg-surface-container"
            type="button"
            @click="saveDraft"
          >
            <span class="material-symbols-outlined text-[18px]">bookmark_border</span>
            Guardar Borrador
          </button>
          <button class="mt-1 w-full rounded-lg py-2 font-label-sm text-label-sm font-semibold text-on-surface-variant hover:bg-surface-container-low" type="button" @click="router.push('/instituciones')">
            Cancelar y volver a la lista
          </button>
        </section>
      </aside>
    </div>

    <ModalShell
      :open="successOpen"
      title="¡Institución Creada con Éxito!"
      description="El tenant y la cuenta del director ya están disponibles."
      width="md"
      @close="successOpen = false"
    >
      <div v-if="result" class="flex flex-col gap-4">
        <div class="flex items-center gap-3 rounded-xl bg-secondary-container/40 p-3">
          <span class="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-on-secondary">
            <span class="material-symbols-outlined text-[25px]">check_circle</span>
          </span>
          <div class="min-w-0">
            <p class="truncate font-title-sm text-title-sm font-bold">{{ result.name }}</p>
            <p class="font-body-sm text-body-sm text-on-surface-variant">{{ result.subdomain }}</p>
          </div>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="rounded-xl bg-surface-container-low p-3">
            <p class="font-label-sm text-[10px] text-on-surface-variant">Código de tenant</p>
            <p class="mt-1 font-mono font-label-md text-label-md font-semibold">{{ result.id }}</p>
          </div>
          <div class="rounded-xl bg-surface-container-low p-3">
            <p class="font-label-sm text-[10px] text-on-surface-variant">Correo del director</p>
            <p class="mt-1 truncate font-label-md text-label-md font-semibold">{{ result.directorEmail }}</p>
          </div>
        </div>

        <div class="rounded-xl border border-primary/20 bg-primary-fixed/40 p-4">
          <p class="font-label-sm text-label-sm font-bold uppercase tracking-wide text-primary">Credencial temporal</p>
          <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
            <code class="break-all font-mono text-title-md font-bold text-on-surface">{{ result.tempPassword }}</code>
            <button class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 font-label-sm text-label-sm font-semibold text-on-primary" type="button" @click="copyPassword">
              <span class="material-symbols-outlined text-[16px]">{{ copied ? 'check' : 'content_copy' }}</span>
              {{ copied ? 'Copiada' : 'Copiar' }}
            </button>
          </div>
          <p class="mt-2 font-body-sm text-[11px] text-on-surface-variant">
            La contraseña no volverá a mostrarse. El usuario deberá cambiarla en su primer inicio de sesión.
          </p>
        </div>
      </div>

      <template #footer>
        <button class="rounded-lg px-3 py-2 font-label-md text-label-md font-semibold text-on-surface-variant hover:bg-surface-container" type="button" @click="successOpen = false">
          Cerrar
        </button>
        <button class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 font-label-md text-label-md font-semibold text-on-primary" type="button" @click="goDetail">
          Ver detalle de la institución
          <span class="material-symbols-outlined text-[17px]">arrow_forward</span>
        </button>
      </template>
    </ModalShell>
  </div>
</template>
