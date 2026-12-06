import { type FormEvent, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import { deleteLead, listLeads, updateLead } from '@/services/adminService'
import { exportLeadsToCsv } from '@/utils/exportLeads'
import { buildWhatsAppUrl } from '@/utils/whatsapp'
import type { AdminLead, LeadStatus } from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
  AdminDetailActionBar,
  AdminIcon,
  AdminNotice,
  AdminStatusBadge,
  AdminUnsavedChangesDialog,
} from '@/components/admin/AdminUi'

const STATUS_TABS: Array<'all' | LeadStatus> = ['all', 'new', 'contacted', 'qualified', 'archived']
const LEAD_STATUSES: LeadStatus[] = ['new', 'contacted', 'qualified', 'archived']

function LeadsPrintHeader({ subtitle }: { subtitle: string }) {
  return (
    <header className="mb-6 border-b-2 border-navy pb-4">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="font-display text-lg font-extrabold tracking-[-0.03em] text-navy">
            DEXS <span className="font-semibold text-blue">DIGITAL</span>
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-navy">
            DEXS DIGITAL — Client Inquiries Report
          </h2>
        </div>
        <p className="text-xs text-slate">Printed {new Date().toLocaleString()}</p>
      </div>
      <p className="mt-2 text-xs font-medium text-slate">{subtitle}</p>
    </header>
  )
}

export default function AdminLeadsPage() {
  usePageMeta('Leads | Admin | Dexs Digital', undefined, { noIndex: true })
  const [searchParams, setSearchParams] = useSearchParams()
  const { copied: emailCopied, copy: copyEmail } = useCopyFeedback()

  const idParam = searchParams.get('id')
  const modeParam = searchParams.get('mode')

  const [leads, setLeads] = useState<AdminLead[]>([])
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all')
  const [search, setSearch] = useState('')
  const [draftStatus, setDraftStatus] = useState<LeadStatus>('new')
  const [draftNotes, setDraftNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [printMode, setPrintMode] = useState<'list' | 'single' | null>(null)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  async function refreshLeads() {
    setLoading(true)
    try {
      const rows = await listLeads('all')
      setLeads(rows)
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load leads.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refreshLeads()
  }, [])

  useEffect(() => {
    if (!printMode) return
    const handleAfterPrint = () => setPrintMode(null)
    window.addEventListener('afterprint', handleAfterPrint, { once: true })
    const raf = window.requestAnimationFrame(() => {
      window.print()
    })
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('afterprint', handleAfterPrint)
    }
  }, [printMode])

  const matchedLead = idParam ? leads.find((l) => l.id === idParam) ?? null : null
  const viewMode: 'list' | 'detail' | 'edit' = matchedLead
    ? modeParam === 'edit'
      ? 'edit'
      : 'detail'
    : 'list'

  const isDirty =
    viewMode === 'edit' &&
    matchedLead !== null &&
    (draftStatus !== matchedLead.status || draftNotes !== (matchedLead.adminNotes ?? ''))

  const unsavedGuard = useUnsavedChangesGuard(isDirty)

  useEffect(() => {
    if (!loading && idParam && !matchedLead) {
      setSearchParams({}, { replace: true })
    }
  }, [loading, idParam, matchedLead, setSearchParams])

  useEffect(() => {
    if (matchedLead) {
      setDraftStatus(matchedLead.status)
      setDraftNotes(matchedLead.adminNotes ?? '')
    }
  }, [matchedLead, modeParam])

  function openDetail(id: string) {
    setNotice(null)
    setSearchParams({ id })
  }

  function openEdit(lead: AdminLead) {
    setNotice(null)
    setDraftStatus(lead.status)
    setDraftNotes(lead.adminNotes ?? '')
    setSearchParams({ id: lead.id, mode: 'edit' })
  }

  function goBackToList() {
    setNotice(null)
    setSearchParams({})
  }

  function handleCancelEdit() {
    unsavedGuard.confirmOrRun(() => {
      setNotice(null)
      if (matchedLead) {
        setDraftStatus(matchedLead.status)
        setDraftNotes(matchedLead.adminNotes ?? '')
        setSearchParams({ id: matchedLead.id })
      } else {
        setSearchParams({})
      }
    })
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!matchedLead) return
    setSaving(true)
    setNotice(null)
    try {
      const updated = await updateLead(matchedLead.id, {
        status: draftStatus,
        adminNotes: draftNotes.trim() || null,
      })
      setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      setDraftStatus(updated.status)
      setDraftNotes(updated.adminNotes ?? '')
      setNotice({ type: 'success', message: `Saved updates for ${updated.company}.` })
      unsavedGuard.runWithoutGuard(() => setSearchParams({ id: updated.id }))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to update lead.' })
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(leadId: string, companyName: string) {
    setNotice(null)
    try {
      await deleteLead(leadId)
      setLeads((prev) => prev.filter((item) => item.id !== leadId))
      setNotice({ type: 'success', message: `Deleted inquiry from "${companyName}".` })
      unsavedGuard.runWithoutGuard(() => setSearchParams({}))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to delete lead.' })
    }
  }

  const filtered = leads.filter((lead) => {
    if (statusFilter !== 'all' && lead.status !== statusFilter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      lead.name.toLowerCase().includes(q) ||
      lead.email.toLowerCase().includes(q) ||
      (lead.phone ?? '').toLowerCase().includes(q) ||
      lead.company.toLowerCase().includes(q)
    )
  })

  if (loading && viewMode === 'list') {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-16 rounded-2xl bg-white" />
        {[0, 1, 2].map((n) => (
          <div key={n} className="h-24 rounded-2xl bg-white" />
        ))}
      </div>
    )
  }

  // STAGE 1: LIST VIEW + DEDICATED PRINT SHEET
  if (viewMode === 'list') {
    return (
      <>
        <div className="no-print space-y-6">
          <div className={`${ADMIN_CARD_CLASS} flex flex-col gap-4 p-4 xl:flex-row xl:items-center xl:justify-between`}>
            <div className="relative w-full xl:max-w-xs">
              <label htmlFor="leads-search" className="sr-only">
                Search leads by name, email, phone, or company
              </label>
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate">
                <AdminIcon name="search" />
              </span>
              <input
                id="leads-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, phone, or company..."
                className="min-h-11 w-full rounded-full border border-line/80 bg-ice/60 py-2.5 pr-4 pl-10 text-base transition focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(36,91,219,0.1)] lg:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter leads by status">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab
                return (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(tab)}
                    className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold capitalize transition ${
                      active ? 'bg-blue text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
                    }`}
                  >
                    {tab}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={filtered.length === 0}
                onClick={() => exportLeadsToCsv(filtered)}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                <AdminIcon name="download" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                disabled={filtered.length === 0}
                onClick={() => setPrintMode('list')}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                <AdminIcon name="printer" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

          <p className="px-1 text-xs font-medium text-slate">
            Showing <span className="font-semibold text-navy">{filtered.length}</span> of {leads.length} inquiries
          </p>

          {filtered.length === 0 ? (
            <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-slate`}>No matching leads found.</div>
          ) : (
            <div className="space-y-3">
              {filtered.map((lead) => (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => openDetail(lead.id)}
                  className="flex min-h-11 w-full flex-col justify-between gap-4 rounded-2xl border border-line/60 bg-white p-5 text-left shadow-[0_2px_12px_rgba(17,24,39,0.03)] transition hover:border-blue/40 hover:shadow-md sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-soft font-display text-sm font-bold text-blue"
                    >
                      {lead.company.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-navy">{lead.company}</span>
                        <AdminStatusBadge status={lead.status} />
                        <span className="rounded-full bg-ice px-2.5 py-0.5 text-[11px] font-medium text-navy">
                          {lead.service}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-slate">
                        {lead.name} · {lead.email}
                        {lead.phone ? ` · ${lead.phone}` : ''}
                      </p>
                      <p className="mt-1.5 line-clamp-1 text-xs text-slate">{lead.details}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3 self-end sm:self-center">
                    <span className="text-xs font-medium text-slate">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </span>
                    <span className="rounded-full bg-ice px-3 py-1 text-[11px] font-semibold text-navy">View →</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <section className="hidden print:block" aria-hidden={printMode !== 'list'}>
          <LeadsPrintHeader
            subtitle={`Filter: ${statusFilter}${search.trim() ? ` · Search: "${search.trim()}"` : ''} · Total exported: ${filtered.length} ${filtered.length === 1 ? 'inquiry' : 'inquiries'}`}
          />

          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-navy/30 bg-ice/70 text-[11px] uppercase">
                <th className="p-2.5 font-semibold text-navy">Company &amp; Contact</th>
                <th className="p-2.5 font-semibold text-navy">Service</th>
                <th className="p-2.5 font-semibold text-navy">Status</th>
                <th className="p-2.5 font-semibold text-navy">Details &amp; Notes</th>
                <th className="p-2.5 font-semibold text-navy">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((lead) => (
                <tr key={lead.id} className="break-inside-avoid border-b border-line/70 align-top">
                  <td className="p-2.5">
                    <p className="font-semibold text-navy">{lead.company}</p>
                    <p className="text-slate">{lead.name}</p>
                    <p className="text-blue">{lead.email}</p>
                    <p className="text-slate">{lead.phone || '—'}</p>
                  </td>
                  <td className="p-2.5">
                    <p className="font-medium text-navy">{lead.service}</p>
                  </td>
                  <td className="p-2.5 capitalize">{lead.status}</td>
                  <td className="max-w-xs p-2.5">
                    <p className="whitespace-pre-wrap text-navy">{lead.details}</p>
                    {lead.adminNotes && (
                      <p className="mt-1 text-[11px] text-slate">Notes: {lead.adminNotes}</p>
                    )}
                  </td>
                  <td className="p-2.5 whitespace-nowrap text-slate">
                    {new Date(lead.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </>
    )
  }

  if (!matchedLead) {
    return null
  }

  // STAGE 2: READ-ONLY DETAIL VIEW + SINGLE INQUIRY PRINT BRIEF
  if (viewMode === 'detail') {
    return (
      <>
        <div className="no-print space-y-6">
          <AdminDetailActionBar
            backLabel="Back to Leads"
            onBack={goBackToList}
            onEdit={() => openEdit(matchedLead)}
            editLabel="Edit Status & Notes"
            editAriaLabel={`Edit status and notes for ${matchedLead.company}`}
            deleteLabel="Delete"
            deleteAriaLabel={`Delete lead from ${matchedLead.company}`}
            onDelete={() => handleDelete(matchedLead.id, matchedLead.company)}
            extraActions={
              <>
                <button
                  type="button"
                  onClick={() => void copyEmail(matchedLead.email)}
                  aria-label={`Copy ${matchedLead.email}`}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <AdminIcon name="copy" />
                  <span>{emailCopied ? 'Copied Email' : 'Copy Email'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrintMode('single')}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <AdminIcon name="printer" />
                  <span>Export PDF</span>
                </button>
                <a
                  href={`mailto:${matchedLead.email}?subject=${encodeURIComponent(`Re: ${matchedLead.company} — Dexs Digital`)}`}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <span>Reply via Email</span>
                  <ArrowIcon />
                </a>
              </>
            }
          />

          {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

          <section className={`${ADMIN_CARD_CLASS} space-y-6 p-6 sm:p-8`}>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line/70 pb-5">
              <div>
                <AdminStatusBadge status={matchedLead.status} />
                <h2 className="mt-3 font-display text-2xl font-bold text-navy sm:text-3xl">{matchedLead.company}</h2>
                <p className="mt-1 text-sm text-slate">
                  {matchedLead.name} ·{' '}
                  <a href={`mailto:${matchedLead.email}`} className="font-medium text-blue hover:underline">
                    {matchedLead.email}
                  </a>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {(() => {
                  const waUrl = buildWhatsAppUrl(
                    matchedLead.phone,
                    `Hi ${matchedLead.name}, following up on your ${matchedLead.service} inquiry for ${matchedLead.company} at Dexs Digital.`,
                  )
                  return waUrl ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white transition hover:bg-emerald-700"
                    >
                      <span>WhatsApp</span>
                      <AdminIcon name="external" className="h-3.5 w-3.5" />
                    </a>
                  ) : null
                })()}
                <span className="text-xs font-medium text-slate">
                  Received {new Date(matchedLead.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Service</dt>
                <dd className="mt-1 font-medium text-navy">{matchedLead.service}</dd>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Phone / WhatsApp</dt>
                <dd className="mt-1 break-all font-medium text-navy">
                  {matchedLead.phone ? (
                    <a
                      href={`tel:${matchedLead.phone.replace(/[^\d+]/g, '')}`}
                      className="text-blue hover:underline"
                    >
                      {matchedLead.phone}
                    </a>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Company</dt>
                <dd className="mt-1 break-all font-medium text-navy">{matchedLead.company}</dd>
              </div>
            </dl>

            <div>
              <p className="text-xs font-semibold text-navy">Project Details</p>
              <div className="mt-2 whitespace-pre-wrap rounded-xl bg-ice/60 p-5 text-sm leading-[1.65] text-navy">
                {matchedLead.details}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-line/70 pt-6 sm:grid-cols-[240px_1fr]">
              <div className="rounded-xl bg-ice/60 p-4">
                <p className="text-[11px] font-semibold text-slate">Pipeline Status</p>
                <div className="mt-2">
                  <AdminStatusBadge status={matchedLead.status} />
                </div>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <p className="text-[11px] font-semibold text-slate">Internal Admin Notes</p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm text-navy">
                  {matchedLead.adminNotes || 'No internal notes added yet.'}
                </p>
              </div>
            </div>
          </section>
        </div>

        <section className="hidden print:block" aria-hidden={printMode !== 'single'}>
          <LeadsPrintHeader subtitle={`Single Inquiry Brief · ID: ${matchedLead.id}`} />

          <div className="space-y-5 text-sm">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-navy">{matchedLead.company}</h3>
                <p className="text-slate">
                  {matchedLead.name} · {matchedLead.email}
                </p>
              </div>
              <div className="text-right text-xs">
                <p className="font-semibold uppercase text-navy">Status: {matchedLead.status}</p>
                <p className="text-slate">Received: {new Date(matchedLead.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-b border-line pb-4 text-xs">
              <div>
                <p className="font-semibold text-slate uppercase">Service</p>
                <p className="mt-1 font-medium text-navy">{matchedLead.service}</p>
              </div>
              <div>
                <p className="font-semibold text-slate uppercase">Phone / WhatsApp</p>
                <p className="mt-1 break-all font-medium text-navy">{matchedLead.phone || '—'}</p>
              </div>
              <div>
                <p className="font-semibold text-slate uppercase">Company</p>
                <p className="mt-1 break-all font-medium text-navy">{matchedLead.company}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate uppercase">Project Details</p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-navy">{matchedLead.details}</p>
            </div>

            <div className="border-t border-line pt-4">
              <p className="text-xs font-semibold text-slate uppercase">Internal Admin Notes</p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-navy">
                {matchedLead.adminNotes || 'No internal notes added yet.'}
              </p>
            </div>
          </div>
        </section>
      </>
    )
  }

  // STAGE 3: EDIT VIEW
  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
          <AdminIcon name="back" />
          <span>Cancel &amp; Back to Detail</span>
        </button>

        <span className="text-xs font-semibold text-slate">Triage: {matchedLead.company}</span>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

      <form onSubmit={handleSave} className={`${ADMIN_CARD_CLASS} space-y-6 p-6 sm:p-8`}>
        <div className="border-b border-line/70 pb-5">
          <h2 className="font-display text-xl font-bold text-navy sm:text-2xl">{matchedLead.company}</h2>
          <p className="mt-1 text-xs text-slate">
            {matchedLead.name} · {matchedLead.email} · {matchedLead.service}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="lead-status" className="text-xs font-semibold text-navy">
            Pipeline Status
          </label>
          <select
            id="lead-status"
            value={draftStatus}
            onChange={(e) => setDraftStatus(e.target.value as LeadStatus)}
            className={ADMIN_INPUT_CLASS}
          >
            {LEAD_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="lead-notes" className="text-xs font-semibold text-navy">
            Internal Admin Notes
          </label>
          <textarea
            id="lead-notes"
            rows={5}
            value={draftNotes}
            onChange={(e) => setDraftNotes(e.target.value)}
            placeholder="Call summary, proposal status, next follow-up date..."
            className={ADMIN_TEXTAREA_CLASS}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-5">
          <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
            Cancel
          </button>

          <button type="submit" disabled={saving} className={ADMIN_PILL_BTN_PRIMARY}>
            <span>{saving ? 'Saving...' : 'Save Lead Changes'}</span>
            <ArrowIcon />
          </button>
        </div>
      </form>

      <AdminUnsavedChangesDialog
        open={unsavedGuard.isDialogOpen}
        onKeepEditing={unsavedGuard.keepEditing}
        onDiscard={unsavedGuard.discardChanges}
      />
    </div>
  )
}
