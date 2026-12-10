import { hasSupabase, supabase } from '@/lib/supabase'
import type { AdminManagedUser, AdminPermission } from '@/types'
import { sanitizeAdminPermissions } from '@/utils/adminPermissions'

interface EdgeUserPayload {
  userId: string
  email: string
  fullName?: string
  jobTitle?: string
  birthDate?: string | null
  role: string
  isActive?: boolean
  permissions?: unknown
  lastSignInAt?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

function mapManagedUser(raw: EdgeUserPayload): AdminManagedUser {
  const role = raw.role || 'custom'
  return {
    userId: raw.userId,
    email: raw.email,
    fullName: raw.fullName?.trim() || raw.email.split('@')[0] || 'Tim Admin',
    jobTitle: raw.jobTitle?.trim() || '',
    birthDate: raw.birthDate ?? null,
    role,
    isActive: raw.isActive !== false,
    permissions: sanitizeAdminPermissions(raw.permissions, role),
    lastSignInAt: raw.lastSignInAt ?? null,
    createdAt: raw.createdAt ?? null,
    updatedAt: raw.updatedAt ?? null,
  }
}

async function callManageUsers<T>(body: Record<string, unknown>): Promise<T> {
  if (!hasSupabase() || !supabase) {
    throw new Error('Server Supabase belum terhubung.')
  }

  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/+$/, '')
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
  if (!supabaseUrl || !anonKey) {
    throw new Error('Konfigurasi koneksi server belum lengkap.')
  }

  const { data: sessionData, error: sessionErr } = await supabase.auth.getSession()
  const token = sessionData.session?.access_token
  if (sessionErr || !token) {
    throw new Error('Sesi login Anda habis. Silakan login ulang.')
  }

  const res = await fetch(`${supabaseUrl}/functions/v1/manage-admin-users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: anonKey,
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  })

  const payload = (await res.json().catch(() => ({}))) as { error?: string } & T
  if (!res.ok) {
    throw new Error(payload.error || `Gagal memproses permintaan (${res.status}).`)
  }
  return payload
}

export async function listAdminUsers(): Promise<AdminManagedUser[]> {
  const data = await callManageUsers<{ users: EdgeUserPayload[] }>({ action: 'list' })
  return (data.users ?? []).map(mapManagedUser)
}

export async function createAdminUser(input: {
  fullName: string
  jobTitle: string
  birthDate: string
  email: string
  password?: string
  role: string
  permissions: AdminPermission[]
}): Promise<AdminManagedUser> {
  const data = await callManageUsers<{ user: EdgeUserPayload }>({
    action: 'create',
    fullName: input.fullName,
    jobTitle: input.jobTitle,
    birthDate: input.birthDate,
    email: input.email,
    password: input.password ?? '',
    role: input.role,
    permissions: input.permissions,
  })
  return mapManagedUser(data.user)
}

export async function updateAdminUserAccess(input: {
  userId: string
  fullName: string
  jobTitle: string
  birthDate: string | null
  role: string
  isActive: boolean
  permissions: AdminPermission[]
}): Promise<AdminManagedUser> {
  const data = await callManageUsers<{ user: EdgeUserPayload }>({
    action: 'update_access',
    userId: input.userId,
    fullName: input.fullName,
    jobTitle: input.jobTitle,
    birthDate: input.birthDate ?? '',
    role: input.role,
    isActive: input.isActive,
    permissions: input.permissions,
  })
  return mapManagedUser(data.user)
}

export async function resetAdminUserPassword(input: {
  userId: string
  newPassword?: string
  useBirthDate?: boolean
}): Promise<{ ok: boolean; email: string }> {
  return callManageUsers<{ ok: boolean; email: string }>({
    action: 'reset_password',
    userId: input.userId,
    newPassword: input.newPassword ?? '',
    useBirthDate: input.useBirthDate === true,
  })
}

export async function deleteAdminUser(userId: string): Promise<void> {
  await callManageUsers<{ ok: boolean }>({
    action: 'delete',
    userId,
  })
}
