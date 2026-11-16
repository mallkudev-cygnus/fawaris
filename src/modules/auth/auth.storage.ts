export interface StoredAuthUser {
  id: string
  email: string
  name: string
  role: string
  schoolId: string | null
}

const TOKEN_KEY = 'fawaris_token'
const USER_KEY = 'fawaris_user'

export const readStoredUser = (): StoredAuthUser | null => {
  const raw = localStorage.getItem(USER_KEY) ?? sessionStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as StoredAuthUser
  } catch {
    return null
  }
}

export const readStoredToken = (): string | null =>
  localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY)

export const storeSession = (
  token: string,
  user: StoredAuthUser,
  remember: boolean,
) => {
  const storage = remember ? localStorage : sessionStorage
  storage.setItem(TOKEN_KEY, token)
  storage.setItem(USER_KEY, JSON.stringify(user))
  clearSession(remember ? sessionStorage : localStorage)
}

export const clearSession = (
  storage?: Storage,
) => {
  const targets = storage ? [storage] : [localStorage, sessionStorage]
  for (const target of targets) {
    target.removeItem(TOKEN_KEY)
    target.removeItem(USER_KEY)
  }
}
