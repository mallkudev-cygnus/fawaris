import { api, queryString } from '@/shared/api/client'
import { optimizeLogo, optimizeVoucher } from '@/shared/utils/imageOptimizer'
import type {
  CreateTenantPayload,
  CreateTenantResponse,
  InviteUserPayload,
  InvoiceListResponse,
  OverviewResponse,
  PayInvoicePayload,
  TenantDetail,
  TenantInvoice,
  TenantListResponse,
  TenantUser,
} from '../types'

export interface TenantQuery {
  q?: string
  plan?: string
  status?: string
  country?: string
  sort?: string
  page?: number
  limit?: number
}

export interface InvoiceQuery {
  period?: string
  status?: string
  method?: string
  q?: string
  page?: number
  limit?: number
}

export const superadminService = {
  overview: () => api.get<OverviewResponse>('/superadmin/overview'),

  tenants: (query: TenantQuery = {}) =>
    api.get<TenantListResponse>(`/superadmin/tenants${queryString({ ...query })}`),

  tenant: (id: string) =>
    api.get<TenantDetail>(`/superadmin/tenants/${encodeURIComponent(id)}`),

  createTenant: (payload: CreateTenantPayload) =>
    api.post<CreateTenantResponse>('/superadmin/tenants', payload),

  updateTenant: (id: string, payload: Record<string, unknown>) =>
    api.patch<TenantDetail>(
      `/superadmin/tenants/${encodeURIComponent(id)}`,
      payload,
    ),

  users: (id: string, query: { role?: string; q?: string } = {}) =>
    api.get<{ items: TenantUser[]; total: number }>(
      `/superadmin/tenants/${encodeURIComponent(id)}/users${queryString({ ...query })}`,
    ),

  inviteUser: (id: string, payload: InviteUserPayload) =>
    api.post<{ user: TenantUser; tempPassword: string }>(
      `/superadmin/tenants/${encodeURIComponent(id)}/users`,
      payload,
    ),

  toggleUser: (userId: string, isActive: boolean) =>
    api.patch<TenantUser>(`/superadmin/users/${userId}/status`, { isActive }),

  tempPassword: (userId: string) =>
    api.post<{ password: string; user: TenantUser }>(
      `/superadmin/users/${userId}/temp-password`,
    ),

  invoices: (query: InvoiceQuery = {}) =>
    api.get<InvoiceListResponse>(
      `/superadmin/invoices${queryString({ ...query })}`,
    ),

  payInvoice: (id: string, payload: PayInvoicePayload) =>
    api.post<TenantInvoice>(`/superadmin/invoices/${id}/pay`, payload),

  uploadVoucher: async (file: File) => {
    const optimized = await optimizeVoucher(file)
    const form = new FormData()
    form.append('file', optimized)
    return api.upload<{ url: string }>('/superadmin/vouchers', form)
  },

  uploadLogo: async (file: File) => {
    const optimized = await optimizeLogo(file)
    const form = new FormData()
    form.append('file', optimized)
    return api.upload<{ url: string }>('/school/logo', form)
  },
}

export const assetUrl = (path?: string | null): string => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const base = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api')
    .replace(/\/api\/?$/, '')
    .replace(/\/$/, '')
  return `${base}${path}`
}
