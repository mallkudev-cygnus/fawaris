export type TenantStatus = 'active' | 'trial' | 'grace' | 'suspended'
export type InvoiceStatus = 'paid' | 'pending' | 'overdue'
export type PlanKey = 'enterprise' | 'pro' | 'standard' | 'trial'

export interface TenantSummary {
  id: string
  code: string
  subdomain: string
  name: string
  address: string | null
  country: string | null
  managementType: string | null
  plan: PlanKey
  planLabel: string
  ratePerStudent: number
  billingStatus: TenantStatus
  billingCycle: 'monthly' | 'annual'
  studentCapacity: number | null
  students: number
  families: number
  teachers: number
  directors: number
  staff: number
  mrr: number
  isActive: boolean
  createdAt: string
}

export interface OverviewResponse {
  tenants: {
    total: number
    active: number
    trial: number
    grace: number
    suspended: number
    newThisMonth: number
  }
  population: {
    students: number
    families: number
    staff: number
    teachers: number
    directors: number
  }
  mrr: {
    amount: number
    previousAmount: number
    variation: number
    averagePerStudent: number
    period: string
  }
  collection: {
    projected: number
    collected: number
    pending: number
    overdue: number
    collectionRate: number
    overdueTenants: number
  }
  alerts: {
    tenantId: string
    tenantName: string
    amount: number
    daysOverdue: number
    status: string
  }[]
  recentTenants: TenantSummary[]
  generatedAt: string
}

export interface TenantListResponse {
  items: TenantSummary[]
  total: number
  page: number
  limit: number
  totalPages: number
  counts: {
    all: number
    active: number
    trial: number
    grace: number
    suspended: number
    overdue: number
  }
}

export interface TenantUser {
  id: string
  name: string
  email: string
  role: 'director' | 'teacher'
  roleLabel: string
  docSerial: string | null
  phone: string | null
  isActive: boolean
  status: string
  lastLoginAt: string | null
  createdAt: string
}

export interface TenantInvoice {
  id: string
  tenantId: string
  tenantName: string
  subdomain: string
  period: string
  students: number
  rate: number
  amount: number
  status: InvoiceStatus
  method: string | null
  reference: string | null
  documentNumber: string | null
  voucherUrl: string | null
  issuedAt: string
  dueAt: string
  paidAt: string | null
  notes: string | null
  daysOverdue: number
}

export interface TenantModule {
  key: string
  name: string
  description: string
  icon: string
  active: boolean
}

export interface TenantDetail extends TenantSummary {
  taxId: string | null
  email: string | null
  phone: string | null
  website: string | null
  logo: string | null
  cycle: string | null
  monthlyCollectionGoal: number
  director: {
    id: string
    name: string
    email: string
    phone: string | null
    docSerial: string | null
    avatar: string | null
  } | null
  metrics: {
    students: number
    capacity: number
    occupancy: number
    mrr: number
    staff: number
    teachers: number
    directors: number
    families: number
  }
  users: TenantUser[]
  invoices: TenantInvoice[]
  modules: TenantModule[]
}

export interface InvoiceListResponse {
  items: TenantInvoice[]
  total: number
  page: number
  limit: number
  totalPages: number
  counts: {
    all: number
    paid: number
    pending: number
    overdue: number
  }
  meta: {
    period: string
    projected: number
    collected: number
    pending: number
    overdue: number
    students: number
    collectionRate: number
    previousProjected: number
    variation: number
    methods: string[]
  }
}

export interface CreateTenantPayload {
  name: string
  code?: string
  taxId?: string
  estimatedStudents: number
  country?: string
  managementType?: string
  plan?: PlanKey
  ratePerStudent?: number
  billingCycle?: 'monthly' | 'annual'
  directorName: string
  directorEmail: string
  directorPhone?: string
  directorDoc?: string
  address?: string
  phone?: string
  email?: string
  cycle?: string
}

export interface CreateTenantResponse {
  id: string
  code: string
  name: string
  subdomain: string
  directorEmail: string
  tempPassword: string
}

export interface InviteUserPayload {
  name: string
  email: string
  role: 'teacher' | 'director'
  docSerial?: string
  phone?: string
}

export interface PayInvoicePayload {
  method: string
  reference?: string
  paidAt?: string
  amount?: number
  notes?: string
  voucherUrl?: string
}

export const PLANS: Record<
  PlanKey,
  { label: string; short: string; rate: number }
> = {
  enterprise: { label: 'Campus Enterprise', short: 'Enterprise', rate: 0.8 },
  pro: { label: 'Plan Pro Multi-Sede', short: 'Pro', rate: 0.9 },
  standard: { label: 'Plan Estándar K-12', short: 'Estándar', rate: 0.7 },
  trial: { label: 'Trial Demo', short: 'Trial', rate: 0 },
}

export const STATUS_LABELS: Record<TenantStatus, string> = {
  active: 'Activo',
  trial: 'Trial',
  grace: 'En gracia',
  suspended: 'Suspendido',
}

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  paid: 'Pagado',
  pending: 'Pendiente',
  overdue: 'Vencido',
}

export const METHOD_LABELS: Record<string, string> = {
  transferencia: 'Transferencia bancaria',
  efectivo: 'Efectivo',
  cheque: 'Cheque de gerencia',
  deposito: 'Depósito bancario',
  otro: 'Otro',
}
