import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useCopyFeedback } from '@/hooks/useCopyFeedback'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import { deleteLead, listLeads, updateLead } from '@/services/adminService'
import { exportLeadsToCsv } from '@/utils/exportLeads'
import { isNewsletterLead } from '@/utils/leadClassification'
import { buildWhatsAppUrl } from '@/utils/whatsapp'
import type { AdminLead, LeadSource, LeadStatus } from '@/types'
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
  AdminUnsavedChangesDialog,
} from '@/components/admin/AdminUi'

const CONTACT_STATUS_TABS: Array<{ key: 'all' | LeadStatus; label: string }> = [
  { key: 'all', label: 'Semua' },
  { key: 'new', label: 'Baru' },
  { key: 'contacted', label: 'Dihubungi' },
  { key: 'qualified', label: 'Cocok' },
  { key: 'archived', label: 'Arsip' },
]

const NEWSLETTER_STATUS_TABS: Array<{ key: 'all' | 'active' | 'archived'; label: string }> = [
  { key: 'all', label: 'Semua' },
  { key: 'active', label: 'Aktif' },
  { key: 'archived', label: 'Berhenti / Arsip' },
]

const LEAD_STATUS_META: Record<LeadStatus, { label: string; badgeClass: string }> = {
  new: { label: 'Baru', badgeClass: 'bg-soft text-blue' },
  contacted: { label: 'Dihubungi', badgeClass: 'bg-amber-50 text-amber-800' },
  qualified: { label: 'Cocok', badgeClass: 'bg-emerald-50 text-emerald-700' },
  archived: { label: 'Arsip', badgeClass: 'bg-ice text-slate' },
}

function formatDateShort(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function LeadsPrintHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-6 border-b-2 border-navy pb-4">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="font-display text-lg font-extrabold tracking-[-0.03em] text-navy">
            DEXS <span className="font-semibold text-blue">DIGITAL</span>
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-navy">{title}</h2>
        </div>
        <p className="text-xs text-slate">Dicetak {new Date().toLocaleString('id-ID')}</p>
      </div>
      <p className="mt-2 text-xs font-medium text-slate">{subtitle}</p>
    </header>
  )
}

function LeadStatusPill({ status, newsletter = false }: { status: LeadStatus; newsletter?: boolean }) {
  if (newsletter) {
    const isArchived = status === 'archived'
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
          isArchived ? 'bg-ice text-slate' : 'bg-emerald-50 text-emerald-700'
        }`}
      >
        {isArchived ? 'Berhenti / Arsip' : 'Aktif'}
      </span>
    )
  }

  const meta = LEAD_STATUS_META[status] ?? LEAD_STATUS_META.new
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}>
      {meta.label}
    </span>
  )
}

export default function AdminLeadsPage() {
  usePageMeta('Leads | Admin | Dexs Digital', undefined, { noIndex: true })
  const [searchParams, setSearchParams] = useSearchParams()
  const { copied: emailCopied, copy: copyEmail } = useCopyFeedback()

  const idParam = searchParams.get('id')
  const modeParam = searchParams.get('mode')
  const tabParam = searchParams.get('tab')

  const [leads, setLeads] = useState<AdminLead[]>([])
  const [activeSourceTab, setActiveSourceTab] = useState<LeadSource>(
    tabParam === 'newsletter' ? 'newsletter' : 'contact',
  )
  const [contactStatusFilter, setContactStatusFilter] = useState<'all' | LeadStatus>('all')
  const [newsletterStatusFilter, setNewsletterStatusFilter] = useState<'all' | 'active' | 'archived'>('all')
  const [search, setSearch] = useState('')
  const [draftStatus, setDraftStatus] = useState<LeadStatus>('new')
  const [draftNotes, setDraftNotes] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [pendingDelete, setPendingDelete] = useState<AdminLead | null>(null)
  const [printMode, setPrintMode] = useState<'list' | 'single' | null>(null)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  async function refreshLeads() {
    setLoading(true)
    try {
      const rows = await listLeads('all')
      setLeads(rows)
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Gagal memuat daftar leads.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refreshLeads()
  }, [])

  useEffect(() => {
    if (tabParam === 'newsletter' || tabParam === 'contact') {
      setActiveSourceTab(tabParam)
    }
  }, [tabParam])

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
      setActiveSourceTab(isNewsletterLead(matchedLead) ? 'newsletter' : 'contact')
    }
  }, [matchedLead, modeParam])

  const { contactLeads, newsletterLeads, newContactCount, activeNewsletterCount } = useMemo(() => {
    const contact: AdminLead[] = []
    const newsletter: AdminLead[] = []
    let newContacts = 0
    let activeSubscribers = 0

    for (const item of leads) {
      if (isNewsletterLead(item)) {
        newsletter.push(item)
        if (item.status !== 'archived' && !item.unsubscribedAt) {
          activeSubscribers += 1
        }
      } else {
        contact.push(item)
        if (item.status === 'new') {
          newContacts += 1
        }
      }
    }

    return {
      contactLeads: contact,
      newsletterLeads: newsletter,
      newContactCount: newContacts,
      activeNewsletterCount: activeSubscribers,
    }
  }, [leads])

  const filtered = useMemo(() => {
    const sourceRows = activeSourceTab === 'newsletter' ? newsletterLeads : contactLeads
    const q = search.trim().toLowerCase()

    return sourceRows.filter((lead) => {
      if (activeSourceTab === 'contact') {
        if (contactStatusFilter !== 'all' && lead.status !== contactStatusFilter) return false
      } else {
        const isArchived = lead.status === 'archived' || Boolean(lead.unsubscribedAt)
        if (newsletterStatusFilter === 'active' && isArchived) return false
        if (newsletterStatusFilter === 'archived' && !isArchived) return false
      }

      if (!q) return true
      return (
        lead.name.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q) ||
        (lead.phone ?? '').toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.service.toLowerCase().includes(q)
      )
    })
  }, [activeSourceTab, contactLeads, newsletterLeads, contactStatusFilter, newsletterStatusFilter, search])

  function switchTab(nextTab: LeadSource) {
    setActiveSourceTab(nextTab)
    setSearch('')
    setNotice(null)
    setSearchParams(nextTab === 'newsletter' ? { tab: 'newsletter' } : {})
  }

  function openDetail(lead: AdminLead) {
    setNotice(null)
    setSearchParams({ id: lead.id })
  }

  function openEdit(lead: AdminLead) {
    setNotice(null)
    setDraftStatus(lead.status)
    setDraftNotes(lead.adminNotes ?? '')
    setSearchParams({ id: lead.id, mode: 'edit' })
  }

  function goBackToList() {
    setNotice(null)
    setSearchParams(activeSourceTab === 'newsletter' ? { tab: 'newsletter' } : {})
  }

  function handleCancelEdit() {
    unsavedGuard.confirmOrRun(() => {
      setNotice(null)
      if (matchedLead) {
        setDraftStatus(matchedLead.status)
        setDraftNotes(matchedLead.adminNotes ?? '')
        setSearchParams({ id: matchedLead.id })
      } else {
        goBackToList()
      }
    })
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!matchedLead) return
    setSaving(true)
    setNotice(null)
    const isNewsletter = isNewsletterLead(matchedLead)
    try {
      const updated = await updateLead(matchedLead.id, {
        status: draftStatus,
        adminNotes: draftNotes.trim() || null,
        isNewsletter,
      })
      setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      setDraftStatus(updated.status)
      setDraftNotes(updated.adminNotes ?? '')
      setNotice({
        type: 'success',
        message: isNewsletter
          ? `Status langganan ${updated.email} berhasil diperbarui.`
          : `Perubahan untuk ${updated.company} berhasil disimpan.`,
      })
      unsavedGuard.runWithoutGuard(() => setSearchParams({ id: updated.id }))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Gagal memperbarui data.' })
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleNewsletterActive(subscriber: AdminLead) {
    const currentlyArchived = subscriber.status === 'archived' || Boolean(subscriber.unsubscribedAt)
    const nextStatus: LeadStatus = currentlyArchived ? 'new' : 'archived'
    setNotice(null)
    try {
      const updated = await updateLead(subscriber.id, {
        status: nextStatus,
        adminNotes: subscriber.adminNotes ?? null,
        isNewsletter: true,
      })
      setLeads((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      setNotice({
        type: 'success',
        message:
          nextStatus === 'archived'
            ? `${updated.email} ditandai berhenti berlangganan.`
            : `${updated.email} diaktifkan kembali sebagai subscriber Newsletter.`,
      })
    } catch (err) {
      setNotice({
        type: 'error',
        message: err instanceof Error ? err.message : 'Gagal mengubah status langganan.',
      })
    }
  }

  async function handleDeleteConfirmed(lead: AdminLead) {
    setNotice(null)
    try {
      await deleteLead(lead.id)
      setLeads((prev) => prev.filter((item) => item.id !== lead.id))
      setPendingDelete(null)
      setNotice({
        type: 'success',
        message: isNewsletterLead(lead)
          ? `Subscriber "${lead.email}" berhasil dihapus.`
          : `Pesan dari "${lead.company}" berhasil dihapus.`,
      })
      if (idParam === lead.id) {
        unsavedGuard.runWithoutGuard(() =>
          setSearchParams(activeSourceTab === 'newsletter' ? { tab: 'newsletter' } : {}),
        )
      }
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Gagal menghapus data.' })
    }
  }

  async function handleQuickCopyRowEmail(lead: AdminLead) {
    await copyEmail(lead.email)
    setCopiedId(lead.id)
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === lead.id ? null : prev))
    }, 1800)
  }

  if (loading && viewMode === 'list') {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-14 rounded-2xl bg-white" />
        <div className="h-16 rounded-2xl bg-white" />
        <div className="h-72 rounded-2xl bg-white" />
      </div>
    )
  }

  // STAGE 1: LIST VIEW (TABS + TABLE + DEDICATED PRINT SHEET)
  if (viewMode === 'list') {
    const activeTotal = activeSourceTab === 'newsletter' ? newsletterLeads.length : contactLeads.length

    return (
      <>
        <div className="no-print space-y-5">
          {/* 2 Tab Pemisah Utama */}
          <div
            role="tablist"
            aria-label="Kategori sumber leads"
            className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-3 sm:px-5`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                role="tab"
                aria-selected={activeSourceTab === 'contact'}
                onClick={() => switchTab('contact')}
                className={`inline-flex min-h-11 items-center gap-2.5 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  activeSourceTab === 'contact'
                    ? 'bg-navy text-white shadow-xs'
                    : 'bg-ice/70 text-slate hover:bg-soft/60 hover:text-navy'
                }`}
              >
                <span>Pesan Contact &amp; Konsultasi</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    activeSourceTab === 'contact' ? 'bg-white/20 text-white' : 'bg-white text-navy'
                  }`}
                >
                  {contactLeads.length}
                </span>
                {newContactCount > 0 && (
                  <span className="rounded-full bg-blue px-2 py-0.5 text-[10px] font-bold text-white">
                    {newContactCount} baru
                  </span>
                )}
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeSourceTab === 'newsletter'}
                onClick={() => switchTab('newsletter')}
                className={`inline-flex min-h-11 items-center gap-2.5 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  activeSourceTab === 'newsletter'
                    ? 'bg-navy text-white shadow-xs'
                    : 'bg-ice/70 text-slate hover:bg-soft/60 hover:text-navy'
                }`}
              >
                <span>Pelanggan Newsletter</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    activeSourceTab === 'newsletter' ? 'bg-white/20 text-white' : 'bg-white text-navy'
                  }`}
                >
                  {newsletterLeads.length}
                </span>
              </button>
            </div>

            <p className="text-xs font-medium text-slate">
              {activeSourceTab === 'newsletter'
                ? `${activeNewsletterCount} subscriber aktif menerima info artikel Insight`
                : 'Sumber: Halaman Contact & Quick Brief About'}
            </p>
          </div>

          {/* Search, Status Filter & Export */}
          <div className={`${ADMIN_CARD_CLASS} flex flex-col gap-4 p-4 xl:flex-row xl:items-center xl:justify-between`}>
            <div className="relative w-full xl:max-w-xs">
              <label htmlFor="leads-search" className="sr-only">
                {activeSourceTab === 'newsletter'
                  ? 'Cari email pelanggan newsletter'
                  : 'Cari nama, email, HP, atau perusahaan'}
              </label>
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate">
                <AdminIcon name="search" />
              </span>
              <input
                id="leads-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  activeSourceTab === 'newsletter'
                    ? 'Cari alamat email subscriber...'
                    : 'Cari nama, email, HP, perusahaan...'
                }
                className="min-h-11 w-full rounded-full border border-line/80 bg-ice/60 py-2.5 pr-4 pl-10 text-base transition focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(36,91,219,0.1)] lg:text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter status">
              {activeSourceTab === 'contact'
                ? CONTACT_STATUS_TABS.map((tab) => {
                    const active = contactStatusFilter === tab.key
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setContactStatusFilter(tab.key)}
                        className={`inline-flex min-h-10 items-center rounded-full px-4 text-xs font-semibold transition ${
                          active ? 'bg-blue text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
                        }`}
                      >
                        {tab.label}
                      </button>
                    )
                  })
                : NEWSLETTER_STATUS_TABS.map((tab) => {
                    const active = newsletterStatusFilter === tab.key
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setNewsletterStatusFilter(tab.key)}
                        className={`inline-flex min-h-10 items-center rounded-full px-4 text-xs font-semibold transition ${
                          active ? 'bg-blue text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
                        }`}
                      >
                        {tab.label}
                      </button>
                    )
                  })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={filtered.length === 0}
                onClick={() => exportLeadsToCsv(filtered, activeSourceTab)}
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
            Menampilkan <span className="font-semibold text-navy">{filtered.length}</span> dari {activeTotal}{' '}
            {activeSourceTab === 'newsletter' ? 'pelanggan newsletter' : 'pesan masuk'}
          </p>

          {filtered.length === 0 ? (
            <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-slate`}>
              {activeSourceTab === 'newsletter'
                ? 'Belum ada pelanggan newsletter yang sesuai.'
                : 'Belum ada pesan contact yang sesuai.'}
            </div>
          ) : activeSourceTab === 'contact' ? (
            <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line/70 bg-ice/70 text-[11px] font-bold uppercase tracking-[0.08em] text-slate">
                      <th className="px-4 py-3.5">Tanggal</th>
                      <th className="px-4 py-3.5">Nama &amp; Perusahaan</th>
                      <th className="px-4 py-3.5">Email &amp; WhatsApp</th>
                      <th className="px-4 py-3.5">Layanan</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/60">
                    {filtered.map((lead) => {
                      const waUrl = buildWhatsAppUrl(
                        lead.phone,
                        `Halo ${lead.name}, kami dari Dexs Digital menindaklanjuti pesan konsultasi ${lead.service} untuk ${lead.company}.`,
                      )
                      return (
                        <tr
                          key={lead.id}
                          onClick={() => openDetail(lead)}
                          className="cursor-pointer transition hover:bg-ice/45"
                        >
                          <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-slate">
                            {formatDateShort(lead.createdAt)}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-display font-bold text-navy">{lead.company}</p>
                            <p className="text-xs text-slate">{lead.name}</p>
                          </td>
                          <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                            <div className="flex flex-col gap-1 text-xs">
                              <a
                                href={`mailto:${lead.email}`}
                                className="font-medium text-blue hover:underline"
                              >
                                {lead.email}
                              </a>
                              {lead.phone ? (
                                waUrl ? (
                                  <a
                                    href={waUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex w-fit items-center gap-1 font-semibold text-emerald-700 hover:underline"
                                  >
                                    <span>WA: {lead.phone}</span>
                                    <AdminIcon name="external" className="h-3 w-3" />
                                  </a>
                                ) : (
                                  <span className="text-slate">{lead.phone}</span>
                                )
                              ) : (
                                <span className="text-slate/60">Tidak ada nomor WA</span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-flex rounded-full bg-ice px-2.5 py-1 text-xs font-semibold text-navy">
                              {lead.service}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <LeadStatusPill status={lead.status} />
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openDetail(lead)}
                                className="inline-flex min-h-9 items-center rounded-lg border border-line bg-white px-3 text-xs font-semibold text-navy transition hover:border-blue hover:text-blue"
                              >
                                Lihat
                              </button>
                              <button
                                type="button"
                                onClick={() => openEdit(lead)}
                                className="inline-flex min-h-9 items-center rounded-lg border border-line bg-white px-3 text-xs font-semibold text-navy transition hover:border-blue hover:text-blue"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDelete(lead)}
                                className="inline-flex min-h-9 items-center rounded-lg border border-danger/30 bg-white px-3 text-xs font-semibold text-danger transition hover:border-danger hover:bg-danger/5"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line/70 bg-ice/70 text-[11px] font-bold uppercase tracking-[0.08em] text-slate">
                      <th className="px-4 py-3.5">No / Tanggal Daftar</th>
                      <th className="px-4 py-3.5">Alamat Email Subscriber</th>
                      <th className="px-4 py-3.5">Sumber</th>
                      <th className="px-4 py-3.5">Status Langganan</th>
                      <th className="px-4 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/60">
                    {filtered.map((sub, idx) => {
                      const isArchived = sub.status === 'archived' || Boolean(sub.unsubscribedAt)
                      return (
                        <tr
                          key={sub.id}
                          onClick={() => openDetail(sub)}
                          className="cursor-pointer transition hover:bg-ice/45"
                        >
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className="font-mono text-xs font-bold text-navy">#{idx + 1}</span>
                            <span className="ml-2 text-xs text-slate">{formatDateShort(sub.createdAt)}</span>
                          </td>
                          <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-navy">{sub.email}</span>
                              <button
                                type="button"
                                onClick={() => void handleQuickCopyRowEmail(sub)}
                                className="inline-flex min-h-8 items-center gap-1 rounded-full border border-line bg-ice/70 px-2.5 text-[11px] font-semibold text-navy transition hover:border-blue hover:text-blue"
                              >
                                <AdminIcon name="copy" className="h-3 w-3" />
                                <span>{copiedId === sub.id ? 'Tersalin!' : 'Salin'}</span>
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate">Digital Brief · Beranda</td>
                          <td className="px-4 py-3.5 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center gap-2">
                              <LeadStatusPill status={sub.status} newsletter />
                              <button
                                type="button"
                                onClick={() => void handleToggleNewsletterActive(sub)}
                                className="text-[11px] font-semibold text-blue hover:underline"
                              >
                                {isArchived ? 'Aktifkan' : 'Hentikan'}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openDetail(sub)}
                                className="inline-flex min-h-9 items-center rounded-lg border border-line bg-white px-3 text-xs font-semibold text-navy transition hover:border-blue hover:text-blue"
                              >
                                Detail
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDelete(sub)}
                                className="inline-flex min-h-9 items-center rounded-lg border border-danger/30 bg-white px-3 text-xs font-semibold text-danger transition hover:border-danger hover:bg-danger/5"
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Delete Confirmation Dialog */}
        {pendingDelete && (
          <div
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setPendingDelete(null)
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-lead-title"
              className={`${ADMIN_CARD_CLASS} w-full max-w-md space-y-5 p-6 shadow-2xl`}
            >
              <div>
                <h2 id="delete-lead-title" className="font-display text-lg font-bold text-navy">
                  {isNewsletterLead(pendingDelete) ? 'Hapus Pelanggan Newsletter?' : 'Hapus Pesan Masuk?'}
                </h2>
                <p className="mt-2 text-sm text-slate">
                  {isNewsletterLead(pendingDelete) ? (
                    <>
                      Alamat email <strong>{pendingDelete.email}</strong> akan dihapus permanen dari daftar pelanggan
                      Newsletter.
                    </>
                  ) : (
                    <>
                      Pesan konsultasi dari <strong>{pendingDelete.company}</strong> ({pendingDelete.name}) akan dihapus
                      permanen.
                    </>
                  )}
                </p>
              </div>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void handleDeleteConfirmed(pendingDelete)}
                  className="inline-flex min-h-11 items-center rounded-full bg-danger px-5 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  Ya, Hapus Permanen
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Print Sheet for Active Tab */}
        <section className="hidden print:block" aria-hidden={printMode !== 'list'}>
          <LeadsPrintHeader
            title={
              activeSourceTab === 'newsletter'
                ? 'DEXS DIGITAL — Daftar Pelanggan Newsletter'
                : 'DEXS DIGITAL — Laporan Pesan Contact & Konsultasi'
            }
            subtitle={`Filter: ${
              activeSourceTab === 'contact' ? contactStatusFilter : newsletterStatusFilter
            }${search.trim() ? ` · Pencarian: "${search.trim()}"` : ''} · Total diekspor: ${filtered.length}`}
          />

          {activeSourceTab === 'newsletter' ? (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-navy/30 bg-ice/70 text-[11px] uppercase">
                  <th className="p-2.5 font-semibold text-navy">No</th>
                  <th className="p-2.5 font-semibold text-navy">Alamat Email Subscriber</th>
                  <th className="p-2.5 font-semibold text-navy">Sumber</th>
                  <th className="p-2.5 font-semibold text-navy">Status</th>
                  <th className="p-2.5 font-semibold text-navy">Tanggal Daftar</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((sub, idx) => (
                  <tr key={sub.id} className="break-inside-avoid border-b border-line/70">
                    <td className="p-2.5 font-mono">{idx + 1}</td>
                    <td className="p-2.5 font-medium text-navy">{sub.email}</td>
                    <td className="p-2.5 text-slate">Digital Brief · Beranda</td>
                    <td className="p-2.5">
                      {sub.status === 'archived' || sub.unsubscribedAt ? 'Berhenti / Arsip' : 'Aktif'}
                    </td>
                    <td className="p-2.5 text-slate">{formatDateShort(sub.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-navy/30 bg-ice/70 text-[11px] uppercase">
                  <th className="p-2.5 font-semibold text-navy">Perusahaan &amp; Kontak</th>
                  <th className="p-2.5 font-semibold text-navy">Layanan</th>
                  <th className="p-2.5 font-semibold text-navy">Status</th>
                  <th className="p-2.5 font-semibold text-navy">Detail &amp; Catatan</th>
                  <th className="p-2.5 font-semibold text-navy">Tanggal</th>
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
                    <td className="p-2.5">{LEAD_STATUS_META[lead.status]?.label ?? lead.status}</td>
                    <td className="max-w-xs p-2.5">
                      <p className="whitespace-pre-wrap text-navy">{lead.details}</p>
                      {lead.adminNotes && <p className="mt-1 text-[11px] text-slate">Catatan: {lead.adminNotes}</p>}
                    </td>
                    <td className="p-2.5 whitespace-nowrap text-slate">{formatDateShort(lead.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </>
    )
  }

  if (!matchedLead) {
    return null
  }

  const matchedIsNewsletter = isNewsletterLead(matchedLead)

  // STAGE 2: READ-ONLY DETAIL VIEW + SINGLE INQUIRY PRINT BRIEF
  if (viewMode === 'detail') {
    return (
      <>
        <div className="no-print space-y-6">
          <AdminDetailActionBar
            backLabel="Kembali ke Daftar"
            onBack={goBackToList}
            onEdit={() => openEdit(matchedLead)}
            editLabel={matchedIsNewsletter ? 'Edit Status Langganan' : 'Edit Status & Catatan'}
            editAriaLabel={`Edit ${matchedLead.company}`}
            deleteLabel="Hapus"
            deleteAriaLabel={`Hapus ${matchedLead.company}`}
            onDelete={() => handleDeleteConfirmed(matchedLead)}
            extraActions={
              <>
                <button
                  type="button"
                  onClick={() => void copyEmail(matchedLead.email)}
                  aria-label={`Salin ${matchedLead.email}`}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <AdminIcon name="copy" />
                  <span>{emailCopied ? 'Email Tersalin' : 'Salin Email'}</span>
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
                  <span>Balas via Email</span>
                  <ArrowIcon />
                </a>
              </>
            }
          />

          {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

          <section className={`${ADMIN_CARD_CLASS} space-y-6 p-6 sm:p-8`}>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line/70 pb-5">
              <div>
                <LeadStatusPill status={matchedLead.status} newsletter={matchedIsNewsletter} />
                <h2 className="mt-3 font-display text-2xl font-bold text-navy sm:text-3xl">
                  {matchedIsNewsletter ? matchedLead.email : matchedLead.company}
                </h2>
                <p className="mt-1 text-sm text-slate">
                  {matchedIsNewsletter ? 'Digital Brief · Pelanggan Newsletter' : `${matchedLead.name} · `}
                  {!matchedIsNewsletter && (
                    <a href={`mailto:${matchedLead.email}`} className="font-medium text-blue hover:underline">
                      {matchedLead.email}
                    </a>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {!matchedIsNewsletter &&
                  (() => {
                    const waUrl = buildWhatsAppUrl(
                      matchedLead.phone,
                      `Halo ${matchedLead.name}, kami dari Dexs Digital menindaklanjuti permintaan ${matchedLead.service} untuk ${matchedLead.company}.`,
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
                  Diterima {new Date(matchedLead.createdAt).toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Sumber / Layanan</dt>
                <dd className="mt-1 font-medium text-navy">
                  {matchedIsNewsletter ? 'Digital Brief · Beranda' : matchedLead.service}
                </dd>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">WhatsApp / Telepon</dt>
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
                <dt className="text-[11px] font-semibold text-slate">Perusahaan</dt>
                <dd className="mt-1 break-all font-medium text-navy">{matchedLead.company}</dd>
              </div>
            </dl>

            <div>
              <p className="text-xs font-semibold text-navy">Detail Pesan</p>
              <div className="mt-2 whitespace-pre-wrap rounded-xl bg-ice/60 p-5 text-sm leading-[1.65] text-navy">
                {matchedLead.details}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-line/70 pt-6 sm:grid-cols-[240px_1fr]">
              <div className="rounded-xl bg-ice/60 p-4">
                <p className="text-[11px] font-semibold text-slate">
                  {matchedIsNewsletter ? 'Status Langganan' : 'Status Tindak Lanjut'}
                </p>
                <div className="mt-2">
                  <LeadStatusPill status={matchedLead.status} newsletter={matchedIsNewsletter} />
                </div>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <p className="text-[11px] font-semibold text-slate">Catatan Internal Admin</p>
                <p className="mt-1.5 whitespace-pre-wrap text-sm text-navy">
                  {matchedLead.adminNotes || 'Belum ada catatan internal.'}
                </p>
              </div>
            </div>
          </section>
        </div>

        <section className="hidden print:block" aria-hidden={printMode !== 'single'}>
          <LeadsPrintHeader
            title="DEXS DIGITAL — Ringkasan Lead"
            subtitle={`ID: ${matchedLead.id}`}
          />

          <div className="space-y-5 text-sm">
            <div className="flex items-start justify-between border-b border-line pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-navy">{matchedLead.company}</h3>
                <p className="text-slate">
                  {matchedLead.name} · {matchedLead.email}
                </p>
              </div>
              <div className="text-right text-xs">
                <p className="font-semibold uppercase text-navy">
                  Status: {LEAD_STATUS_META[matchedLead.status]?.label ?? matchedLead.status}
                </p>
                <p className="text-slate">Diterima: {new Date(matchedLead.createdAt).toLocaleString('id-ID')}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-b border-line pb-4 text-xs">
              <div>
                <p className="font-semibold text-slate uppercase">Layanan</p>
                <p className="mt-1 font-medium text-navy">{matchedLead.service}</p>
              </div>
              <div>
                <p className="font-semibold text-slate uppercase">WhatsApp / Telepon</p>
                <p className="mt-1 break-all font-medium text-navy">{matchedLead.phone || '—'}</p>
              </div>
              <div>
                <p className="font-semibold text-slate uppercase">Perusahaan</p>
                <p className="mt-1 break-all font-medium text-navy">{matchedLead.company}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate uppercase">Detail Pesan</p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-navy">{matchedLead.details}</p>
            </div>

            <div className="border-t border-line pt-4">
              <p className="text-xs font-semibold text-slate uppercase">Catatan Internal</p>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-navy">
                {matchedLead.adminNotes || 'Belum ada catatan internal.'}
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
          <span>Batal &amp; Kembali ke Detail</span>
        </button>

        <span className="text-xs font-semibold text-slate">
          Edit: {matchedIsNewsletter ? matchedLead.email : matchedLead.company}
        </span>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

      <form onSubmit={handleSave} className={`${ADMIN_CARD_CLASS} space-y-6 p-6 sm:p-8`}>
        <div className="border-b border-line/70 pb-5">
          <h2 className="font-display text-xl font-bold text-navy sm:text-2xl">
            {matchedIsNewsletter ? matchedLead.email : matchedLead.company}
          </h2>
          <p className="mt-1 text-xs text-slate">
            {matchedLead.name} · {matchedLead.email} · {matchedLead.service}
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="lead-status" className="text-xs font-semibold text-navy">
            {matchedIsNewsletter ? 'Status Langganan Newsletter' : 'Status Tindak Lanjut'}
          </label>
          <select
            id="lead-status"
            value={draftStatus}
            onChange={(e) => setDraftStatus(e.target.value as LeadStatus)}
            className={ADMIN_INPUT_CLASS}
          >
            {matchedIsNewsletter ? (
              <>
                <option value="new">Aktif (Menerima Email Artikel)</option>
                <option value="archived">Berhenti / Arsip (Tidak Dikirimi Email)</option>
              </>
            ) : (
              <>
                <option value="new">Baru</option>
                <option value="contacted">Dihubungi</option>
                <option value="qualified">Cocok</option>
                <option value="archived">Arsip</option>
              </>
            )}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="lead-notes" className="text-xs font-semibold text-navy">
            Catatan Internal Admin
          </label>
          <textarea
            id="lead-notes"
            rows={5}
            value={draftNotes}
            onChange={(e) => setDraftNotes(e.target.value)}
            placeholder="Ringkasan komunikasi, status penawaran, atau jadwal follow-up berikutnya..."
            className={ADMIN_TEXTAREA_CLASS}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-5">
          <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
            Batal
          </button>

          <button type="submit" disabled={saving} className={ADMIN_PILL_BTN_PRIMARY}>
            <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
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
