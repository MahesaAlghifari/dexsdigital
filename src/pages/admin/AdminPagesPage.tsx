import { type FormEvent, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ABOUT_DATA, ABOUT_TEAM_DEFAULT } from '@/data/about'
import { CONTACT_DATA } from '@/data/contact'
import {
  HOME_BRIEF_DEFAULT,
  HOME_CLIENT_LOGOS_DEFAULT,
  HOME_DATA,
  HOME_PILLARS_DEFAULT,
  SERVICES_CONNECTED_GROWTH_DEFAULT,
  SERVICES_OVERVIEW,
  SERVICES_PLANS_DEFAULT,
  SERVICES_PORTFOLIO_PROOF_DEFAULT,
  SERVICES_PROCESS_DEFAULT,
} from '@/data/services'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import { listPageContents, savePageContent } from '@/services/adminService'
import {
  normalizeAboutPhilosophy,
  normalizeAboutTeamMembers,
  normalizeClientLogos,
  normalizeHomeAboutBanner,
  normalizeServicesData,
} from '@/utils/contentNormalization'
import type {
  AboutData,
  AboutTeamMember,
  ClientLogoItem,
  ContactData,
  HomeBriefSectionCopy,
  HomeData,
  HomePillarItem,
  PageContentSlug,
  ServicesOverviewData,
} from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { ClientLogosEditorSection } from '@/components/admin/ClientLogosEditorSection'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
  AdminDetailActionBar,
  AdminIcon,
  AdminImageField,
  AdminNotice,
  AdminUnsavedChangesDialog,
} from '@/components/admin/AdminUi'

const PAGE_TABS: Array<{ slug: PageContentSlug; label: string; publicPath: string; description: string }> = [
  { slug: 'home', label: 'Home', publicPath: '/', description: 'Showreel hero, statement banner, capability pillars, About Dexs, Logo Klien & Digital Brief' },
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
      eyebrow: h.tag,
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

function ServicesCategorySelector({
  value,
  onChange,
}: {
  value: 'web' | 'marketing'
  onChange: (next: 'web' | 'marketing') => void
}) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select service discipline">
      {[
        { key: 'web' as const, label: 'Web Development' },
        { key: 'marketing' as const, label: 'Performance Marketing' },
      ].map((tab) => {
        const active = value === tab.key
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.key)}
            className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold transition ${
              active ? 'bg-navy text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
            }`}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

function getOfferingIndexForCategory(offerings: ServicesOverviewData['offerings'], cat: 'web' | 'marketing'): number {
  const idx = offerings.findIndex((item) =>
    cat === 'marketing'
      ? item.eyebrow.toLowerCase().includes('marketing')
      : !item.eyebrow.toLowerCase().includes('marketing'),
  )
  return idx >= 0 ? idx : cat === 'marketing' ? Math.min(1, offerings.length - 1) : 0
}

function ReadOnlyServicesDetail({ data: rawData }: { data: ServicesOverviewData }) {
  const data = normalizeServicesData(rawData, SERVICES_OVERVIEW)
  const [cat, setCat] = useState<'web' | 'marketing'>('web')
  const offIdx = getOfferingIndexForCategory(data.offerings, cat)
  const offering = data.offerings[offIdx] ?? data.offerings[0]
  const connected = data.connectedGrowthByCategory?.[cat] ?? SERVICES_CONNECTED_GROWTH_DEFAULT[cat]
  const steps = data.processByCategory?.[cat]?.length
    ? data.processByCategory[cat]
    : SERVICES_PROCESS_DEFAULT[cat]
  const plans = data.plansByCategory?.[cat]?.length ? data.plansByCategory[cat] : SERVICES_PLANS_DEFAULT[cat]
  const planHighlights = data.planHighlightsByCategory?.[cat] ?? []
  const planDisclaimer = data.planDisclaimerByCategory?.[cat] ?? ''
  const proof = data.portfolioProof?.title ? data.portfolioProof : SERVICES_PORTFOLIO_PROOF_DEFAULT

  return (
    <div className="space-y-6">
      <DetailSectionCard badge="01 · Hero" title={data.hero.title}>
        <DetailField label="Eyebrow" value={data.hero.eyebrow} />
        <DetailField label="Lead Paragraph" value={data.hero.text} />
      </DetailSectionCard>

      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <span className="text-xs font-semibold text-navy">Inspecting Category:</span>
        <ServicesCategorySelector value={cat} onChange={setCat} />
      </div>

      {offering && (
        <DetailSectionCard badge="02 · Offering" title={offering.title}>
          <DetailField label="Description" value={offering.description} />
          <DetailBadgeList label="Features" items={offering.features} />
        </DetailSectionCard>
      )}

      <DetailSectionCard badge="03 · Connected Growth" title={connected.title}>
        <DetailField label="Eyebrow" value={connected.eyebrow} />
        <DetailField label="Body Copy" value={connected.text} />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {connected.nodes.map((node, idx) => (
            <div key={`${node.title}-${idx}`} className="rounded-xl bg-ice/70 p-4">
              <p className="font-display text-sm font-bold text-navy">{node.title}</p>
              <p className="mt-1 text-xs text-slate">{node.subtitle}</p>
            </div>
          ))}
        </div>
      </DetailSectionCard>

      <DetailSectionCard badge="04 · How We Deliver" title="Process Milestones">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {steps.map((step) => (
            <div key={step.number} className="space-y-2 rounded-xl bg-ice/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                  Step {step.number}
                </span>
                <span className="text-[11px] font-medium text-slate">
                  {step.tags.slice(0, 2).join(' · ')}
                </span>
              </div>
              <h3 className="font-display text-sm font-bold text-navy">{step.title}</h3>
              <p className="text-xs text-slate">{step.description}</p>
            </div>
          ))}
        </div>
      </DetailSectionCard>

      <DetailSectionCard badge="05 · View Plan" title="Engagement Plan Cards">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
              data.planShowPriceByCategory?.[cat] !== false
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-ice text-slate'
            }`}
          >
            {data.planShowPriceByCategory?.[cat] !== false
              ? 'Harga Paket: Tampil di Website'
              : 'Harga Paket: Disembunyikan'}
          </span>
        </div>
        {planHighlights.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {planHighlights.map((hl) => (
              <div key={hl.title} className="rounded-xl bg-ice/70 p-3">
                <p className="text-xs font-bold text-navy">{hl.title}</p>
                <p className="mt-0.5 text-[11px] text-slate">{hl.subtitle}</p>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {plans.map((plan, idx) => (
            <div key={`${plan.name}-${idx}`} className="space-y-2 rounded-xl bg-ice/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-blue uppercase">{plan.cadence}</span>
                <div className="flex items-center gap-1.5">
                  {plan.highlightBadge && (
                    <span className="rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold text-white">
                      {plan.highlightBadge}
                    </span>
                  )}
                  {plan.featured && (
                    <span className="rounded-full bg-soft px-2 py-0.5 text-[10px] font-bold text-blue">Featured</span>
                  )}
                </div>
              </div>
              <h3 className="font-display text-base font-bold text-navy">{plan.name}</h3>
              {plan.price && (
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-lg font-extrabold text-blue">{plan.price}</p>
                  {(data.planShowPriceByCategory?.[cat] === false || plan.showPrice === false) && (
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate">
                      Disembunyikan di Web
                    </span>
                  )}
                </div>
              )}
              {plan.techBadge && <p className="text-[11px] font-semibold text-navy">{plan.techBadge}</p>}
              <p className="text-xs text-slate">{plan.summary}</p>
              <DetailBadgeList label={plan.featuresHeading || 'Included Features'} items={plan.features} />
            </div>
          ))}
        </div>
        {planDisclaimer && <DetailField label="Bottom Disclaimer" value={planDisclaimer} />}
      </DetailSectionCard>

      <DetailSectionCard badge="06 · Proof & CTA" title={proof.title}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailField label="Proof Eyebrow" value={proof.eyebrow} />
          <DetailField label="Proof Button" value={proof.ctaLabel} />
        </div>
        <DetailField label="Page CTA Headline" value={data.ctaTitle} />
      </DetailSectionCard>
    </div>
  )
}

function ReadOnlyPageDetail({ slug, data }: { slug: PageContentSlug; data: Record<string, unknown> }) {
  if (slug === 'home') {
    const d = data as unknown as HomeData
    const pillars = d.pillars && d.pillars.length > 0 ? d.pillars : HOME_PILLARS_DEFAULT
    const aboutBanner = normalizeHomeAboutBanner(d.testimonials)
    const brief = d.briefSection?.heading ? d.briefSection : HOME_BRIEF_DEFAULT
    const clientLogos = normalizeClientLogos(d.clientLogos, HOME_CLIENT_LOGOS_DEFAULT)
    const activeLogos = clientLogos.filter((item) => item.active)
    const hiddenLogos = clientLogos.filter((item) => !item.active)

    return (
      <div className="space-y-6">
        <DetailSectionCard badge="01 · Hero" title="Showreel Hero">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailField label="Kicker Tag" value={d.hero.tag} />
            <DetailField label="Headline" value={`${d.hero.titlePrefix} ${d.hero.titleEmphasis}`} />
            <DetailField label="Statement CTA Target" value={`${d.hero.primaryCta.label} (${d.hero.primaryCta.to})`} />
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="02 · Statement Banner" title={d.intro.title}>
          <DetailField label="Body Copy" value={d.intro.text} />
        </DetailSectionCard>

        <DetailSectionCard badge="03 · Pillars Accordion" title={`${pillars.length} Capability Panels`}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {pillars.map((pillar, idx) => (
              <div key={`${pillar.id}-${idx}`} className="space-y-2 rounded-xl bg-ice/70 p-4">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-blue">
                  0{idx + 1} · {pillar.tabLabel}
                </span>
                <h3 className="font-display text-sm font-bold text-navy">{pillar.title}</h3>
                <p className="text-xs leading-relaxed text-slate">{pillar.description}</p>
                <p className="font-mono text-[11px] text-blue">
                  {pillar.ctaLabel} → {pillar.to}
                </p>
              </div>
            ))}
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="04 · About Dexs Banner" title="Homepage About Dexs Block">
          <div className="space-y-2 rounded-xl bg-ice/70 p-4">
            <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-blue">
              {aboutBanner.eyebrow}
            </span>
            <h3 className="font-display text-sm font-bold text-navy">{aboutBanner.heading}</h3>
            <p className="text-xs leading-relaxed text-slate">{aboutBanner.quote}</p>
            <p className="text-[11px] font-semibold text-navy">
              {aboutBanner.author} · <span className="font-normal text-slate">{aboutBanner.role}</span>
            </p>
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="05 · Digital Brief" title={brief.heading}>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailField label="Eyebrow" value={brief.eyebrow} />
            <DetailField label="Box Title" value={brief.boxTitle} />
          </div>
          <DetailField label="Directions Copy" value={brief.boxBody} />
          <DetailField label="Highlight Banner" value={brief.highlightText} />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <DetailField label="Email Placeholder" value={brief.emailPlaceholder} />
            <DetailField label="Submit Button" value={brief.buttonLabel} />
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="06 · Logo Klien" title="Logo Klien (Tampil di Beranda)">
          <p className="text-xs text-slate">
            Semua logo tampil di Beranda; logo yang ditandai Prioritas Atas otomatis muncul di baris teratas.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              {activeLogos.length} Prioritas Atas · Baris Teratas
            </span>
            <span className="inline-flex rounded-full bg-ice px-3 py-1 text-xs font-semibold text-slate">
              {hiddenLogos.length} Urutan Reguler · Tampil di Bawah
            </span>
          </div>

          {activeLogos.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {activeLogos.map((logo) => (
                <div key={logo.id} className="space-y-2 rounded-xl border border-line/60 bg-white p-3 text-center">
                  <div className="flex h-12 items-center justify-center">
                    <img
                      src={resolveMediaUrl(logo.logoUrl)}
                      alt={logo.name}
                      className="max-h-10 w-auto max-w-full object-contain"
                      loading="lazy"
                    />
                  </div>
                  <p className="truncate text-[11px] font-semibold text-navy">{logo.name}</p>
                </div>
              ))}
            </div>
          )}

          {hiddenLogos.length > 0 && (
            <div className="border-t border-line/60 pt-4">
              <DetailBadgeList
                label={`Urutan Reguler (${hiddenLogos.length})`}
                items={hiddenLogos.map((item) => item.name)}
              />
            </div>
          )}
        </DetailSectionCard>
      </div>
    )
  }

  if (slug === 'services') {
    return <ReadOnlyServicesDetail data={data as unknown as ServicesOverviewData} />
  }

  if (slug === 'about') {
    const d = data as unknown as AboutData
    const capHeading = d.capabilitiesHeading?.title
      ? d.capabilitiesHeading
      : { eyebrow: 'OUR CAPABILITIES', title: 'Strategy through execution.' }
    const philosophy = normalizeAboutPhilosophy(d.philosophy, ABOUT_DATA.philosophy)
    const teamMembers = normalizeAboutTeamMembers(d.teamMembers, ABOUT_TEAM_DEFAULT)

    return (
      <div className="space-y-6">
        <DetailSectionCard badge="01 · Hero" title={d.hero.title}>
          <DetailField label="Eyebrow" value={d.hero.eyebrow} />
          <DetailField label="Lead Paragraph" value={d.hero.text} />
        </DetailSectionCard>

        <DetailSectionCard badge="02 · Identity & Mission" title="Studio Narrative & Showcase">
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
          {d.showcaseImageUrl ? (
            <div className="space-y-2 border-t border-line/60 pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">Custom Studio Showcase Image</p>
              <img
                src={resolveMediaUrl(d.showcaseImageUrl)}
                alt={d.showcaseImageAlt || 'Dexs Digital creative studio workspace'}
                className="aspect-[21/9] w-full max-w-2xl rounded-2xl object-cover"
                loading="lazy"
              />
            </div>
          ) : (
            <DetailField label="Studio Showcase Visual" value="Using built-in studio workspace photo & interactive discipline strips" />
          )}
        </DetailSectionCard>

        <DetailSectionCard badge="03 · Philosophy" title={philosophy.title}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {philosophy.items.map((item) => (
              <div key={item.number} className="space-y-1 rounded-xl bg-ice/70 p-4">
                <p className="font-display text-xs font-bold text-blue">{item.number}</p>
                <p className="font-display text-sm font-bold text-navy">{item.title}</p>
                {item.description && <p className="text-xs leading-relaxed text-slate">{item.description}</p>}
              </div>
            ))}
          </div>
        </DetailSectionCard>

        <DetailSectionCard badge="04 · Capabilities" title={capHeading.title}>
          <DetailField label="Capabilities Eyebrow" value={capHeading.eyebrow} />
          <DetailBadgeList label="Capabilities" items={d.capabilities} />
        </DetailSectionCard>

        <DetailSectionCard badge="05 · Our Team" title={`${teamMembers.length} Team Portraits`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teamMembers.map((member, idx) => (
              <div key={`${member.name}-${idx}`} className="flex items-center gap-3 rounded-xl bg-ice/70 p-3">
                <img
                  src={resolveMediaUrl(member.imageUrl)}
                  alt={member.name}
                  className="h-14 w-12 shrink-0 rounded-lg object-cover object-top"
                  loading="lazy"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-navy uppercase">{member.name}</p>
                  <p className="truncate text-[11px] text-slate">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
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

      <AdminNotice
        type="info"
        message="Global Contact Email, WhatsApp number, and Response Time are served primarily from Site Settings (/admin/settings). The sidebar values below act as page-level copy & fallback."
      />

      <DetailSectionCard badge="02 · Sidebar & Form Options" title={d.side.heading}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailField label="Fallback Contact Email" value={d.side.email} />
          <DetailField label="Fallback Response Time" value={d.side.responseTime} />
        </div>
        <DetailField label="Sidebar Description" value={d.side.description} />
        <div className="border-t border-line/60 pt-4">
          <DetailBadgeList label="Service Options" items={d.serviceOptions} />
        </div>
      </DetailSectionCard>
    </div>
  )
}

function ServicesEditorSection({
  data: rawData,
  onChange,
}: {
  data: ServicesOverviewData
  onChange: (next: ServicesOverviewData) => void
}) {
  const data = normalizeServicesData(rawData, SERVICES_OVERVIEW)
  const [cat, setCat] = useState<'web' | 'marketing'>('web')
  const offIdx = getOfferingIndexForCategory(data.offerings, cat)
  const offering = data.offerings[offIdx] ?? data.offerings[0]

  const connectedByCat = data.connectedGrowthByCategory ?? SERVICES_CONNECTED_GROWTH_DEFAULT
  const activeConnected = connectedByCat[cat] ?? SERVICES_CONNECTED_GROWTH_DEFAULT[cat]

  const processByCat = data.processByCategory ?? SERVICES_PROCESS_DEFAULT
  const activeSteps = processByCat[cat]?.length ? processByCat[cat] : SERVICES_PROCESS_DEFAULT[cat]

  const plansByCat = data.plansByCategory ?? SERVICES_PLANS_DEFAULT
  const activePlans = plansByCat[cat]?.length ? plansByCat[cat] : SERVICES_PLANS_DEFAULT[cat]

  const highlightsByCat = data.planHighlightsByCategory ?? { web: [], marketing: [] }
  const activeHighlights = highlightsByCat[cat] ?? []
  const disclaimersByCat = data.planDisclaimerByCategory ?? { web: '', marketing: '' }
  const activeDisclaimer = disclaimersByCat[cat] ?? ''
  const showPriceByCat = data.planShowPriceByCategory ?? { web: true, marketing: true }
  const activeCategoryShowPrice = showPriceByCat[cat] !== false

  const proof = data.portfolioProof ?? SERVICES_PORTFOLIO_PROOF_DEFAULT

  function updateShowPriceByCategory(show: boolean) {
    onChange({
      ...data,
      planShowPriceByCategory: {
        ...showPriceByCat,
        [cat]: show,
      },
    })
  }

  function updateConnected(patch: Partial<typeof activeConnected>) {
    onChange({
      ...data,
      connectedGrowthByCategory: {
        ...connectedByCat,
        [cat]: { ...activeConnected, ...patch },
      },
    })
  }

  function updateStep(stepIdx: number, patch: Partial<(typeof activeSteps)[number]>) {
    const nextSteps = activeSteps.map((s, idx) => (idx === stepIdx ? { ...s, ...patch } : s))
    onChange({
      ...data,
      processByCategory: {
        ...processByCat,
        [cat]: nextSteps,
      },
    })
  }

  function updatePlan(planIdx: number, patch: Partial<(typeof activePlans)[number]>) {
    const nextPlans = activePlans.map((p, idx) => (idx === planIdx ? { ...p, ...patch } : p))
    onChange({
      ...data,
      plansByCategory: {
        ...plansByCat,
        [cat]: nextPlans,
      },
    })
  }

  function updateHighlight(hlIdx: number, patch: Partial<(typeof activeHighlights)[number]>) {
    const nextHighlights = activeHighlights.map((h, idx) => (idx === hlIdx ? { ...h, ...patch } : h))
    onChange({
      ...data,
      planHighlightsByCategory: {
        ...highlightsByCat,
        [cat]: nextHighlights,
      },
    })
  }

  function updateDisclaimer(nextText: string) {
    onChange({
      ...data,
      planDisclaimerByCategory: {
        ...disclaimersByCat,
        [cat]: nextText,
      },
    })
  }

  return (
    <>
      <StandardHeroCard prefix="svc" hero={data.hero} onChange={(hero) => onChange({ ...data, hero })} />

      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <div>
          <p className="text-xs font-semibold text-navy">Editing Discipline</p>
          <p className="text-[11px] text-slate">
            Switch between Web Development &amp; Performance Marketing to edit Offerings, Connected Growth, Process Steps &amp; Plans.
          </p>
        </div>
        <ServicesCategorySelector value={cat} onChange={setCat} />
      </div>

      {offering && (
        <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              02 · Offering ({cat === 'web' ? 'Web Development' : 'Performance Marketing'})
            </span>
            <h2 className="mt-3 font-display text-lg font-bold text-navy">Service Offering</h2>
          </div>
          <FieldInput
            id={`svc-off-t-${cat}`}
            label="Title"
            value={offering.title}
            onChange={(title) =>
              onChange({
                ...data,
                offerings: data.offerings.map((o, idx) => (idx === offIdx ? { ...o, title } : o)),
              })
            }
          />
          <FieldInput
            id={`svc-off-d-${cat}`}
            label="Description"
            value={offering.description}
            onChange={(description) =>
              onChange({
                ...data,
                offerings: data.offerings.map((o, idx) => (idx === offIdx ? { ...o, description } : o)),
              })
            }
            multiline
          />
          <LinesEditor
            id={`svc-off-f-${cat}`}
            label="Features"
            items={offering.features}
            onChange={(features) =>
              onChange({
                ...data,
                offerings: data.offerings.map((o, idx) => (idx === offIdx ? { ...o, features } : o)),
              })
            }
          />
        </section>
      )}

      <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
            03 · Connected Growth ({cat === 'web' ? 'Web Architecture' : 'Connected Funnel'})
          </span>
          <h2 className="mt-3 font-display text-lg font-bold text-navy">Connected Growth Section</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            id={`svc-cg-eye-${cat}`}
            label="Eyebrow"
            value={activeConnected.eyebrow}
            onChange={(eyebrow) => updateConnected({ eyebrow })}
          />
          <FieldInput
            id={`svc-cg-title-${cat}`}
            label="Title"
            value={activeConnected.title}
            onChange={(title) => updateConnected({ title })}
          />
        </div>
        <FieldInput
          id={`svc-cg-text-${cat}`}
          label="Body Copy"
          value={activeConnected.text}
          onChange={(text) => updateConnected({ text })}
          multiline
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {activeConnected.nodes.map((node, nIdx) => (
            <div key={`${cat}-node-${nIdx}`} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-4">
              <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                Node 0{nIdx + 1}
              </span>
              <FieldInput
                id={`svc-cg-nt-${cat}-${nIdx}`}
                label="Title"
                value={node.title}
                onChange={(title) =>
                  updateConnected({
                    nodes: activeConnected.nodes.map((it, i) => (i === nIdx ? { ...it, title } : it)),
                  })
                }
              />
              <FieldInput
                id={`svc-cg-ns-${cat}-${nIdx}`}
                label="Subtitle"
                value={node.subtitle}
                onChange={(subtitle) =>
                  updateConnected({
                    nodes: activeConnected.nodes.map((it, i) => (i === nIdx ? { ...it, subtitle } : it)),
                  })
                }
              />
            </div>
          ))}
        </div>
      </section>

      <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
            04 · How We Deliver ({cat === 'web' ? 'Web Development' : 'Performance Marketing'})
          </span>
          <h2 className="mt-3 font-display text-lg font-bold text-navy">Delivery Steps</h2>
        </div>
        <div className="space-y-5">
          {activeSteps.map((step, sIdx) => (
            <div key={`${cat}-step-${step.number}-${sIdx}`} className="space-y-4 rounded-2xl border border-line/50 bg-ice/60 p-5">
              <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                Step {step.number}
              </span>
              <FieldInput
                id={`svc-step-t-${cat}-${sIdx}`}
                label="Step Title"
                value={step.title}
                onChange={(title) => updateStep(sIdx, { title })}
              />
              <FieldInput
                id={`svc-step-d-${cat}-${sIdx}`}
                label="Step Description"
                value={step.description}
                onChange={(description) => updateStep(sIdx, { description })}
                multiline
              />
              <LinesEditor
                id={`svc-step-tags-${cat}-${sIdx}`}
                label="Pill Tags"
                items={step.tags}
                onChange={(tags) => updateStep(sIdx, { tags })}
              />
            </div>
          ))}
        </div>
      </section>

      <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              05 · View Plan ({cat === 'web' ? 'Web Development' : 'Performance Marketing'})
            </span>
            <h2 className="mt-3 font-display text-lg font-bold text-navy">Engagement Plan Cards</h2>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl border border-line bg-ice/70 px-4 py-2.5 text-xs font-semibold text-navy">
            <input
              type="checkbox"
              checked={activeCategoryShowPrice}
              onChange={(e) => updateShowPriceByCategory(e.target.checked)}
              className="h-4 w-4 accent-blue"
            />
            <span>Tampilkan Harga di Website</span>
          </label>
        </div>

        <p className="text-xs text-slate">
          {activeCategoryShowPrice
            ? 'Harga paket saat ini ditampilkan di halaman Layanan. Matikan centang di atas bila ingin menyembunyikan seluruh harga di kategori ini tanpa menghapus angkanya.'
            : 'Harga paket di kategori ini sedang disembunyikan di halaman Layanan. Angka harga di bawah tetap aman tersimpan untuk ditampilkan kembali kapan saja.'}
        </p>

        {activeHighlights.length > 0 && (
          <div className="space-y-3 rounded-2xl border border-line/50 bg-ice/40 p-4">
            <p className="text-xs font-semibold text-navy">Top Highlights Bar</p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {activeHighlights.map((hl, hlIdx) => (
                <div key={`${cat}-hl-${hlIdx}`} className="space-y-2 rounded-xl bg-white p-3">
                  <FieldInput
                    id={`svc-hl-t-${cat}-${hlIdx}`}
                    label={`Highlight ${hlIdx + 1} Title`}
                    value={hl.title}
                    onChange={(title) => updateHighlight(hlIdx, { title })}
                  />
                  <FieldInput
                    id={`svc-hl-s-${cat}-${hlIdx}`}
                    label="Subtitle"
                    value={hl.subtitle}
                    onChange={(subtitle) => updateHighlight(hlIdx, { subtitle })}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {activePlans.map((plan, pIdx) => (
            <div key={`${cat}-plan-${pIdx}`} className="space-y-3 rounded-2xl border border-line/50 bg-ice/60 p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                  Plan 0{pIdx + 1}
                </span>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={Boolean(plan.featured)}
                    onChange={(e) => updatePlan(pIdx, { featured: e.target.checked })}
                    className="h-4 w-4 accent-blue"
                  />
                  Featured
                </label>
              </div>
              <FieldInput
                id={`svc-plan-name-${cat}-${pIdx}`}
                label="Plan Name"
                value={plan.name}
                onChange={(name) => updatePlan(pIdx, { name })}
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <FieldInput
                  id={`svc-plan-cad-${cat}-${pIdx}`}
                  label="Cadence Badge"
                  value={plan.cadence}
                  onChange={(cadence) => updatePlan(pIdx, { cadence })}
                />
                <FieldInput
                  id={`svc-plan-hi-${cat}-${pIdx}`}
                  label="Highlight Badge (Optional)"
                  value={plan.highlightBadge ?? ''}
                  onChange={(highlightBadge) => updatePlan(pIdx, { highlightBadge })}
                />
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <FieldInput
                    id={`svc-plan-price-${cat}-${pIdx}`}
                    label="Price (Optional)"
                    value={plan.price ?? ''}
                    onChange={(price) => updatePlan(pIdx, { price })}
                  />
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-navy">
                    <input
                      type="checkbox"
                      checked={plan.showPrice !== false}
                      onChange={(e) => updatePlan(pIdx, { showPrice: e.target.checked })}
                      className="h-3.5 w-3.5 accent-blue"
                    />
                    Tampilkan Harga Kartu Ini
                  </label>
                </div>
                <FieldInput
                  id={`svc-plan-tech-${cat}-${pIdx}`}
                  label="Tech Badge (Optional)"
                  value={plan.techBadge ?? ''}
                  onChange={(techBadge) => updatePlan(pIdx, { techBadge })}
                />
              </div>
              <FieldInput
                id={`svc-plan-sum-${cat}-${pIdx}`}
                label="Summary"
                value={plan.summary}
                onChange={(summary) => updatePlan(pIdx, { summary })}
                multiline
              />
              <FieldInput
                id={`svc-plan-fh-${cat}-${pIdx}`}
                label="Features Heading (Optional)"
                value={plan.featuresHeading ?? ''}
                onChange={(featuresHeading) => updatePlan(pIdx, { featuresHeading })}
              />
              <LinesEditor
                id={`svc-plan-feat-${cat}-${pIdx}`}
                label="Plan Features"
                items={plan.features}
                onChange={(features) => updatePlan(pIdx, { features })}
              />
              <FieldInput
                id={`svc-plan-to-${cat}-${pIdx}`}
                label="CTA Target Route"
                value={plan.to}
                onChange={(to) => updatePlan(pIdx, { to })}
              />
            </div>
          ))}
        </div>

        <FieldInput
          id={`svc-plan-disclaimer-${cat}`}
          label="Bottom Disclaimer Note (Optional)"
          value={activeDisclaimer}
          onChange={updateDisclaimer}
        />
      </section>

      <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
          06 · Portfolio Proof &amp; CTA
        </span>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FieldInput
            id="svc-proof-eye"
            label="Proof Eyebrow"
            value={proof.eyebrow}
            onChange={(eyebrow) => onChange({ ...data, portfolioProof: { ...proof, eyebrow } })}
          />
          <FieldInput
            id="svc-proof-cta"
            label="Proof Button Label"
            value={proof.ctaLabel}
            onChange={(ctaLabel) => onChange({ ...data, portfolioProof: { ...proof, ctaLabel } })}
          />
        </div>
        <FieldInput
          id="svc-proof-title"
          label="Portfolio Proof Title"
          value={proof.title}
          onChange={(title) => onChange({ ...data, portfolioProof: { ...proof, title } })}
        />
        <FieldInput
          id="svc-cta"
          label="Page CTA Headline"
          value={data.ctaTitle}
          onChange={(ctaTitle) => onChange({ ...data, ctaTitle })}
        />
      </section>
    </>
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
      setNotice({ type: 'success', message: `Perubahan halaman "${validTab?.label ?? activeSlug}" berhasil disimpan.` })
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
            <p className="text-sm font-semibold text-navy">{PAGE_TABS.length} Public Pages Managed via Supabase</p>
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
            <Link
              to={validTab.publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className={ADMIN_PILL_BTN_SECONDARY}
            >
              <AdminIcon name="eye" />
              <span>Preview Route</span>
            </Link>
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
              const pillars: HomePillarItem[] =
                d.pillars && d.pillars.length > 0 ? d.pillars : HOME_PILLARS_DEFAULT
              const brief: HomeBriefSectionCopy = d.briefSection?.heading ? d.briefSection : HOME_BRIEF_DEFAULT
              const clientLogos: ClientLogoItem[] = normalizeClientLogos(d.clientLogos, HOME_CLIENT_LOGOS_DEFAULT)

              return (
                <>
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">01 · Hero</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Showreel Hero</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldInput
                        id="h-tag"
                        label="Kicker Tag"
                        value={d.hero.tag}
                        onChange={(tag) => updateDraft({ ...d, hero: { ...d.hero, tag } })}
                      />
                      <FieldInput
                        id="h-tp"
                        label="Headline Prefix"
                        value={d.hero.titlePrefix}
                        onChange={(titlePrefix) => updateDraft({ ...d, hero: { ...d.hero, titlePrefix } })}
                      />
                      <FieldInput
                        id="h-te"
                        label="Headline Highlight"
                        value={d.hero.titleEmphasis}
                        onChange={(titleEmphasis) => updateDraft({ ...d, hero: { ...d.hero, titleEmphasis } })}
                      />
                      <FieldInput
                        id="h-cta-to"
                        label="Statement Banner CTA Path"
                        value={d.hero.primaryCta.to}
                        onChange={(to) =>
                          updateDraft({ ...d, hero: { ...d.hero, primaryCta: { ...d.hero.primaryCta, to } } })
                        }
                      />
                    </div>
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Statement Banner</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Statement Banner Copy</h2>
                    </div>
                    <FieldInput
                      id="h-intro-title"
                      label="Heading"
                      value={d.intro.title}
                      onChange={(title) => updateDraft({ ...d, intro: { ...d.intro, title } })}
                    />
                    <FieldInput
                      id="h-intro-text"
                      label="Lead Paragraph"
                      value={d.intro.text}
                      onChange={(text) => updateDraft({ ...d, intro: { ...d.intro, text } })}
                      multiline
                    />
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">03 · Pillars Accordion</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Capability Pillars (7 Panels)</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      {pillars.map((pillar, idx) => (
                        <div key={`${pillar.id}-${idx}`} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-4">
                          <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                            Panel 0{idx + 1}
                          </span>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FieldInput
                              id={`h-pil-tab-${idx}`}
                              label="Strip Tab Label"
                              value={pillar.tabLabel}
                              onChange={(tabLabel) =>
                                updateDraft({
                                  ...d,
                                  pillars: pillars.map((item, i) => (i === idx ? { ...item, tabLabel } : item)),
                                })
                              }
                            />
                            <FieldInput
                              id={`h-pil-title-${idx}`}
                              label="Expanded Title"
                              value={pillar.title}
                              onChange={(title) =>
                                updateDraft({
                                  ...d,
                                  pillars: pillars.map((item, i) => (i === idx ? { ...item, title } : item)),
                                })
                              }
                            />
                          </div>
                          <FieldInput
                            id={`h-pil-desc-${idx}`}
                            label="Description"
                            value={pillar.description}
                            onChange={(description) =>
                              updateDraft({
                                ...d,
                                pillars: pillars.map((item, i) => (i === idx ? { ...item, description } : item)),
                              })
                            }
                            multiline
                          />
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FieldInput
                              id={`h-pil-cta-${idx}`}
                              label="CTA Label"
                              value={pillar.ctaLabel}
                              onChange={(ctaLabel) =>
                                updateDraft({
                                  ...d,
                                  pillars: pillars.map((item, i) => (i === idx ? { ...item, ctaLabel } : item)),
                                })
                              }
                            />
                            <FieldInput
                              id={`h-pil-to-${idx}`}
                              label="Link Target"
                              value={pillar.to}
                              onChange={(to) =>
                                updateDraft({
                                  ...d,
                                  pillars: pillars.map((item, i) => (i === idx ? { ...item, to } : item)),
                                })
                              }
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">04 · About Dexs</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Homepage About Dexs Banner</h2>
                    </div>
                    {(() => {
                      const founderBlock = normalizeHomeAboutBanner(d.testimonials)
                      const updateFounder = (patch: Partial<typeof founderBlock>) =>
                        updateDraft({
                          ...d,
                          testimonials: [{ ...founderBlock, ...patch }],
                        })
                      return (
                        <div className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FieldInput
                              id="h-tst-eye-0"
                              label="Eyebrow"
                              value={founderBlock.eyebrow}
                              onChange={(eyebrow) => updateFounder({ eyebrow })}
                            />
                            <FieldInput
                              id="h-tst-hd-0"
                              label="Heading"
                              value={founderBlock.heading}
                              onChange={(heading) => updateFounder({ heading })}
                            />
                          </div>
                          <FieldInput
                            id="h-tst-q-0"
                            label="Narrative"
                            value={founderBlock.quote}
                            onChange={(quote) => updateFounder({ quote })}
                            multiline
                          />
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <FieldInput
                              id="h-tst-au-0"
                              label="Primary Badge"
                              value={founderBlock.author}
                              onChange={(author) => updateFounder({ author })}
                            />
                            <FieldInput
                              id="h-tst-ro-0"
                              label="Secondary Strip"
                              value={founderBlock.role}
                              onChange={(role) => updateFounder({ role })}
                            />
                          </div>
                        </div>
                      )
                    })()}
                  </section>

                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div>
                      <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">05 · Digital Brief</span>
                      <h2 className="mt-3 font-display text-lg font-bold text-navy">Newsletter / Brief Capture</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldInput
                        id="h-br-eye"
                        label="Eyebrow"
                        value={brief.eyebrow}
                        onChange={(eyebrow) => updateDraft({ ...d, briefSection: { ...brief, eyebrow } })}
                      />
                      <FieldInput
                        id="h-br-hd"
                        label="Heading"
                        value={brief.heading}
                        onChange={(heading) => updateDraft({ ...d, briefSection: { ...brief, heading } })}
                      />
                      <FieldInput
                        id="h-br-bt"
                        label="Directions Box Title"
                        value={brief.boxTitle}
                        onChange={(boxTitle) => updateDraft({ ...d, briefSection: { ...brief, boxTitle } })}
                      />
                      <FieldInput
                        id="h-br-btn"
                        label="Button Label"
                        value={brief.buttonLabel}
                        onChange={(buttonLabel) => updateDraft({ ...d, briefSection: { ...brief, buttonLabel } })}
                      />
                    </div>
                    <FieldInput
                      id="h-br-body"
                      label="Directions Body"
                      value={brief.boxBody}
                      onChange={(boxBody) => updateDraft({ ...d, briefSection: { ...brief, boxBody } })}
                      multiline
                    />
                    <FieldInput
                      id="h-br-hl"
                      label="Highlight Strip Copy"
                      value={brief.highlightText}
                      onChange={(highlightText) => updateDraft({ ...d, briefSection: { ...brief, highlightText } })}
                      multiline
                    />
                    <FieldInput
                      id="h-br-ph"
                      label="Email Input Placeholder"
                      value={brief.emailPlaceholder}
                      onChange={(emailPlaceholder) =>
                        updateDraft({ ...d, briefSection: { ...brief, emailPlaceholder } })
                      }
                    />
                  </section>

                  <ClientLogosEditorSection
                    logos={clientLogos}
                    onChange={(nextLogos) => updateDraft({ ...d, clientLogos: nextLogos })}
                  />
                </>
              )
            })()}

            {activeSlug === 'services' && (
              <ServicesEditorSection
                data={draftData as unknown as ServicesOverviewData}
                onChange={(next) => updateDraft(next as unknown as Record<string, unknown>)}
              />
            )}

            {activeSlug === 'about' && (() => {
              const d = draftData as unknown as AboutData
              const capHeading = d.capabilitiesHeading ?? {
                eyebrow: 'OUR CAPABILITIES',
                title: 'Strategy through execution.',
              }
              const teamMembers: AboutTeamMember[] = normalizeAboutTeamMembers(d.teamMembers, ABOUT_TEAM_DEFAULT)
              return (
                <>
                  <StandardHeroCard prefix="ab" hero={d.hero} onChange={(hero) => updateDraft({ ...d, hero })} />
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Identity, Mission &amp; Showcase</span>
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

                    <div className="space-y-4 border-t border-line/60 pt-5">
                      <AdminImageField
                        id="ab-showcase-img"
                        label="Studio Showcase Image (Optional)"
                        value={d.showcaseImageUrl ?? null}
                        folder="pages"
                        defaultAspect="16:9"
                        defaultMockupStyle="none"
                        onChange={(showcaseImageUrl) => updateDraft({ ...d, showcaseImageUrl })}
                      />
                      <FieldInput
                        id="ab-showcase-alt"
                        label="Showcase Image Alt Text"
                        value={d.showcaseImageAlt ?? ''}
                        onChange={(showcaseImageAlt) => updateDraft({ ...d, showcaseImageAlt })}
                      />
                    </div>
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">03 · Philosophy</span>
                    {(() => {
                      const phil = normalizeAboutPhilosophy(d.philosophy, ABOUT_DATA.philosophy)
                      return (
                        <>
                          <FieldInput
                            id="ab-phil-t"
                            label="Section Title"
                            value={phil.title}
                            onChange={(title) => updateDraft({ ...d, philosophy: { ...phil, title } })}
                          />
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            {phil.items.map((item, i) => (
                              <div key={item.number} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-4">
                                <FieldInput
                                  id={`ab-phil-${i}`}
                                  label={`Principle ${item.number}`}
                                  value={item.title}
                                  onChange={(title) =>
                                    updateDraft({
                                      ...d,
                                      philosophy: {
                                        ...phil,
                                        items: phil.items.map((it, idx) => (idx === i ? { ...it, title } : it)),
                                      },
                                    })
                                  }
                                />
                                <FieldInput
                                  id={`ab-phil-desc-${i}`}
                                  label={`Description ${item.number}`}
                                  value={item.description ?? ''}
                                  onChange={(description) =>
                                    updateDraft({
                                      ...d,
                                      philosophy: {
                                        ...phil,
                                        items: phil.items.map((it, idx) => (idx === i ? { ...it, description } : it)),
                                      },
                                    })
                                  }
                                  multiline
                                />
                              </div>
                            ))}
                          </div>
                        </>
                      )
                    })()}
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">04 · Capabilities</span>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FieldInput
                        id="ab-cap-eye"
                        label="Capabilities Eyebrow"
                        value={capHeading.eyebrow}
                        onChange={(eyebrow) => updateDraft({ ...d, capabilitiesHeading: { ...capHeading, eyebrow } })}
                      />
                      <FieldInput
                        id="ab-cap-title"
                        label="Capabilities Title"
                        value={capHeading.title}
                        onChange={(title) => updateDraft({ ...d, capabilitiesHeading: { ...capHeading, title } })}
                      />
                    </div>
                    <LinesEditor id="ab-caps" label="Capabilities" items={d.capabilities} onChange={(capabilities) => updateDraft({ ...d, capabilities })} />
                  </section>
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">05 · Our Team</span>
                        <h2 className="mt-3 font-display text-lg font-bold text-navy">Team Member Portraits</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft({
                            ...d,
                            teamMembers: [
                              ...teamMembers,
                              {
                                name: 'NEW TEAM MEMBER',
                                role: 'Specialist Role',
                                imageUrl: '/media/studio/team-1.webp',
                              },
                            ],
                          })
                        }
                        className={ADMIN_PILL_BTN_SECONDARY}
                      >
                        + Add Member
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      {teamMembers.map((member, idx) => (
                        <div key={`ab-team-${idx}`} className="space-y-3 rounded-xl border border-line/50 bg-ice/60 p-5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex rounded-full bg-white px-2.5 py-0.5 font-display text-xs font-bold text-blue">
                              Member 0{idx + 1}
                            </span>
                            {teamMembers.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraft({
                                    ...d,
                                    teamMembers: teamMembers.filter((_, i) => i !== idx),
                                  })
                                }
                                className="text-xs font-semibold text-danger hover:underline"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <FieldInput
                            id={`ab-tm-name-${idx}`}
                            label="Name"
                            value={member.name}
                            onChange={(name) =>
                              updateDraft({
                                ...d,
                                teamMembers: teamMembers.map((m, i) => (i === idx ? { ...m, name } : m)),
                              })
                            }
                          />
                          <FieldInput
                            id={`ab-tm-role-${idx}`}
                            label="Role"
                            value={member.role}
                            onChange={(role) =>
                              updateDraft({
                                ...d,
                                teamMembers: teamMembers.map((m, i) => (i === idx ? { ...m, role } : m)),
                              })
                            }
                          />
                          <AdminImageField
                            id={`ab-tm-img-${idx}`}
                            label="Portrait Image"
                            value={member.imageUrl || null}
                            folder="pages"
                            defaultAspect="free"
                            defaultMockupStyle="none"
                            showUrlInput
                            onChange={(nextUrl) =>
                              updateDraft({
                                ...d,
                                teamMembers: teamMembers.map((m, i) =>
                                  i === idx ? { ...m, imageUrl: nextUrl ?? '' } : m,
                                ),
                              })
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                </>
              )
            })()}

            {activeSlug === 'contact' && (() => {
              const d = draftData as unknown as ContactData
              return (
                <>
                  <StandardHeroCard prefix="ct" hero={d.hero} onChange={(hero) => updateDraft({ ...d, hero })} />
                  <AdminNotice
                    type="info"
                    message="Global Contact Email, WhatsApp number, and Response Time are managed in Site Settings (/admin/settings) as the primary source on Contact & About pages."
                  />
                  <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
                    <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">02 · Sidebar &amp; Form Options</span>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <FieldInput id="ct-h" label="Heading" value={d.side.heading} onChange={(heading) => updateDraft({ ...d, side: { ...d.side, heading } })} />
                      <FieldInput id="ct-e" label="Fallback Contact Email" value={d.side.email} onChange={(email) => updateDraft({ ...d, side: { ...d.side, email } })} />
                      <FieldInput id="ct-r" label="Fallback Response Time" value={d.side.responseTime} onChange={(responseTime) => updateDraft({ ...d, side: { ...d.side, responseTime } })} />
                    </div>
                    <FieldInput id="ct-d" label="Description" value={d.side.description} onChange={(description) => updateDraft({ ...d, side: { ...d.side, description } })} multiline />
                    <div className="border-t border-line/60 pt-4">
                      <LinesEditor id="ct-svc" label="Service Dropdown Options" items={d.serviceOptions} onChange={(serviceOptions) => updateDraft({ ...d, serviceOptions })} />
                    </div>
                  </section>
                </>
              )
            })()}
          </div>
        )}

        <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-5 sm:px-8`}>
          <button type="button" onClick={handleCancelEdit} className={ADMIN_PILL_BTN_SECONDARY}>
            Batal
          </button>
          <button type="submit" disabled={saving} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 px-8`}>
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
