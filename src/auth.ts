import { createClient, type Session, type User } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.')
}

export const supabase = createClient(supabaseUrl, supabaseKey)

export type Role = 'admin' | 'user'

export interface Profile {
  id: string
  full_name: string
  email?: string
  role: Role
  created_at: string
}

export interface Account {
  id: string
  firstName: string
  lastName: string
  email: string
  role: Role
}

export function accountFromUser(user: User, profile: Profile): Account {
  const names = (profile.full_name || user.user_metadata?.full_name || '').trim().split(/\s+/)
  return {
    id: user.id,
    firstName: names.shift() || '',
    lastName: names.join(' '),
    email: user.email || '',
    role: profile.role,
  }
}

export async function getProfile(userId: string) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, created_at')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data as Profile
}

export async function signIn(email: string, password: string) {
  return supabase.auth.signInWithPassword({ email: email.trim(), password })
}

export async function signOut() {
  return supabase.auth.signOut()
}

export async function updatePassword(password: string) {
  return supabase.auth.updateUser({ password })
}

export async function signUp(email: string, password: string, fullName: string) {
  return supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName.trim() } },
  })
}

export function isStrongPassword(password: string) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)
}

export const passwordPolicyMessage = 'A senha deve ter pelo menos 8 caracteres, incluindo letras e números.'

export type { Session }
