import type { AdminLead, LeadStatus } from '@/types'
import { isNewsletterLead } from './leadClassification'

const STATUS_ID_LABELS: Record<LeadStatus, string> = {
  new: 'Baru',
  contacted: 'Dihubungi',
  qualified: 'Cocok',
  archived: 'Arsip',
}

function escapeCsvCell(value: string | null | undefined): string {
  const raw = (value ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const safe = /^[=+\-@\t]/.test(raw) ? `'${raw}` : raw
  return `"${safe.replace(/"/g, '""')}"`
}

function downloadCsv(headers: string[], rows: string[][], filenamePrefix: string) {
  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows.map((r) => r.map(escapeCsvCell).join(','))].join('\r\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateStamp = new Date().toISOString().slice(0, 10)
  link.href = url
  link.download = `${filenamePrefix}-${dateStamp}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportLeadsToCsv(
  leads: AdminLead[],
  tab: 'contact' | 'newsletter' = 'contact',
): void {
  if (tab === 'newsletter') {
    const headers = ['No', 'Alamat Email Subscriber', 'Sumber', 'Status Langganan', 'Tanggal Daftar']
    const rows = leads.map((lead, idx) => [
      String(idx + 1),
      lead.email,
      'Digital Brief · Beranda',
      lead.status === 'archived' || lead.unsubscribedAt ? 'Berhenti / Arsip' : 'Aktif',
      lead.createdAt,
    ])
    downloadCsv(headers, rows, 'dexs-digital-newsletter-subscribers')
    return
  }

  const contactRows = leads.filter((l) => !isNewsletterLead(l))
  const headers = [
    'Tanggal',
    'Nama',
    'Perusahaan',
    'Email',
    'WhatsApp / HP',
    'Layanan',
    'Status',
    'Catatan Admin',
    'Detail Pesan',
  ]

  const rows = contactRows.map((lead) => [
    lead.createdAt,
    lead.name,
    lead.company,
    lead.email,
    lead.phone ?? '',
    lead.service,
    STATUS_ID_LABELS[lead.status] ?? lead.status,
    lead.adminNotes ?? '',
    lead.details,
  ])

  downloadCsv(headers, rows, 'dexs-digital-contact-leads')
}
