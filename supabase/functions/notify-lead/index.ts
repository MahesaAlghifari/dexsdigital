// Supabase Edge Function: notify-lead
// Receives Database Webhook INSERT events on `public.leads` and sends an email via Resend.

interface LeadRecord {
  id?: string
  name?: string
  email?: string
  phone?: string | null
  company?: string
  website?: string | null
  service?: string
  budget?: string | null
  details?: string
  created_at?: string
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function resolveRecipientEmail(): Promise<string> {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim()
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim()
  if (supabaseUrl && serviceKey) {
    try {
      const res = await fetch(
        `${supabaseUrl}/rest/v1/site_settings?id=eq.1&select=lead_notify_email,contact_email&limit=1`,
        {
          headers: {
            apikey: serviceKey,
            Authorization: `Bearer ${serviceKey}`,
          },
        },
      )
      if (res.ok) {
        const rows = (await res.json()) as Array<{
          lead_notify_email?: string | null
          contact_email?: string | null
        }>
        const row = rows[0]
        const notifyCandidate = row?.lead_notify_email?.trim() ?? ''
        if (notifyCandidate && EMAIL_REGEX.test(notifyCandidate)) return notifyCandidate
        const contactCandidate = row?.contact_email?.trim() ?? ''
        if (contactCandidate && EMAIL_REGEX.test(contactCandidate)) return contactCandidate
      }
    } catch {
      // Fallback cleanly to LEAD_NOTIFY_TO env secret if DB lookup fails transiently.
    }
  }
  return Deno.env.get('LEAD_NOTIFY_TO')?.trim() ?? ''
}

interface WebhookPayload {
  type?: string
  table?: string
  record?: LeadRecord
}

function escapeHtml(value: string | null | undefined): string {
  if (!value) return ''
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405)
  }

  const webhookSecret = Deno.env.get('WEBHOOK_SECRET')?.trim()
  if (webhookSecret) {
    const providedHeader =
      req.headers.get('x-webhook-secret')?.trim() ??
      req.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim() ??
      ''
    if (providedHeader !== webhookSecret) {
      return jsonResponse({ error: 'Unauthorized' }, 401)
    }
  }

  let payload: WebhookPayload
  try {
    payload = (await req.json()) as WebhookPayload
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload' }, 400)
  }

  if (payload.type !== 'INSERT' || payload.table !== 'leads' || !payload.record) {
    return jsonResponse({ skipped: true, reason: 'Ignored non-lead insert event' }, 200)
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY')?.trim()
  const notifyTo = await resolveRecipientEmail()
  const notifyFrom = Deno.env.get('LEAD_NOTIFY_FROM')?.trim() || 'Dexs Digital <onboarding@resend.dev>'

  if (!resendApiKey || !notifyTo) {
    return jsonResponse({ skipped: true, reason: 'RESEND_API_KEY or recipient email not configured' }, 200)
  }

  const lead = payload.record
  const safeName = escapeHtml(lead.name)
  const safeEmail = escapeHtml(lead.email)
  const safePhone = escapeHtml(lead.phone) || '—'
  const digitsPhone = (lead.phone ?? '').replace(/[^\d]/g, '')
  const phoneCell =
    digitsPhone.length >= 8
      ? `<a href="https://wa.me/${digitsPhone}" style="color: #245bdb; text-decoration: none; font-weight: 600;">${safePhone}</a>`
      : safePhone
  const safeCompany = escapeHtml(lead.company)
  const safeWebsite = escapeHtml(lead.website) || '—'
  const safeService = escapeHtml(lead.service)
  const safeBudget = escapeHtml(lead.budget) || '—'
  const safeDetails = escapeHtml(lead.details).replaceAll('\n', '<br />')

  const html = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif; color: #111827; max-width: 600px;">
      <p style="font-size: 12px; letter-spacing: 0.14em; color: #245bdb; font-weight: 600; margin-bottom: 8px;">NEW INQUIRY</p>
      <h2 style="margin: 0 0 20px; font-size: 24px;">${safeCompany} — ${safeName}</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px;">
        <tr><td style="padding: 8px 0; color: #5e6779; width: 140px;">Email</td><td style="padding: 8px 0;">${safeEmail}</td></tr>
        <tr><td style="padding: 8px 0; color: #5e6779;">WhatsApp / Telepon</td><td style="padding: 8px 0;">${phoneCell}</td></tr>
        <tr><td style="padding: 8px 0; color: #5e6779;">Website</td><td style="padding: 8px 0;">${safeWebsite}</td></tr>
        <tr><td style="padding: 8px 0; color: #5e6779;">Service</td><td style="padding: 8px 0;">${safeService}</td></tr>
        <tr><td style="padding: 8px 0; color: #5e6779;">Budget</td><td style="padding: 8px 0;">${safeBudget}</td></tr>
      </table>
      <p style="font-size: 12px; letter-spacing: 0.12em; color: #5e6779; font-weight: 600; margin-bottom: 8px;">PROJECT DETAILS</p>
      <div style="background: #f3f6fa; padding: 16px; line-height: 1.6; font-size: 14px;">${safeDetails}</div>
    </div>
  `

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: notifyFrom,
      to: [notifyTo],
      reply_to: lead.email || undefined,
      subject: `New Inquiry: ${lead.company || lead.name || 'Dexs Digital'} (${lead.service || 'General'})`,
      html,
    }),
  })

  if (!res.ok) {
    const errText = await res.text()
    return jsonResponse({ error: 'Resend API failed', status: res.status, details: errText }, 502)
  }

  const data = await res.json()
  return jsonResponse({ ok: true, id: data?.id ?? null }, 200)
})
