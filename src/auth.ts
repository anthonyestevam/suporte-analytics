export type Role = 'admin' | 'user'

export interface Account {
  id: string
  firstName: string
  lastName: string
  email: string
  passwordHash: string
  role: Role
  createdAt: string
}

export interface Session {
  accountId: string
}

const USERS_KEY = 'suporte_analytics_accounts'
const SESSION_KEY = 'suporte_analytics_session'

export function getAccounts(): Account[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') as Account[]
  } catch {
    return []
  }
}

export function saveAccounts(accounts: Account[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(accounts))
}

export function getSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null') as Session | null
  } catch {
    return null
  }
}

export function setSession(accountId: string) {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ accountId }))
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

export async function hashPassword(password: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function createId() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function isStrongPassword(password: string) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)
}

export const passwordPolicyMessage = 'A senha deve ter pelo menos 8 caracteres, incluindo letras e números.'
