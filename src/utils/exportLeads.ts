import type { AdminLead } from '@/types'

function escapeCsvCell(value: string | null | undefined): string {
  const raw = (value ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const safe = /^[=+\-@\t]/.test(raw) ? `'${raw}` : raw
  return `"${safe.replace(/"/g, '""')}"`
}

export function exportLeadsToCsv(leads: AdminLead[], filenamePrefix = 'dexs-digital-leads'): void {
  const headers = [
    'Company',
    'Name',
    'Email',
    'Website',
    'Service',
    'Budget',
    'Status',
    'Admin Notes',
    'Details',
    'Created At',
  ]

  const rows = leads.map((lead) =>
    [
      lead.company,
      lead.name,
      lead.email,
      lead.website ?? '',
      lead.service,
      lead.budget ?? '',
      lead.status,
      lead.adminNotes ?? '',
      lead.details,
      lead.createdAt,
    ]
      .map(escapeCsvCell)
      .join(','),
  )

  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')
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
