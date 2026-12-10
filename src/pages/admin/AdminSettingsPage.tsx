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
    setSaving(true)
    setNotice(null)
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
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Site Name</p>
                  <p className="mt-1 text-sm font-semibold text-navy">{savedSettings.siteName}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Public Contact Email</p>
                  <p className="mt-1 text-sm font-semibold text-blue">{savedSettings.contactEmail}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">WhatsApp Number</p>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    {savedSettings.whatsappNumber ? formatWhatsAppDisplay(savedSettings.whatsappNumber) : 'Not configured'}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Default WhatsApp Greeting</p>
                  <p className="mt-1 text-sm text-navy">{savedSettings.whatsappMessage || '—'}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Response Time Text</p>
                  <p className="mt-1 text-sm text-navy">{savedSettings.responseTimeText}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Footer Brand Tagline</p>
                  <p className="mt-1 text-sm leading-relaxed text-navy">{savedSettings.tagline}</p>
                </div>
              </div>
            </section>

            <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                    02 · Search Engine Visibility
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

            <ReadOnlyLinksCard
              badge="03 · Header Navigation"
              title="Header Navigation Links"
              items={savedSettings.navLinks.map((x) => ({ label: x.label, url: x.to }))}
            />
            <ReadOnlyLinksCard
              badge="04 · Footer Services"
              title="Footer Services Column"
              items={savedSettings.footerServices.map((x) => ({ label: x.label, url: x.to }))}
            />
            <ReadOnlyLinksCard
              badge="05 · Footer Company"
              title="Footer Company Column"
              items={savedSettings.footerCompany.map((x) => ({ label: x.label, url: x.to }))}
            />
            <ReadOnlyLinksCard
              badge="06 · Social Links"
              title="Social Links"
              items={savedSettings.socialLinks.map((x) => ({ label: x.label, url: x.href }))}
            />
            <ReadOnlyLinksCard
              badge="07 · Legal Links"
              title="Legal Links"
              items={savedSettings.legalLinks.map((x) => ({ label: x.label, url: x.href }))}
            />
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

      {loading ? (
        <div className="h-96 rounded-2xl bg-white" aria-busy="true" />
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
            <div>
              <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">01 · Identity</span>
              <h2 className="mt-3 font-display text-lg font-bold text-navy">Brand &amp; Public Contact</h2>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="set-name" className="text-xs font-semibold text-navy">
                  Site Name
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
                  Public Contact Email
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
                <label htmlFor="set-whatsapp-number" className="text-xs font-semibold text-navy">
                  WhatsApp Number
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
                  Use country code without +, e.g. 6285117625851. Leave blank to hide WhatsApp buttons.
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="set-whatsapp-message" className="text-xs font-semibold text-navy">
                  Default WhatsApp Greeting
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

              <div className="flex flex-col gap-2 sm:col-span-2">
                <label htmlFor="set-response" className="text-xs font-semibold text-navy">
                  Response Time Text
                </label>
                <input
                  id="set-response"
                  required
                  value={form.responseTimeText}
                  onChange={(e) => setForm((p) => ({ ...p, responseTimeText: e.target.value }))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex flex-col gap-2 sm:col-span-2">
                <label htmlFor="set-tagline" className="text-xs font-semibold text-navy">
                  Footer Brand Tagline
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
            </div>
          </section>

          <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
            <div>
              <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · SEO &amp; Crawlers</span>
              <h2 className="mt-3 font-display text-lg font-bold text-navy">Search Engine Visibility</h2>
            </div>

            <div className="space-y-3 rounded-2xl border border-line/50 bg-ice/60 p-5">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-navy">
                <input
                  type="checkbox"
                  checked={Boolean(form.robotsIndex)}
                  onChange={(e) => setForm((p) => ({ ...p, robotsIndex: e.target.checked }))}
                  className="h-4 w-4 accent-blue"
                />
                Allow Search Engine Indexing (`index, follow`) on public pages
              </label>
              {form.robotsIndex ? (
                <AdminNotice
                  type="warning"
                  message="Runtime meta allows indexing (index, follow). Static crawlers read index.html and robots.txt from build time — set VITE_ALLOW_INDEXING=true on production deploy to fully enable indexing."
                />
              ) : (
                <p className="text-xs text-slate">
                  Runtime meta is set to `noindex, nofollow` (recommended while in preview; keep `VITE_ALLOW_INDEXING=false` at build time).
                </p>
              )}
            </div>
          </section>

          <LinkArrayCard
            badge="03 · Header"
            title="Header Navigation Links"
            urlKey="to"
            items={form.navLinks.map((x) => ({ label: x.label, url: x.to }))}
            onChange={(list) => setForm((p) => ({ ...p, navLinks: list.map((x) => ({ label: x.label, to: x.url })) }))}
          />
          <LinkArrayCard
            badge="04 · Footer Services"
            title="Footer Services Column"
            urlKey="to"
            items={form.footerServices.map((x) => ({ label: x.label, url: x.to }))}
            onChange={(list) =>
              setForm((p) => ({ ...p, footerServices: list.map((x) => ({ label: x.label, to: x.url })) }))
            }
          />
          <LinkArrayCard
            badge="05 · Footer Company"
            title="Footer Company Column"
            urlKey="to"
            items={form.footerCompany.map((x) => ({ label: x.label, url: x.to }))}
            onChange={(list) =>
              setForm((p) => ({ ...p, footerCompany: list.map((x) => ({ label: x.label, to: x.url })) }))
            }
          />
          <LinkArrayCard
            badge="06 · Social"
            title="Social Links"
            urlKey="href"
            items={form.socialLinks.map((x) => ({ label: x.label, url: x.href }))}
            onChange={(list) =>
              setForm((p) => ({ ...p, socialLinks: list.map((x) => ({ label: x.label, href: x.url })) }))
            }
          />
          <LinkArrayCard
            badge="07 · Legal"
            title="Legal Links"
            urlKey="href"
            urlPlaceholder="/privacy-policy or https://..."
            helper="Supports internal routes (e.g. /privacy-policy, /terms) or external URLs (https://...)."
            items={form.legalLinks.map((x) => ({ label: x.label, url: x.href }))}
            onChange={(list) =>
              setForm((p) => ({ ...p, legalLinks: list.map((x) => ({ label: x.label, href: x.url })) }))
            }
          />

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
