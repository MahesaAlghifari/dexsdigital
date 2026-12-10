import type { LeadSource } from '@/types'

interface LeadClassifiable {
  lead_source?: string | null
  leadSource?: LeadSource | null
  service?: string | null
  company?: string | null
}

export function isNewsletterLead(item: LeadClassifiable): boolean {
  if (item.leadSource === 'newsletter' || item.lead_source === 'newsletter') {
    return true
  }
  const service = (item.service ?? '').trim().toLowerCase()
  const company = (item.company ?? '').trim().toLowerCase()
  return service === 'digital brief' || company === 'newsletter subscription'
}

export function classifyLeadSource(item: LeadClassifiable): LeadSource {
  return isNewsletterLead(item) ? 'newsletter' : 'contact'
}
