import { clearSession, readStoredToken } from '@/modules/auth/auth.storage'

export const API_URL = (
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'
).replace(/\/$/, '')

export class ApiError extends Error {
  status: number
  payload: unknown

  constructor(message: string, status = 0, payload: unknown = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

const messageFrom = (payload: unknown): string => {
  if (!payload) return 'No se pudo completar la operación.'
  if (typeof payload === 'string') return payload
  if (typeof payload === 'object') {
    const data = payload as Record<string, unknown>
    const message = data.message
    if (Array.isArray(message)) return message.join('\n')
    if (typeof message === 'string') return message
  }
  return 'No se pudo completar la operación.'
}

const request = async <T>(
  path: string,
  init: RequestInit = {},
): Promise<T> => {
  const headers = new Headers(init.headers)
  const token = readStoredToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const isForm = init.body instanceof FormData
  if (init.body && !isForm) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(
      'No se pudo conectar con el servidor. Verifica que la API esté disponible.',
    )
  }

  const contentType = response.headers.get('content-type') ?? ''
  const payload: unknown = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => '')

  if (response.status === 401 && !path.includes('/auth/login')) {
    clearSession()
    if (!window.location.pathname.startsWith('/login')) {
      window.location.assign('/login')
    }
  }

  if (!response.ok) {
    throw new ApiError(messageFrom(payload), response.status, payload)
  }
  return payload as T
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'POST',
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, {
      method: 'PATCH',
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  upload: <T>(path: string, formData: FormData) =>
    request<T>(path, { method: 'POST', body: formData }),
}

export const queryString = (
  params: Record<string, string | number | boolean | undefined | null>,
): string => {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }
  const text = search.toString()
  return text ? `?${text}` : ''
}
