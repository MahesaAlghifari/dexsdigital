import { hasSupabase, supabase } from '@/lib/supabase'
import type { AdminSession } from '@/types'
import { sanitizeAdminPermissions, translateSupabaseAuthError } from '@/utils/adminPermissions'

function getClient() {
  if (!hasSupabase() || !supabase) {
    throw new Error('Layanan login belum terhubung dengan server. Hubungi administrator.')
  }
  return supabase
}

export type VerifyAdminResult =
  | { status: 'ok'; session: AdminSession }
  | { status: 'inactive' }
  | { status: 'not_registered' }

export async function verifyAdminUserDetailed(userId: string): Promise<VerifyAdminResult> {
  if (!hasSupabase() || !supabase) return { status: 'not_registered' }

  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id, email, full_name, job_title, role, is_active, permissions')
      .eq('user_id', userId)
      .maybeSingle()

    if (error || !data) {
      return { status: 'not_registered' }
    }

    if (data.is_active === false) {
      return { status: 'inactive' }
    }

    const role = data.role || 'custom'
    return {
      status: 'ok',
      session: {
        userId: data.user_id,
        email: data.email,
        fullName: data.full_name?.trim() || data.email.split('@')[0] || 'Admin',
        jobTitle: data.job_title?.trim() || '',
        role,
        isActive: true,
        permissions: sanitizeAdminPermissions(data.permissions, role),
      },
    }
  } catch {
    return { status: 'not_registered' }
  }
}

export async function verifyAdminUser(userId: string): Promise<AdminSession | null> {
  const result = await verifyAdminUserDetailed(userId)
  return result.status === 'ok' ? result.session : null
}

export async function signInAdmin(email: string, password: string): Promise<AdminSession> {
  const client = getClient()
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    throw new Error(translateSupabaseAuthError(error.message))
  }

  const userId = data.user?.id
  if (!userId) {
    throw new Error('Login gagal. Silakan coba lagi.')
  }

  const verified = await verifyAdminUserDetailed(userId)
  if (verified.status === 'inactive') {
    await client.auth.signOut().catch(() => {})
    throw new Error('Akun Anda sedang dinonaktifkan oleh Admin.')
  }
  if (verified.status !== 'ok') {
    await client.auth.signOut().catch(() => {})
    throw new Error('Akun ini belum terdaftar sebagai anggota tim Admin.')
  }

  return verified.session
}

export async function getVerifiedAdminSession(): Promise<AdminSession | null> {
  if (!hasSupabase() || !supabase) return null

  try {
    const { data, error } = await supabase.auth.getSession()
    if (error || !data.session?.user?.id) {
      return null
    }

    const verified = await verifyAdminUserDetailed(data.session.user.id)
    if (verified.status !== 'ok') {
      await supabase.auth.signOut().catch(() => {})
      return null
    }

    return verified.session
  } catch {
    return null
  }
}

export async function sendPasswordResetEmail(email: string): Promise<void> {
  const client = getClient()
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '')
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://dexsdigital.com'
  const redirectTo = `${origin}${base}/admin/login?type=recovery`

  const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo })
  if (error) {
    throw new Error(translateSupabaseAuthError(error.message))
  }
}

export async function updateOwnPassword(newPassword: string): Promise<void> {
  if (newPassword.length < 8) {
    throw new Error('Kata sandi baru minimal 8 karakter.')
  }
  const client = getClient()
  const { error } = await client.auth.updateUser({ password: newPassword })
  if (error) {
    throw new Error(translateSupabaseAuthError(error.message))
  }
}

export async function signOutAdmin(): Promise<void> {
  if (!hasSupabase() || !supabase) return
  await supabase.auth.signOut().catch(() => {})
}
