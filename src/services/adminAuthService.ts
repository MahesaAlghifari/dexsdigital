import { hasSupabase, supabase } from '@/lib/supabase'
import type { AdminSession } from '@/types'

function getClient() {
  if (!hasSupabase() || !supabase) {
    throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.')
  }
  return supabase
}

export async function verifyAdminUser(userId: string): Promise<AdminSession | null> {
  if (!hasSupabase() || !supabase) return null

  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('user_id, email, role')
      .eq('user_id', userId)
      .maybeSingle()

    if (error || !data) {
      return null
    }

    return {
      userId: data.user_id,
      email: data.email,
      role: data.role,
    }
  } catch {
    return null
  }
}

export async function signInAdmin(email: string, password: string): Promise<AdminSession> {
  const client = getClient()
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  })

  if (error) {
    throw new Error(error.message)
  }

  const userId = data.user?.id
  if (!userId) {
    throw new Error('Authentication failed. No user returned.')
  }

  const verified = await verifyAdminUser(userId)
  if (!verified) {
    await client.auth.signOut()
    throw new Error('Account is not registered as an administrator.')
  }

  return verified
}

export async function getVerifiedAdminSession(): Promise<AdminSession | null> {
  if (!hasSupabase() || !supabase) return null

  try {
    const { data, error } = await supabase.auth.getSession()
    if (error || !data.session?.user?.id) {
      return null
    }

    const verified = await verifyAdminUser(data.session.user.id)
    if (!verified) {
      await supabase.auth.signOut().catch(() => {})
      return null
    }

    return verified
  } catch {
    return null
  }
}

export async function signOutAdmin(): Promise<void> {
  if (!hasSupabase() || !supabase) return
  await supabase.auth.signOut().catch(() => {})
}
