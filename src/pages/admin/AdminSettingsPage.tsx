import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { SITE_SETTINGS } from '@/data/site'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import { getAdminSiteSettings, saveSiteSettings } from '@/services/adminService'
import type { SiteSettings } from '@/types'
import { formatWhatsAppDisplay, normalizeWhatsAppNumber } from '@/utils/whatsapp'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
  AdminIcon,
  AdminNotice,
  AdminUnsavedChangesDialog,
} from '@/components/admin/AdminUi'

const DEFAULT_SETTINGS: SiteSettings = {
  ...SITE_SETTINGS,
  robotsIndex: false,
}

function normalizeSettingsForComparison(data: SiteSettings): SiteSettings {
  return {
    ...data,
    whatsappNumber: normalizeWhatsAppNumber(data.whatsappNumber),
  }
}

function cloneSettings(data: SiteSettings): SiteSettings {
  return JSON.parse(JSON.stringify(data)) as SiteSettings
}

function ReadOnlyLinksCard({
  badge,
  title,
  items,
}: {
  badge: string
  title: string
  items: Array<{ label: string; url: string }>
}) {
  return (
    <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">{badge}</span>
          <h2 className="mt-3 font-display text-lg font-bold text-navy">{title}</h2>
        </div>
        <span className="inline-flex rounded-full bg-ice px-3 py-1 text-xs font-semibold text-slate">
          {items.length} links
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate">No links configured.</p>
      ) : (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {items.map((item, idx) => (
            <div key={`${item.label}-${item.url}-${idx}`} className="flex items-center justify-between gap-3 rounded-xl bg-ice/70 px-4 py-3">
              <span className="text-sm font-semibold text-navy">{item.label || 'Untitled'}</span>
              <span className="truncate font-mono text-xs text-slate">{item.url || '—'}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function LinkArrayCard({
  badge,
  title,
  items,
  urlKey,
  urlPlaceholder,
  helper,
  onChange,
}: {
  badge: string
  title: string
  items: Array<{ label: string; url: string }>
  urlKey: 'to' | 'href'
  urlPlaceholder?: string
  helper?: string
  onChange: (next: Array<{ label: string; url: string }>) => void
}) {
  const seqRef = useRef(0)
  const keysRef = useRef<string[]>([])

  while (keysRef.current.length < items.length) {
    keysRef.current.push(`link-${++seqRef.current}`)
  }
  if (keysRef.current.length > items.length) {
    keysRef.current = keysRef.current.slice(0, items.length)
  }

  function move(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= items.length) return
    const nextKeys = [...keysRef.current]
    const [movedKey] = nextKeys.splice(index, 1)
    nextKeys.splice(target, 0, movedKey)
    keysRef.current = nextKeys

    const copy = [...items]
    const [item] = copy.splice(index, 1)
    copy.splice(target, 0, item)
    onChange(copy)
  }

  function addItem() {
    keysRef.current = [...keysRef.current, `link-${++seqRef.current}`]
    onChange([...items, { label: '', url: urlKey === 'to' ? '/' : '' }])
  }

  function removeItem(index: number) {
    keysRef.current = keysRef.current.filter((_, i) => i !== index)
    onChange(items.filter((_, i) => i !== index))
  }

  return (
    <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">{badge}</span>
          <h2 className="mt-3 font-display text-lg font-bold text-navy">{title}</h2>
          {helper && <p className="mt-1 text-xs text-slate">{helper}</p>}
        </div>
        <button type="button" onClick={addItem} className={ADMIN_PILL_BTN_SECONDARY}>
          + Add Link
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item, idx) => (
          <div
            key={keysRef.current[idx] ?? `fallback-${idx}`}
            className="grid grid-cols-1 gap-3 rounded-xl border border-line/50 bg-ice/60 p-4 sm:grid-cols-[1fr_1fr_auto]"
          >
            <input
              aria-label={`${title} item ${idx + 1} label`}
              value={item.label}
              onChange={(e) => onChange(items.map((x, i) => (i === idx ? { ...x, label: e.target.value } : x)))}
              placeholder="Label"
              className={ADMIN_INPUT_CLASS}
            />
            <input
              aria-label={`${title} item ${idx + 1} ${urlKey}`}
              value={item.url}
              onChange={(e) => onChange(items.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x)))}
              placeholder={urlPlaceholder ?? (urlKey === 'to' ? '/path' : 'https://... (optional)')}
              className={ADMIN_INPUT_CLASS}
            />
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label={`Move ${title} ${idx + 1} up`}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === items.length - 1}
                aria-label={`Move ${title} ${idx + 1} down`}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
              >
                ↓
              </button>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="inline-flex min-h-11 items-center rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger hover:border-danger"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function AdminSettingsPage() {
  usePageMeta('Site Settings | Admin | Dexs Digital', undefined, { noIndex: true })

  const [searchParams, setSearchParams] = useSearchParams()
  const [savedSettings, setSavedSettings] = useState<SiteSettings>(DEFAULT_SETTINGS)
  const [form, setForm] = useState<SiteSettings>(DEFAULT_SETTINGS)
  const [hydratedEdit, setHydratedEdit] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const rawMode = searchParams.get('mode')
  const isEditing = rawMode === 'edit'
  const isDirty =
    isEditing &&
    !loading &&
    hydratedEdit &&
    JSON.stringify(normalizeSettingsForComparison(form)) !== JSON.stringify(normalizeSettingsForComparison(savedSettings))
  const unsavedGuard = useUnsavedChangesGuard(isDirty)

  useEffect(() => {
    if (rawMode && rawMode !== 'edit') {
      setSearchParams({}, { replace: true })
    }
  }, [rawMode, setSearchParams])

  useEffect(() => {
    let active = true
    getAdminSiteSettings()
      .then((data) => {
        if (!active) return
        setSavedSettings(data)
        setForm(cloneSettings(data))
      })
      .catch((err) => {
        if (active) setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load settings.' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!isEditing) {
      setHydratedEdit(false)
      return
    }
    if (!hydratedEdit && !loading) {
      setForm(cloneSettings(savedSettings))
      setHydratedEdit(true)
    }
  }, [isEditing, hydratedEdit, loading, savedSettings])

  function openEdit() {
    setForm(cloneSettings(savedSettings))
    setHydratedEdit(true)
    setNotice(null)
    setSearchParams({ mode: 'edit' })
  }

  function handleCancelEdit() {
    unsavedGuard.confirmOrRun(() => {
      setForm(cloneSettings(savedSettings))
      setHydratedEdit(false)
      setNotice(null)
      setSearchParams({})
    })
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)

    const notifyEmailInput = (form.leadNotifyEmail ?? '').trim()
    if (notifyEmailInput && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(notifyEmailInput)) {
      setNotice({
        type: 'error',
        message: 'Format "Email Penerima Pesan Kontak / Leads" tidak valid. Contoh: admin@dexsdigital.com',
      })
      return
    }

    setSaving(true)
    try {
      const normalizedForm = normalizeSettingsForComparison(form)
      const saved = await saveSiteSettings(normalizedForm)
      setSavedSettings(saved)
      setForm(cloneSettings(saved))
      setHydratedEdit(false)
      setNotice({ type: 'success', message: 'Site settings saved.' })
      unsavedGuard.runWithoutGuard(() => setSearchParams({}))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to save settings.' })
    } finally {
      setSaving(false)
    }
  }

  if (!isEditing) {
    return (
      <div className="space-y-6">
        <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
          <div>
            <p className="text-sm font-semibold text-navy">Global Brand, Navigation &amp; SEO Configuration</p>
            <p className="mt-0.5 text-xs text-slate">Read-only overview of active site settings across all public pages.</p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={openEdit}
            aria-label="Edit site settings"
            className={`${ADMIN_PILL_BTN_SECONDARY} hover:border-blue hover:text-blue disabled:opacity-50`}
          >
            <AdminIcon name="edit" />
            <span>Edit Settings</span>
          </button>
        </div>

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        {loading ? (
          <div className="h-96 rounded-2xl bg-white" aria-busy="true" />
        ) : (
          <div className="space-y-6">
            <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
              <div>
                <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                  01 · Brand &amp; Contact
                </span>
                <h2 className="mt-3 font-display text-lg font-bold text-navy">Brand &amp; Public Contact</h2>
              </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Nama Studio / Brand</p>
            <p className="mt-1 text-sm font-semibold text-navy">{savedSettings.siteName}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Email Kontak Publik</p>
            <p className="mt-1 text-sm font-semibold text-blue">{savedSettings.contactEmail}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">
              Email Penerima Pesan Kontak / Leads
            </p>
            <p className="mt-1 text-sm font-semibold text-navy">
              {savedSettings.leadNotifyEmail?.trim()
                ? savedSettings.leadNotifyEmail.trim()
                : `Mengikuti Email Kontak Utama (${savedSettings.contactEmail})`}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Nomor WhatsApp</p>
            <p className="mt-1 text-sm font-semibold text-navy">
              {savedSettings.whatsappNumber ? formatWhatsAppDisplay(savedSettings.whatsappNumber) : 'Belum diatur'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Pesan Pembuka WhatsApp Default</p>
            <p className="mt-1 text-sm text-navy">{savedSettings.whatsappMessage || '—'}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Teks Waktu Respon</p>
            <p className="mt-1 text-sm text-navy">{savedSettings.responseTimeText}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Teks Tombol CTA Header</p>
            <p className="mt-1 text-sm font-semibold text-navy">
              {savedSettings.headerCtaLabel || "Let's Talk"}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Tagline Copyright Footer</p>
            <p className="mt-1 text-sm text-navy">
              {savedSettings.footerCopyrightTagline || 'Advertise Digital Choice'}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Alamat Kantor Studio (Footer)</p>
            <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-navy">
              {savedSettings.officeAddress || SITE_SETTINGS.officeAddress}
            </p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Teks Tentang DEXS di Footer</p>
            <p className="mt-1 text-sm leading-relaxed text-navy">{savedSettings.tagline}</p>
          </div>
        </div>
      </section>

      <ReadOnlyLinksCard
        badge="02 · Header"
        title="Menu Navigasi Header"
        items={savedSettings.navLinks.map((x) => ({ label: x.label, url: x.to }))}
      />
      <ReadOnlyLinksCard
        badge="03 · Media Sosial (5 Platform)"
        title="Tautan Media Sosial (IG, Threads, LinkedIn, TikTok, FB)"
        items={savedSettings.socialLinks.map((x) => ({ label: x.label, url: x.href }))}
      />
      <ReadOnlyLinksCard
        badge="04 · Legal Footer"
        title="Tautan Legal Footer Bawah"
        items={savedSettings.legalLinks.map((x) => ({ label: x.label, url: x.href }))}
      />

      <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              05 · Visibilitas Mesin Pencari (SEO)
            </span>
            <h2 className="mt-3 font-display text-lg font-bold text-navy">Search Engine Visibility</h2>
          </div>
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              savedSettings.robotsIndex ? 'bg-amber-50 text-amber-800' : 'bg-ice text-navy'
            }`}
          >
            {savedSettings.robotsIndex ? 'index, follow' : 'noindex, nofollow'}
          </span>
        </div>
        <p className="text-xs leading-relaxed text-slate">
          {savedSettings.robotsIndex
            ? 'Runtime meta allows indexing (index, follow). Ensure build env VITE_ALLOW_INDEXING=true so static index.html and robots.txt match.'
            : 'Runtime meta is set to noindex, nofollow (recommended during preview; keep VITE_ALLOW_INDEXING=false in build).'}
        </p>
      </section>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
          <AdminIcon name="back" />
          <span>Cancel</span>
        </button>
        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-xs font-semibold text-blue">
          Editing Site Settings
        </span>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} />}

      {isDirty && (
        <AdminNotice
          type="warning"
          message="Perubahan pengaturan masih berupa draf lokal. Klik 'Save Site Settings' di bawah untuk menerapkan."
        />
      )}

      {loading ? (
        <div className="h-96 rounded-2xl bg-white" aria-busy="true" />
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
            <div>
              <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                01 · Identitas, Kontak &amp; Alamat Studio
              </span>
              <h2 className="mt-3 font-display text-lg font-bold text-navy">Brand, Kontak Publik &amp; Info Footer</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="set-name" className="text-xs font-semibold text-navy">
                  Nama Studio / Brand
                </label>
                <input
                  id="set-name"
                  required
                  value={form.siteName}
                  onChange={(e) => setForm((p) => ({ ...p, siteName: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="set-email" className="text-xs font-semibold text-navy">
                  Email Kontak Publik
                </label>
                <input
                  id="set-email"
                  type="email"
                  required
                  placeholder="dexsinfo@dexsdigital.com"
                  value={form.contactEmail}
                  onChange={(e) => setForm((p) => ({ ...p, contactEmail: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="set-lead-notify-email" className="text-xs font-semibold text-navy">
                  Email Penerima Pesan Kontak / Leads
                </label>
                <input
                  id="set-lead-notify-email"
                  type="email"
                  placeholder={form.contactEmail || 'dexsinfo@dexsdigital.com'}
                  value={form.leadNotifyEmail ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, leadNotifyEmail: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
                <span className="text-[11px] text-slate">
                  Email tujuan notifikasi otomatis saat ada pesan masuk dari form konsultasi &amp; About. Kosongkan untuk memakai Email Kontak Publik.
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="set-whatsapp-number" className="text-xs font-semibold text-navy">
                  Nomor WhatsApp
                </label>
                <input
                  id="set-whatsapp-number"
                  type="tel"
                  placeholder="6285117625851"
                  value={form.whatsappNumber ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                  onBlur={() => setForm((p) => ({ ...p, whatsappNumber: normalizeWhatsAppNumber(p.whatsappNumber) }))}
                  className={ADMIN_INPUT_CLASS}
                />
                <span className="text-[11px] text-slate">
                  Gunakan kode negara tanpa +, contoh: 6285117625851. Kosongkan jika ingin menyembunyikan tombol WhatsApp.
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="set-whatsapp-message" className="text-xs font-semibold text-navy">
                  Pesan Pembuka WhatsApp Default
                </label>
                <input
                  id="set-whatsapp-message"
                  type="text"
                  placeholder="Hello Dexs Digital, I would like to discuss a project."
                  value={form.whatsappMessage ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, whatsappMessage: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="set-response" className="text-xs font-semibold text-navy">
                  Teks Waktu Respon
                </label>
                <input
                  id="set-response"
                  required
                  value={form.responseTimeText}
                  onChange={(e) => setForm((p) => ({ ...p, responseTimeText: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="set-copyright-tagline" className="text-xs font-semibold text-navy">
                  Tagline Copyright Footer
                </label>
                <input
                  id="set-copyright-tagline"
                  placeholder="Advertise Digital Choice"
                  value={form.footerCopyrightTagline ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, footerCopyrightTagline: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
                <span className="text-[11px] text-slate">Tampil di bar biru paling bawah Footer setelah tahun &amp; nama studio.</span>
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <label htmlFor="set-office-address" className="text-xs font-semibold text-navy">
                  Alamat Kantor Studio (Kolom STUDIO OFFICE Footer)
                </label>
                <textarea
                  id="set-office-address"
                  rows={3}
                  placeholder={'Kabupaten Bogor\nJawa Barat 16710\nIndonesia'}
                  value={form.officeAddress ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, officeAddress: e.target.value }))}
                  className={ADMIN_TEXTAREA_CLASS}
                />
                <span className="text-[11px] text-slate">Gunakan baris baru (Enter) untuk memisahkan tiap baris alamat di Footer.</span>
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <label htmlFor="set-tagline" className="text-xs font-semibold text-navy">
                  Teks Tentang DEXS di Footer
                </label>
                <textarea
                  id="set-tagline"
                  required
                  rows={2}
                  value={form.tagline}
                  onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
                  className={ADMIN_TEXTAREA_CLASS}
                />
              </div>

              <div className="sm:col-span-2">
                <AdminNotice
                  type="info"
                  message={`Tujuan email notifikasi aktif saat ini: ${form.leadNotifyEmail?.trim() || form.contactEmail}. Agar email masuk otomatis ke kotak masuk setiap kali ada pesan baru dari formulir Konsultasi atau About, pastikan secret RESEND_API_KEY dan Database Webhook (INSERT pada tabel leads -> Edge Function notify-lead) sudah aktif di Supabase Dashboard.`}
                />
              </div>
            </div>
          </section>

          <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
            <div>
              <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Header &amp; Tombol CTA</span>
              <h2 className="mt-3 font-display text-lg font-bold text-navy">Navigasi Header</h2>
            </div>
            <div className="flex flex-col gap-2 sm:max-w-sm">
              <label htmlFor="set-header-cta" className="text-xs font-semibold text-navy">
                Teks Tombol CTA Utama Header
              </label>
              <input
                id="set-header-cta"
                placeholder="Let's Talk"
                value={form.headerCtaLabel ?? ''}
                onChange={(e) => setForm((p) => ({ ...p, headerCtaLabel: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
              <span className="text-[11px] text-slate">Mengarah ke halaman Kontak (/contact).</span>
            </div>
          </section>

          <LinkArrayCard
            badge="02b · Link Menu Header"
            title="Daftar Menu Navigasi Header"
            urlKey="to"
            helper="Menu utama di bagian atas website dan laci menu HP."
            items={form.navLinks.map((x) => ({ label: x.label, url: x.to }))}
            onChange={(list) => setForm((p) => ({ ...p, navLinks: list.map((x) => ({ label: x.label, to: x.url })) }))}
          />
          <LinkArrayCard
            badge="03 · Media Sosial (5 Platform)"
            title="Tautan Media Sosial"
            urlKey="href"
            urlPlaceholder="https://instagram.com/... (kosongkan jika belum ada)"
            helper="Mendukung 5 ikon resmi: Instagram, Threads, LinkedIn, TikTok, dan Facebook. Jika URL dikosongkan, ikon tetap tampil rapi dan diarahkan ke halaman Kontak."
            items={form.socialLinks.map((x) => ({ label: x.label, url: x.href }))}
            onChange={(list) =>
              setForm((p) => ({ ...p, socialLinks: list.map((x) => ({ label: x.label, href: x.url })) }))
            }
          />
          <LinkArrayCard
            badge="04 · Legal Footer"
            title="Tautan Legal Footer Bawah"
            urlKey="href"
            urlPlaceholder="/privacy-policy or https://..."
            helper="Mendukung rute internal (/privacy-policy, /terms) atau URL eksternal (https://...)."
            items={form.legalLinks.map((x) => ({ label: x.label, url: x.href }))}
            onChange={(list) =>
              setForm((p) => ({ ...p, legalLinks: list.map((x) => ({ label: x.label, href: x.url })) }))
            }
          />

          <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
            <div>
              <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">05 · SEO &amp; Crawlers</span>
              <h2 className="mt-3 font-display text-lg font-bold text-navy">Visibilitas Mesin Pencari</h2>
            </div>

            <div className="space-y-3 rounded-2xl border border-line/50 bg-ice/60 p-5">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-navy">
                <input
                  type="checkbox"
                  checked={Boolean(form.robotsIndex)}
                  onChange={(e) => setForm((p) => ({ ...p, robotsIndex: e.target.checked }))}
                  className="h-4 w-4 accent-blue"
                />
                Izinkan Mesin Pencari Mengindeks Halaman Publik (`index, follow`)
              </label>
              {form.robotsIndex ? (
                <AdminNotice
                  type="warning"
                  message="Meta runtime mengizinkan pengindeksan (index, follow). Pastikan VITE_ALLOW_INDEXING=true saat build produksi agar index.html & robots.txt selaras."
                />
              ) : (
                <p className="text-xs text-slate">
                  Meta runtime disetel ke `noindex, nofollow` (disarankan saat pratinjau; pertahankan `VITE_ALLOW_INDEXING=false` saat build).
                </p>
              )}
            </div>
          </section>

          <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-5 sm:px-8`}>
            <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
              Cancel
            </button>
          <button type="submit" disabled={saving} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 px-8`}>
            <span>{saving ? 'Saving Settings...' : 'Save Site Settings'}</span>
            <ArrowIcon />
          </button>
        </div>
      </form>
      )}

      <AdminUnsavedChangesDialog
        open={unsavedGuard.isDialogOpen}
        onKeepEditing={unsavedGuard.keepEditing}
        onDiscard={unsavedGuard.discardChanges}
      />
    </div>
  )
}
