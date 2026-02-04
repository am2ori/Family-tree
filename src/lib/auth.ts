import { createClient } from '@/lib/supabase/server'
import { Database } from '@/lib/supabase/types'
import type { User } from '@supabase/supabase-js'

export type UserRole = 'super_admin' | 'admin' | 'user'

export interface UserProfile {
  id: string
  family_id: string
  role: UserRole
  full_name: string
  created_at: string
  updated_at: string
}

export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  const user = await getCurrentUser()
  if (!user) return null

  const supabase = await createClient()
  const { data: profile, error } = await supabase
    .from('app_users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !profile) {
    console.error('Error fetching user profile:', error)
    return null
  }

  return profile
}

export async function getCurrentFamilyId(): Promise<string | null> {
  const profile = await getCurrentUserProfile()
  return profile?.family_id || null
}

export async function hasRole(role: UserRole): Promise<boolean> {
  const profile = await getCurrentUserProfile()
  return profile?.role === role
}

export async function hasMinimumRole(minRole: UserRole): Promise<boolean> {
  const profile = await getCurrentUserProfile()
  if (!profile) return false

  const roleHierarchy: Record<UserRole, number> = {
    'user': 1,
    'admin': 2,
    'super_admin': 3
  }

  return roleHierarchy[profile.role] >= roleHierarchy[minRole]
}

export async function requireAuth() {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('Authentication required')
  }
  return user
}

export async function requireRole(role: UserRole) {
  const profile = await getCurrentUserProfile()
  if (!profile) {
    throw new Error('Authentication required')
  }
  if (profile.role !== role) {
    throw new Error(`Access denied: ${role} role required`)
  }
  return profile
}

export async function requireMinimumRole(minRole: UserRole) {
  const profile = await getCurrentUserProfile()
  if (!profile) {
    throw new Error('Authentication required')
  }
  const hasRequiredRole = await hasMinimumRole(minRole)
  if (!hasRequiredRole) {
    throw new Error(`Access denied: ${minRole} role or higher required`)
  }
  return profile
}