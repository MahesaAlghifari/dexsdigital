import { hasSupabase, supabase } from '@/lib/supabase'
import type { LeadSubmissionPayload, LeadSubmissionResponse } from '@/types'

export async function submitLead(payload: LeadSubmissionPayload): Promise<LeadSubmissionResponse> {
  if (hasSupabase() && supabase) {
    // Do NOT chain .select() here: anon role lacks SELECT permission on leads under RLS.
    const { error } = await supabase.from('leads').insert({
      name: payload.name,
      email: payload.email,
      phone: payload.phone?.trim() || null,
      company: payload.company,
      website: null,
      service: payload.service,
      budget: null,
      details: payload.details,
    })

    if (error) {
      throw error
    }

    return {
      ok: true,
      id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `lead-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      mode: 'supabase',
    }
  }

  return {
    ok: true,
    id: `prototype-${Date.now()}`,
    submittedAt: new Date().toISOString(),
    mode: 'prototype',
  }
}
