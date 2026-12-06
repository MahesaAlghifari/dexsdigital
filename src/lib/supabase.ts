import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

function isValidHttpUrl(value: string): boolean {
  if (!value) return false
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function hasSupabase(): boolean {
  return isValidHttpUrl(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 0
}

export const supabase: SupabaseClient<Database> | null = hasSupabase()
  ? createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null
