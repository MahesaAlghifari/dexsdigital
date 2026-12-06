// Supabase Edge Function: notify-lead
// Receives Database Webhook INSERT events on `public.leads` and sends an email via Resend.

interface LeadRecord {
  id?: string
  name?: string
  email?: string
  company?: string
  website?: string | null
  service?: string
  budget?: string | null
  details?: string
  created_at?: string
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
  const notifyTo = Deno.env.get('LEAD_NOTIFY_TO')?.trim()
  const notifyFrom = Deno.env.get('LEAD_NOTIFY_FROM')?.trim() || 'Dexs Digital <onboarding@resend.dev>'

  if (!resendApiKey || !notifyTo) {
    return jsonResponse({ skipped: true, reason: 'RESEND_API_KEY or LEAD_NOTIFY_TO not configured' }, 200)
  }

  const lead = payload.record
  const safeName = escapeHtml(lead.name)
  const safeEmail = escapeHtml(lead.email)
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
