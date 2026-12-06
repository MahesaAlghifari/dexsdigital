import { type FormEvent, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ABOUT_DATA } from '@/data/about'
import { CONTACT_DATA } from '@/data/contact'
import { HOME_DATA, SERVICES_OVERVIEW } from '@/data/services'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import { listPageContents, savePageContent } from '@/services/adminService'
import type {
  AboutData,
  ContactData,
  HomeData,
  PageContentSlug,
  ProcessStep,
  ServicesOverviewData,
} from '@/types'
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

const PAGE_TABS: Array<{ slug: PageContentSlug; label: string; publicPath: string; description: string }> = [
  { slug: 'home', label: 'Home', publicPath: '/', description: 'Landing hero, studio approach, principles & process steps' },
  { slug: 'services', label: 'Services', publicPath: '/services', description: 'Offerings, delivery process & connected growth' },
  { slug: 'about', label: 'About', publicPath: '/about', description: 'Studio identity, mission, philosophy & capabilities' },
  { slug: 'contact', label: 'Contact', publicPath: '/contact', description: 'Contact hero, sidebar info & inquiry dropdown options' },
]

const FALLBACK_PAGES: Record<PageContentSlug, Record<string, unknown>> = {
  home: HOME_DATA as unknown as Record<string, unknown>,
  services: SERVICES_OVERVIEW as unknown as Record<string, unknown>,
  about: ABOUT_DATA as unknown as Record<string, unknown>,
  contact: CONTACT_DATA as unknown as Record<string, unknown>,
}

function cloneRecord(value: Record<string, unknown>): Record<string, unknown> {
  return JSON.parse(JSON.stringify(value)) as Record<string, unknown>
}

function getHeroSummary(slug: PageContentSlug, data: Record<string, unknown>): { eyebrow: string; title: string; summary: string } {
  if (slug === 'home') {
    const h = (data as unknown as HomeData).hero
    return {
      eyebrow: `${h.code} · ${h.tag}`.trim(),
      title: `${h.titlePrefix} ${h.titleEmphasis}`.trim(),
      summary: h.description,
    }
  }
  const std = data as unknown as { hero?: { eyebrow?: string; title?: string; text?: string } }
  return {
    eyebrow: std.hero?.eyebrow ?? slug,
    title: std.hero?.title ?? slug,
    summary: std.hero?.text ?? '',
  }
}

function formatUpdatedAt(iso?: string): string {
  if (!iso) return 'Default seed'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return 'Default seed'
  return `Updated ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
}

function DetailSectionCard({
  badge,
  title,
  children,
}: {
  badge: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
      <div>
        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">{badge}</span>
        <h2 className="mt-3 font-display text-lg font-bold text-navy">{title}</h2>
      </div>
      {children}
    </section>
  )
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">{label}</p>
      <p className="text-sm leading-relaxed text-navy">{value || '—'}</p>
    </div>
  )
}

function DetailBadgeList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">{label}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item, idx) => (
          <span key={idx} className="inline-flex rounded-full bg-ice px-3 py-1 text-xs font-medium text-navy">
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

function FieldInput({
  id,
  label,
  value,
  onChange,
  multiline = false,
}: {
  id: string
  label: string
  value: string
  onChange: (next: string) => void
  multiline?: boolean
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-semibold text-navy">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={ADMIN_TEXTAREA_CLASS}
        />
      ) : (
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={ADMIN_INPUT_CLASS} />
      )}
    </div>
  )
}

function StandardHeroCard({
  prefix,
  hero,
  onChange,
}: {
  prefix: string
  hero: { eyebrow: string; title: string; text: string }
  onChange: (next: { eyebrow: string; title: string; text: string }) => void
}) {
  return (
    <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
      <div>
        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">01 · Hero</span>
        <h2 className="mt-3 font-display text-lg font-bold text-navy">Page Hero</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldInput
          id={`${prefix}-hero-eyebrow`}
          label="Eyebrow"
          value={hero.eyebrow}
          onChange={(eyebrow) => onChange({ ...hero, eyebrow })}
        />
        <FieldInput
          id={`${prefix}-hero-title`}
          label="Title"
          value={hero.title}
          onChange={(title) => onChange({ ...hero, title })}
        />
      </div>
      <FieldInput
        id={`${prefix}-hero-text`}
        label="Lead Paragraph"
        value={hero.text}
        onChange={(text) => onChange({ ...hero, text })}
        multiline
      />
    </section>
  )
}

function ProcessStepsCard({
  prefix,
  badge,
  steps,
  onChange,
}: {
  prefix: string
  badge: string
  steps: ProcessStep[]
  onChange: (next: ProcessStep[]) => void
}) {
  return (
    <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
      <div>
        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">{badge}</span>
        <h2 className="mt-3 font-display text-lg font-bold text-navy">Process Steps</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {steps.map((step, i) => (
          <div key={step.number} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
            <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
              Step {step.number}
            </span>
            <FieldInput
              id={`${prefix}-step-title-${i}`}
              label="Title"
              value={step.title}
              onChange={(title) => onChange(steps.map((s, idx) => (idx === i ? { ...s, title } : s)))}
            />
            <FieldInput
              id={`${prefix}-step-desc-${i}`}
              label="Description"
              value={step.description}
              onChange={(description) => onChange(steps.map((s, idx) => (idx === i ? { ...s, description } : s)))}
            />
          </div>
        ))}
      </div>
    </section>
  )
}

function LinesEditor({
  id,
  label,
  items,
  onChange,
}: {
  id: string
  label: string
  items: string[]
  onChange: (next: string[]) => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-semibold text-navy">
        {label} (one per line)
      </label>
      <textarea
        id={id}
        rows={Math.max(4, items.length)}
        value={items.join('\n')}
        onChange={(e) => onChange(e.target.value.split('\n').map((s) => s.trimEnd()).filter(Boolean))}
        className={ADMIN_TEXTAREA_CLASS}
      />
    </div>
  )
}

function ReadOnlyPageDetail({ slug, data }: { slug: PageContentSlug; data: Record<string, unknown> }) {
  if (slug === 'home') {
    const d = data as unknown as HomeData
    return (
      <div className="space-y-6">
        <DetailSectionCard badge="01 · Hero" title="Home Hero">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailField label="Kicker" value={`${d.hero.code} · ${d.hero.tag}`} />
            <DetailField label="Headline" value={`${d.hero.titlePrefix} ${d.hero.titleEmphasis}`} />
            <DetailField label="Primary CTA" value={`${d.hero.primaryCta.label} (${d.hero.primaryCta.to})`} />
            <DetailField label="Secondary CTA" value={`${d.hero.secondaryCta.label} (${d.hero.secondaryCta.to})`} />
          </div>
          <DetailField label="Hero Description" value={d.hero.description} />
        </DetailSectionCard>

        <DetailSectionCard badge="02 · Approach" title="Approach Intro">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailField label="Index Label" value={d.intro.index} />
            <DetailField label="Title" value={d.intro.title} />
          </div>
          <DetailField label="Body Copy" value={d.intro.text} />
        </DetailSectionCard>

        <DetailSectionCard badge="03 · Principles" title={d.whyDexs.titleLines.join(' ')}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {d.whyDexs.principles.map((p) => (
              <div key={p.number} className="space-y-2 rounded-xl bg-ice/70 p-5">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                  {p.number}
                </span>
                <h3 className="font-display text-base font-bold text-navy">{p.title}</h3>
                <p className="text-xs leading-relaxed text-slate">{p.description}</p>
              </div>
            ))}
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="04 · Process" title="Process Steps">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {d.processSteps.map((step) => (
              <div key={step.number} className="space-y-1.5 rounded-xl bg-ice/70 p-5">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                  Step {step.number}
                </span>
                <h3 className="font-display text-base font-bold text-navy">{step.title}</h3>
                <p className="text-xs leading-relaxed text-slate">{step.description}</p>
              </div>
            ))}
          </div>
        </DetailSectionCard>
      </div>
    )
  }

  if (slug === 'services') {
    const d = data as unknown as ServicesOverviewData
    return (
      <div className="space-y-6">
        <DetailSectionCard badge="01 · Hero" title={d.hero.title}>
          <DetailField label="Eyebrow" value={d.hero.eyebrow} />
          <DetailField label="Lead Paragraph" value={d.hero.text} />
        </DetailSectionCard>

        <DetailSectionCard badge="02 · Offerings" title="Service Offerings">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {d.offerings.map((off) => (
              <div key={off.number} className="space-y-3 rounded-xl bg-ice/70 p-5">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                  Offering {off.number}
                </span>
                <h3 className="font-display text-base font-bold text-navy">{off.title}</h3>
                <p className="text-xs leading-relaxed text-slate">{off.description}</p>
                <DetailBadgeList label="Features" items={off.features} />
              </div>
            ))}
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="03 · Connected Growth" title={d.connectedGrowth.title}>
          <DetailField label="Body Copy" value={d.connectedGrowth.text} />
          <DetailField label="CTA Headline" value={d.ctaTitle} />
        </DetailSectionCard>
      </div>
    )
  }

  if (slug === 'about') {
    const d = data as unknown as AboutData
    return (
      <div className="space-y-6">
        <DetailSectionCard badge="01 · Hero" title={d.hero.title}>
          <DetailField label="Eyebrow" value={d.hero.eyebrow} />
          <DetailField label="Lead Paragraph" value={d.hero.text} />
        </DetailSectionCard>

        <DetailSectionCard badge="02 · Identity & Mission" title="Studio Narrative">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="space-y-2 rounded-xl bg-ice/70 p-5">
              <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue">WHO WE ARE</span>
              <h3 className="font-display text-base font-bold text-navy">{d.whoWeAre.title}</h3>
              <p className="text-xs leading-relaxed text-slate">{d.whoWeAre.text}</p>
            </div>
            <div className="space-y-2 rounded-xl bg-ice/70 p-5">
              <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue">OUR MISSION</span>
              <h3 className="font-display text-base font-bold text-navy">{d.mission.title}</h3>
              <p className="text-xs leading-relaxed text-slate">{d.mission.text}</p>
            </div>
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="03 · Philosophy" title={d.philosophy.title}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {d.philosophy.items.map((item) => (
              <div key={item.number} className="rounded-xl bg-ice/70 p-4">
                <p className="font-display text-xs font-bold text-blue">{item.number}</p>
                <p className="mt-1 font-display text-sm font-bold text-navy">{item.title}</p>
              </div>
            ))}
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="04 · Capabilities" title="Studio Capabilities">
          <DetailBadgeList label="Capabilities" items={d.capabilities} />
        </DetailSectionCard>
      </div>
    )
  }

  const d = data as unknown as ContactData
  return (
    <div className="space-y-6">
      <DetailSectionCard badge="01 · Hero" title={d.hero.title}>
        <DetailField label="Eyebrow" value={d.hero.eyebrow} />
        <DetailField label="Lead Paragraph" value={d.hero.text} />
      </DetailSectionCard>

      <DetailSectionCard badge="02 · Sidebar & Form Options" title={d.side.heading}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailField label="Contact Email" value={d.side.email} />
          <DetailField label="Response Time" value={d.side.responseTime} />
        </div>
        <DetailField label="Sidebar Description" value={d.side.description} />
        <div className="grid grid-cols-1 gap-5 border-t border-line/60 pt-4 sm:grid-cols-2">
          <DetailBadgeList label="Service Options" items={d.serviceOptions} />
          <DetailBadgeList label="Budget Ranges" items={d.budgetRanges} />
        </div>
      </DetailSectionCard>
    </div>
  )
}

export default function AdminPagesPage() {
  usePageMeta('Page Content | Admin | Dexs Digital', undefined, { noIndex: true })

  const [searchParams, setSearchParams] = useSearchParams()
  const [savedPagesMap, setSavedPagesMap] = useState<Record<PageContentSlug, Record<string, unknown>>>(FALLBACK_PAGES)
  const [updatedAtMap, setUpdatedAtMap] = useState<Partial<Record<PageContentSlug, string>>>({})
  const [draftData, setDraftData] = useState<Record<string, unknown>>(FALLBACK_PAGES.home)
  const [draftSlug, setDraftSlug] = useState<PageContentSlug | null>(null)
  const [rawMode, setRawMode] = useState(false)
  const [rawJson, setRawJson] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const rawSlug = searchParams.get('slug')
  const validTab = PAGE_TABS.find((t) => t.slug === rawSlug) ?? null
  const activeSlug = validTab?.slug ?? null
  const isEditing = Boolean(activeSlug && searchParams.get('mode') === 'edit')

  const isDirty = Boolean(
    activeSlug &&
      isEditing &&
      draftSlug === activeSlug &&
      (rawMode
        ? rawJson !== JSON.stringify(savedPagesMap[activeSlug], null, 2)
        : JSON.stringify(draftData) !== JSON.stringify(savedPagesMap[activeSlug])),
  )
  const unsavedGuard = useUnsavedChangesGuard(isDirty)

  useEffect(() => {
    if (rawSlug && !validTab) {
      setSearchParams({}, { replace: true })
    }
  }, [rawSlug, validTab, setSearchParams])

  useEffect(() => {
    let active = true
    listPageContents()
      .then((rows) => {
        if (!active) return
        const next = { ...FALLBACK_PAGES }
        const timestamps: Partial<Record<PageContentSlug, string>> = {}
        for (const row of rows) {
          next[row.slug] = row.data
          timestamps[row.slug] = row.updatedAt
        }
        setSavedPagesMap(next)
        setUpdatedAtMap(timestamps)
      })
      .catch((err) => {
        if (active) setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load pages.' })
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!activeSlug || !isEditing) {
      setDraftSlug(null)
      return
    }
    if (draftSlug !== activeSlug) {
      const baseline = cloneRecord(savedPagesMap[activeSlug])
      setDraftData(baseline)
      setRawJson(JSON.stringify(baseline, null, 2))
      setRawMode(false)
      setDraftSlug(activeSlug)
    }
  }, [activeSlug, isEditing, draftSlug, savedPagesMap])

  function openDetail(slug: PageContentSlug) {
    setNotice(null)
    setSearchParams({ slug })
  }

  function openEdit(slug: PageContentSlug) {
    const baseline = cloneRecord(savedPagesMap[slug])
    setDraftData(baseline)
    setRawJson(JSON.stringify(baseline, null, 2))
    setRawMode(false)
    setDraftSlug(slug)
    setNotice(null)
    setSearchParams({ slug, mode: 'edit' })
  }

  function handleCancelEdit() {
    if (!activeSlug) return
    unsavedGuard.confirmOrRun(() => {
      const baseline = cloneRecord(savedPagesMap[activeSlug])
      setDraftData(baseline)
      setRawJson(JSON.stringify(baseline, null, 2))
      setRawMode(false)
      setDraftSlug(null)
      setNotice(null)
      setSearchParams({ slug: activeSlug })
    })
  }

  function updateDraft<T>(next: T) {
    const obj = next as Record<string, unknown>
    setDraftData(obj)
    setRawJson(JSON.stringify(obj, null, 2))
  }

  function toggleRawMode() {
    setNotice(null)
    if (!rawMode) {
      setRawJson(JSON.stringify(draftData, null, 2))
      setRawMode(true)
      return
    }
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>
      setDraftData(parsed)
      setRawMode(false)
    } catch {
      setNotice({ type: 'error', message: 'Invalid JSON syntax. Fix JSON errors before switching to Visual Editor.' })
    }
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!activeSlug) return
    setNotice(null)
    let payload = draftData

    if (rawMode) {
      try {
        payload = JSON.parse(rawJson) as Record<string, unknown>
      } catch {
        setNotice({ type: 'error', message: 'Invalid JSON syntax. Cannot save.' })
        return
      }
    }

    setSaving(true)
    try {
      const saved = await savePageContent(activeSlug, payload)
      setSavedPagesMap((prev) => ({ ...prev, [activeSlug]: saved.data }))
      setUpdatedAtMap((prev) => ({ ...prev, [activeSlug]: saved.updatedAt }))
      setDraftSlug(null)
      setNotice({ type: 'success', message: `Saved "${activeSlug}" page content.` })
      unsavedGuard.runWithoutGuard(() => setSearchParams({ slug: activeSlug }))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to save page content.' })
    } finally {
      setSaving(false)
    }
  }

  if (!activeSlug) {
    return (
      <div className="space-y-6">
        <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
          <div>
            <p className="text-sm font-semibold text-navy">6 Public Pages Managed via Supabase</p>
            <p className="mt-0.5 text-xs text-slate">Select any page card below to inspect live copy before editing.</p>
          </div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-xs font-semibold text-blue">
            {PAGE_TABS.length} pages
          </span>
        </div>

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-52 rounded-2xl bg-white" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {PAGE_TABS.map((tab) => {
              const hero = getHeroSummary(tab.slug, savedPagesMap[tab.slug])
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => openDetail(tab.slug)}
                  className={`${ADMIN_CARD_CLASS} group flex min-h-11 flex-col justify-between p-6 text-left transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-20px_rgba(36,91,219,0.28)] focus-visible:outline-2 focus-visible:outline-blue`}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 font-mono text-[11px] font-semibold text-blue">
                        {tab.slug}
                      </span>
                      <span className="inline-flex rounded-full bg-ice px-2.5 py-0.5 text-[11px] font-medium text-slate">
                        {tab.publicPath}
                      </span>
                    </div>

                    <div>
                      <h2 className="font-display text-xl font-bold text-navy transition group-hover:text-blue">
                        {tab.label}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate">{hero.title}</p>
                    </div>

                    <p className="text-[11px] text-slate">{tab.description}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-line/60 pt-3 text-xs">
                    <span className="text-slate">{formatUpdatedAt(updatedAtMap[tab.slug])}</span>
                    <span className="font-semibold text-blue">Inspect →</span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  if (!isEditing && validTab) {
    const savedData = savedPagesMap[activeSlug]
    return (
      <div className="space-y-6">
        <AdminDetailActionBar
          backLabel="All Pages"
          onBack={() => {
            setNotice(null)
            setSearchParams({})
          }}
          editLabel="Edit Content"
          editAriaLabel={`Edit ${validTab.label} page content`}
          onEdit={() => openEdit(activeSlug)}
          extraActions={
            <a
              href={validTab.publicPath}
              target="_blank"
              rel="noreferrer"
              className={ADMIN_PILL_BTN_SECONDARY}
            >
              <AdminIcon name="eye" />
              <span>Preview Route</span>
            </a>
          }
        />

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-6 sm:px-8`}>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex rounded-full bg-soft px-3 py-1 font-mono text-[11px] font-semibold text-blue">
                {validTab.slug}
              </span>
              <span className="inline-flex rounded-full bg-ice px-3 py-1 text-[11px] font-medium text-slate">
                {validTab.publicPath}
              </span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-bold text-navy">{validTab.label} Page</h1>
          </div>
          <span className="text-xs text-slate">{formatUpdatedAt(updatedAtMap[activeSlug])}</span>
        </div>

        {loading ? (
          <div className="h-96 rounded-2xl bg-white" aria-busy="true" />
        ) : (
          <ReadOnlyPageDetail slug={activeSlug} data={savedData} />
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
            <AdminIcon name="back" />
            <span>Cancel</span>
          </button>
          <div>
            <p className="text-xs text-slate">Editing Page Content</p>
            <p className="font-display text-base font-bold text-navy">
              {validTab?.label} <span className="font-mono text-xs font-semibold text-blue">({activeSlug})</span>
            </p>
          </div>
        </div>

        <button type="button" onClick={toggleRawMode} className={ADMIN_PILL_BTN_SECONDARY}>
          {rawMode ? 'Visual Editor' : 'Raw JSON'}
        </button>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} />}

      <form onSubmit={handleSave} className="space-y-6">
        {rawMode ? (
          <section className={`${ADMIN_CARD_CLASS} space-y-3 p-6 sm:p-8`}>
            <label htmlFor="raw-page-json" className="block text-xs font-semibold text-navy">
              Raw JSON (`{activeSlug}`)
            </label>
            <textarea
              id="raw-page-json"
              rows={22}
              value={rawJson}
              onChange={(e) => setRawJson(e.target.value)}
              className="w-full rounded-xl border border-line/80 bg-ice/45 p-4 font-mono text-xs focus:border-blue focus:bg-white"
            />
          </section>
        ) : (
          <div className="space-y-6">
            {activeSlug === 'home' && (() => {
              const d = draftData as unknown as HomeData
              return (
                <>
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">01 · Hero</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Home Hero</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldInput id="h-code" label="Kicker Code" value={d.hero.code} onChange={(code) => updateDraft({ ...d, hero: { ...d.hero, code } })} />
                      <FieldInput id="h-tag" label="Kicker Tag" value={d.hero.tag} onChange={(tag) => updateDraft({ ...d, hero: { ...d.hero, tag } })} />
                      <FieldInput id="h-tp" label="Title Prefix" value={d.hero.titlePrefix} onChange={(titlePrefix) => updateDraft({ ...d, hero: { ...d.hero, titlePrefix } })} />
                      <FieldInput id="h-te" label="Title Emphasis" value={d.hero.titleEmphasis} onChange={(titleEmphasis) => updateDraft({ ...d, hero: { ...d.hero, titleEmphasis } })} />
                      <FieldInput id="h-cta1" label="Primary CTA Label" value={d.hero.primaryCta.label} onChange={(label) => updateDraft({ ...d, hero: { ...d.hero, primaryCta: { ...d.hero.primaryCta, label } } })} />
                      <FieldInput id="h-cta2" label="Secondary CTA Label" value={d.hero.secondaryCta.label} onChange={(label) => updateDraft({ ...d, hero: { ...d.hero, secondaryCta: { ...d.hero.secondaryCta, label } } })} />
                    </div>
                    <FieldInput id="h-desc" label="Hero Description" value={d.hero.description} onChange={(description) => updateDraft({ ...d, hero: { ...d.hero, description } })} multiline />
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Approach</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Approach Intro</h2>
                    </div>
                    <FieldInput id="h-intro-idx" label="Index Label" value={d.intro.index} onChange={(index) => updateDraft({ ...d, intro: { ...d.intro, index } })} />
                    <FieldInput id="h-intro-title" label="Title" value={d.intro.title} onChange={(title) => updateDraft({ ...d, intro: { ...d.intro, title } })} />
                    <FieldInput id="h-intro-text" label="Body" value={d.intro.text} onChange={(text) => updateDraft({ ...d, intro: { ...d.intro, text } })} multiline />
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">03 · Principles</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Why DEXS</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldInput id="h-why-1" label="Title Line 1" value={d.whyDexs.titleLines[0]} onChange={(line0) => updateDraft({ ...d, whyDexs: { ...d.whyDexs, titleLines: [line0, d.whyDexs.titleLines[1]] } })} />
                      <FieldInput id="h-why-2" label="Title Line 2" value={d.whyDexs.titleLines[1]} onChange={(line1) => updateDraft({ ...d, whyDexs: { ...d.whyDexs, titleLines: [d.whyDexs.titleLines[0], line1] } })} />
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      {d.whyDexs.principles.map((p, i) => (
                        <div key={p.number} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                          <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">{p.number}</span>
                          <FieldInput id={`h-pr-t-${i}`} label="Title" value={p.title} onChange={(title) => updateDraft({ ...d, whyDexs: { ...d.whyDexs, principles: d.whyDexs.principles.map((item, idx) => (idx === i ? { ...item, title } : item)) } })} />
                          <FieldInput id={`h-pr-d-${i}`} label="Description" value={p.description ?? ''} onChange={(description) => updateDraft({ ...d, whyDexs: { ...d.whyDexs, principles: d.whyDexs.principles.map((item, idx) => (idx === i ? { ...item, description } : item)) } })} multiline />
                        </div>
                      ))}
                    </div>
                  </section>

                  <ProcessStepsCard prefix="home" badge="04 · Process" steps={d.processSteps} onChange={(processSteps) => updateDraft({ ...d, processSteps })} />
                </>
              )
            })()}

            {activeSlug === 'services' && (() => {
              const d = draftData as unknown as ServicesOverviewData
              return (
                <>
                  <StandardHeroCard prefix="svc" hero={d.hero} onChange={(hero) => updateDraft({ ...d, hero })} />
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Offerings</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Service Offerings</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      {d.offerings.map((off, i) => (
                        <div key={off.number} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                          <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">Offering {off.number}</span>
                          <FieldInput id={`svc-off-t-${i}`} label="Title" value={off.title} onChange={(title) => updateDraft({ ...d, offerings: d.offerings.map((o, idx) => (idx === i ? { ...o, title } : o)) })} />
                          <FieldInput id={`svc-off-d-${i}`} label="Description" value={off.description} onChange={(description) => updateDraft({ ...d, offerings: d.offerings.map((o, idx) => (idx === i ? { ...o, description } : o)) })} multiline />
                          <LinesEditor id={`svc-off-f-${i}`} label="Features" items={off.features} onChange={(features) => updateDraft({ ...d, offerings: d.offerings.map((o, idx) => (idx === i ? { ...o, features } : o)) })} />
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">03 · Connected Growth</span>
                    <FieldInput id="svc-cg-title" label="Connected Growth Title" value={d.connectedGrowth.title} onChange={(title) => updateDraft({ ...d, connectedGrowth: { ...d.connectedGrowth, title } })} />
                    <FieldInput id="svc-cg-text" label="Connected Growth Text" value={d.connectedGrowth.text} onChange={(text) => updateDraft({ ...d, connectedGrowth: { ...d.connectedGrowth, text } })} multiline />
                    <FieldInput id="svc-cta" label="CTA Headline" value={d.ctaTitle} onChange={(ctaTitle) => updateDraft({ ...d, ctaTitle })} />
                  </section>
                </>
              )
            })()}

            {activeSlug === 'about' && (() => {
              const d = draftData as unknown as AboutData
              return (
                <>
                  <StandardHeroCard prefix="ab" hero={d.hero} onChange={(hero) => updateDraft({ ...d, hero })} />
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Identity &amp; Mission</span>
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      <div className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                        <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue">WHO WE ARE</span>
                        <FieldInput id="ab-who-t" label="Title" value={d.whoWeAre.title} onChange={(title) => updateDraft({ ...d, whoWeAre: { ...d.whoWeAre, title } })} />
                        <FieldInput id="ab-who-x" label="Text" value={d.whoWeAre.text} onChange={(text) => updateDraft({ ...d, whoWeAre: { ...d.whoWeAre, text } })} multiline />
                      </div>
                      <div className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                        <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-blue">OUR MISSION</span>
                        <FieldInput id="ab-mis-t" label="Title" value={d.mission.title} onChange={(title) => updateDraft({ ...d, mission: { ...d.mission, title } })} />
                        <FieldInput id="ab-mis-x" label="Text" value={d.mission.text} onChange={(text) => updateDraft({ ...d, mission: { ...d.mission, text } })} multiline />
                      </div>
                    </div>
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">03 · Philosophy</span>
                    <FieldInput id="ab-phil-t" label="Section Title" value={d.philosophy.title} onChange={(title) => updateDraft({ ...d, philosophy: { ...d.philosophy, title } })} />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      {d.philosophy.items.map((item, i) => (
                        <div key={item.number} className="rounded-xl border border-line/50 bg-ice/60 p-4">
                          <FieldInput
                            id={`ab-phil-${i}`}
                            label={`Principle ${item.number}`}
                            value={item.title}
                            onChange={(title) => updateDraft({ ...d, philosophy: { ...d.philosophy, items: d.philosophy.items.map((it, idx) => (idx === i ? { ...it, title } : it)) } })}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">04 · Capabilities</span>
                    <LinesEditor id="ab-caps" label="Capabilities" items={d.capabilities} onChange={(capabilities) => updateDraft({ ...d, capabilities })} />
                  </section>
                </>
              )
            })()}

            {activeSlug === 'contact' && (() => {
              const d = draftData as unknown as ContactData
              return (
                <>
                  <StandardHeroCard prefix="ct" hero={d.hero} onChange={(hero) => updateDraft({ ...d, hero })} />
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Sidebar &amp; Form Options</span>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <FieldInput id="ct-h" label="Heading" value={d.side.heading} onChange={(heading) => updateDraft({ ...d, side: { ...d.side, heading } })} />
                      <FieldInput id="ct-e" label="Contact Email" value={d.side.email} onChange={(email) => updateDraft({ ...d, side: { ...d.side, email } })} />
                      <FieldInput id="ct-r" label="Response Time" value={d.side.responseTime} onChange={(responseTime) => updateDraft({ ...d, side: { ...d.side, responseTime } })} />
                    </div>
                    <FieldInput id="ct-d" label="Description" value={d.side.description} onChange={(description) => updateDraft({ ...d, side: { ...d.side, description } })} multiline />
                    <div className="grid grid-cols-1 gap-5 border-t border-line/60 pt-4 sm:grid-cols-2">
                      <LinesEditor id="ct-svc" label="Service Dropdown Options" items={d.serviceOptions} onChange={(serviceOptions) => updateDraft({ ...d, serviceOptions })} />
                      <LinesEditor id="ct-bud" label="Budget Dropdown Ranges" items={d.budgetRanges} onChange={(budgetRanges) => updateDraft({ ...d, budgetRanges })} />
                    </div>
                  </section>
                </>
              )
            })()}
          </div>
        )}

        <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-5 sm:px-8`}>
          <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 px-8`}>
            <span>{saving ? 'Saving...' : `Save "${activeSlug}"`}</span>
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
