import { useEffect, useState } from 'react'
import { Link, useLoaderData, useLocation } from 'react-router'
import {
  SERVICES_CONNECTED_GROWTH_DEFAULT,
  SERVICES_OVERVIEW,
  SERVICES_PLAN_DISCLAIMER_DEFAULT,
  SERVICES_PLAN_HIGHLIGHTS_DEFAULT,
  SERVICES_PLANS_DEFAULT,
  SERVICES_PORTFOLIO_PROOF_DEFAULT,
  SERVICES_PROCESS_DEFAULT,
} from '@/data/services'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { usePageMeta } from '@/hooks/usePageMeta'
import { localizeServicesData, useLanguage } from '@/i18n'
import type { ServiceDeliveryStep, ServicePlanHighlight, ServicesOverviewData } from '@/types'
import { normalizeServicesData } from '@/utils/contentNormalization'
import { MarqueeTicker } from '@/components/home/MarqueeTicker'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { CtaSection } from '@/components/ui/CtaSection'
import { EditorialLabelStack } from '@/components/ui/EditorialLabelStack'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SubpageHero } from '@/components/ui/SubpageHero'

function ProcessMilestoneTrack({
  badgeText,
  summary,
  steps,
  stepPrefix,
  accent,
}: {
  badgeText: string
  summary: string
  steps: ServiceDeliveryStep[]
  stepPrefix: string
  accent: 'blue' | 'violet'
}) {
  const isBlue = accent === 'blue'

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span
          className={`inline-flex w-fit items-center rounded-none px-3.5 py-1.5 font-display text-xs font-bold tracking-[0.1em] uppercase ${
            isBlue ? 'bg-navy text-white' : 'bg-[#6344f5] text-white'
          }`}
        >
          {badgeText}
        </span>
        <p className="text-sm text-slate">{summary}</p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <article
            key={`${accent}-${step.number}`}
            className={`flex h-full flex-col justify-between rounded-none border-2 border-navy bg-ice/70 p-6 shadow-[5px_5px_0_0_#111827] ${
              isBlue ? 'border-t-4 border-t-blue' : 'border-t-4 border-t-[#6344f5]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-3">
                <span
                  aria-hidden="true"
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-none font-display text-base font-extrabold text-white select-none ${
                    isBlue ? 'bg-blue' : 'bg-[#6344f5]'
                  }`}
                >
                  {step.number}
                </span>
                <span className="font-mono text-[11px] font-bold tracking-[0.14em] text-slate uppercase">
                  {stepPrefix} {step.number}
                </span>
              </div>

              <h3 className="mt-5 font-display text-xl font-bold text-navy">{step.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate">{step.description}</p>
            </div>

            {step.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-line pt-4">
                {step.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex rounded-none border border-line bg-white px-2.5 py-1 text-[11px] font-semibold text-navy uppercase"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}

function PlanHighlightIcon({ icon }: { icon?: string }) {
  const props = {
    className: 'h-4 w-4 text-white',
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '2',
    strokeLinecap: 'square' as const,
    strokeLinejoin: 'miter' as const,
    'aria-hidden': true as const,
  }
  if (icon === 'shield') {
    return (
      <svg {...props}>
        <path d="M12 2 4 5v6c0 5.25 3.4 10 8 11 4.6-1 8-5.75 8-11V5l-8-3Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    )
  }
  if (icon === 'speed') {
    return (
      <svg {...props}>
        <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
      </svg>
    )
  }
  if (icon === 'support') {
    return (
      <svg {...props}>
        <path d="M4 13v-1a8 8 0 0 1 16 0v1" />
        <rect x="2" y="13" width="4" height="6" />
        <rect x="18" y="13" width="4" height="6" />
        <path d="M18 19a4 4 0 0 1-4 4h-2" />
      </svg>
    )
  }
  return (
    <svg {...props}>
      <rect x="3" y="4" width="18" height="14" />
      <path d="M8 21h8" />
      <path d="M12 18v3" />
    </svg>
  )
}

function CustomCodeMark({ featured }: { featured?: boolean }) {
  return (
    <svg
      className={`h-3.5 w-3.5 shrink-0 ${featured ? 'text-eyebrow-navy' : 'text-blue'}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="m8 7-5 5 5 5" />
      <path d="m16 7 5 5-5 5" />
      <path d="m14 4-4 16" />
    </svg>
  )
}

export default function ServicesPage() {
  const { lang, t } = useLanguage()
  usePageMeta(t.meta.services.title, t.meta.services.description)
  useAutoIntroScroll('services-mvp')
  const { services: rawServices } = useLoaderData() as {
    services: ServicesOverviewData
  }
  const data = localizeServicesData(normalizeServicesData(rawServices, SERVICES_OVERVIEW), lang)
  const location = useLocation()
  const [activeCategory, setActiveCategory] = useState<'web' | 'marketing'>(() =>
    location.hash === '#performance-marketing' ? 'marketing' : 'web',
  )

  useEffect(() => {
    if (location.hash === '#performance-marketing') {
      setActiveCategory('marketing')
    } else if (location.hash === '#web-development') {
      setActiveCategory('web')
    }
    if (!location.hash) return
    const hashTarget = location.hash.slice(1)
    const rafId = window.requestAnimationFrame(() => {
      const mvp = document.getElementById('services-mvp')
      const fallback = document.getElementById(hashTarget)
      const anchor =
        hashTarget === 'performance-marketing' || hashTarget === 'web-development' ? (mvp ?? fallback) : fallback
      if (!anchor) return
      const top = Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - 80)
      window.scrollTo({ top, behavior: 'smooth' })
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [location.hash])

  const activeOffering =
    data.offerings.find((item) => {
      const lower = item.eyebrow.toLowerCase()
      const isMkt = lower.includes('marketing') || lower.includes('iklan')
      return activeCategory === 'marketing' ? isMkt : !isMkt
    }) ?? data.offerings[0]

  const activeSectionId = activeCategory === 'marketing' ? 'performance-marketing' : 'web-development'
  const connectedGrowth =
    data.connectedGrowthByCategory?.[activeCategory] ?? SERVICES_CONNECTED_GROWTH_DEFAULT[activeCategory]
  const rawSteps = data.processByCategory?.[activeCategory]
  const steps = Array.isArray(rawSteps) ? rawSteps : SERVICES_PROCESS_DEFAULT[activeCategory]
  const rawPlans = data.plansByCategory?.[activeCategory]
  const activePlans = Array.isArray(rawPlans) ? rawPlans : SERVICES_PLANS_DEFAULT[activeCategory]
  const activePlanHighlights: ServicePlanHighlight[] =
    data.planHighlightsByCategory?.[activeCategory] ?? SERVICES_PLAN_HIGHLIGHTS_DEFAULT[activeCategory]
  const activePlanDisclaimer =
    data.planDisclaimerByCategory?.[activeCategory] ?? SERVICES_PLAN_DISCLAIMER_DEFAULT[activeCategory]
  const portfolioProof = data.portfolioProof?.title ? data.portfolioProof : SERVICES_PORTFOLIO_PROOF_DEFAULT

  function selectCategory(next: 'web' | 'marketing') {
    setActiveCategory(next)
    const mvp = document.getElementById('services-mvp')
    if (mvp && mvp.getBoundingClientRect().top > 96) {
      const top = Math.max(0, mvp.getBoundingClientRect().top + window.scrollY - 80)
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <>
      <SubpageHero
        pattern="services"
        eyebrow={data.hero?.eyebrow || 'OUR SERVICES'}
        title={data.hero?.title || 'Web Development & Performance Marketing'}
        text={
          data.hero?.text ||
          'Two focused disciplines built to clarify your message, attract qualified demand, and drive measurable growth'
        }
        showBottomNotch={false}
      />

      <section
        id="services-mvp"
        className="scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col"
      >
        <MarqueeTicker leadText={t.services.marqueeLead} accentText={t.services.marqueeAccent} />

        <div className="bg-white pt-12 pb-16 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-16">
          <div className="shell">
        <div
          className="mb-12 flex flex-wrap items-center justify-center gap-3"
          role="tablist"
          aria-label={t.services.filterTabAria}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'web'}
            onClick={() => selectCategory('web')}
            className={`inline-flex min-h-11 items-center rounded-none border-2 border-navy px-6 py-2.5 font-display text-xs font-bold tracking-[0.14em] uppercase transition-colors ${
              activeCategory === 'web'
                ? 'bg-navy text-white'
                : 'bg-white text-navy hover:border-blue hover:bg-blue hover:text-white'
            }`}
          >
            {t.services.tabWeb}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'marketing'}
            onClick={() => selectCategory('marketing')}
            className={`inline-flex min-h-11 items-center rounded-none border-2 border-navy px-6 py-2.5 font-display text-xs font-bold tracking-[0.14em] uppercase transition-colors ${
              activeCategory === 'marketing'
                ? 'bg-navy text-white'
                : 'bg-white text-navy hover:border-blue hover:bg-blue hover:text-white'
            }`}
          >
            {t.services.tabMarketing}
          </button>
        </div>

        {activeOffering && (
          <div
            id={activeSectionId}
            className="grid scroll-mt-24 grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12"
          >
            <div className="space-y-6 lg:col-span-6">
              <EditorialLabelStack
                kicker={activeOffering.number}
                headline={activeOffering.eyebrow}
                subBadge={activeOffering.title}
              />
              <p className="max-w-[540px] text-base leading-relaxed text-slate sm:text-lg">
                {activeOffering.description}
              </p>
            </div>

            <div className="rounded-none border-l-4 border-blue bg-ice p-6 sm:p-8 lg:col-span-6">
              <p className="mb-4 font-display text-xs font-bold tracking-[0.14em] text-navy uppercase">
                {t.services.coreCapabilities}
              </p>
              <div className="space-y-3">
                {activeOffering.features.map((feat) => (
                  <div
                    key={feat}
                    className="flex items-start gap-3 border-b border-line/80 pb-3 last:border-b-0 last:pb-0"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-none bg-blue font-display text-[11px] font-bold text-white"
                    >
                      ✓
                    </span>
                    <span className="font-display text-sm font-semibold text-navy sm:text-base">{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-ice py-14 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16">
        <div className="shell">
          <SectionTitle
            eyebrow={connectedGrowth.eyebrow}
            title={connectedGrowth.title}
            text={connectedGrowth.text}
          />
          <div className="mt-12 grid grid-cols-1 items-stretch lg:mt-16 lg:grid-cols-[1fr_40px_1fr_40px_1fr]">
            {connectedGrowth.nodes.map((node, index) => (
              <div key={node.title} className="contents">
                {index > 0 && (
                  <ArrowIcon className="mx-auto my-4 w-5 rotate-90 text-blue lg:my-auto lg:rotate-0" />
                )}
                <div className="rounded-none border-2 border-navy bg-white px-7 py-8 font-display text-[17px] font-bold tracking-[0.06em] uppercase shadow-[6px_6px_0_0_#111827]">
                  {node.title}
                  <small className="mt-2.5 block font-sans text-[13px] font-normal tracking-normal text-slate normal-case">
                    {node.subtitle}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-14 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16">
        <div className="shell">
          <SectionTitle
            eyebrow={t.services.howWeDeliverEyebrow}
            title={t.services.howWeDeliverTitle}
            text={t.services.howWeDeliverText}
          />

          {steps.length > 0 && (
          <div className="mt-14">
            <ProcessMilestoneTrack
              badgeText={activeCategory === 'web' ? t.services.processBadgeWeb : t.services.processBadgeMarketing}
              summary={
                activeCategory === 'web'
                  ? t.services.processSummaryWeb
                  : t.services.processSummaryMarketing
              }
              stepPrefix={t.services.stepPrefix}
              steps={steps}
              accent={activeCategory === 'web' ? 'blue' : 'violet'}
            />
          </div>
          )}

          <div className="surface-dark mt-12 flex flex-col items-start justify-between gap-6 rounded-none bg-navy p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <span className="inline-block rounded-none bg-blue px-3 py-1 font-display text-xs font-bold tracking-[0.15em] text-white uppercase">
                {portfolioProof.eyebrow}
              </span>
              <h3 className="mt-3 font-display text-2xl font-bold text-white sm:text-[28px]">
                {portfolioProof.title}
              </h3>
            </div>
            <Link
              to="/work"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-none bg-blue px-7 py-3.5 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-white hover:text-navy"
            >
              {portfolioProof.ctaLabel || t.services.viewProjectDefault} <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>

      {(activePlans.length > 0 || activePlanHighlights.length > 0 || Boolean(activePlanDisclaimer)) && (
      <section className="border-t border-line bg-ice py-14 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16">
        <div className="shell">
          <SectionTitle
            eyebrow={t.services.tiersEyebrow}
            title={
              activeCategory === 'web'
                ? t.services.tiersTitleWeb
                : t.services.tiersTitleMarketing
            }
            text={
              activeCategory === 'web'
                ? t.services.tiersTextWeb
                : t.services.tiersTextMarketing
            }
          />

          {activePlanHighlights.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {activePlanHighlights.map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-none border-2 border-navy bg-white p-4 shadow-[4px_4px_0_0_#111827]"
                >
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-none bg-blue">
                    <PlanHighlightIcon icon={item.icon} />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-extrabold text-navy uppercase">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate">{item.subtitle}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activePlans.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            {activePlans.map((plan, idx) => {
              const categoryShowPrice = data.planShowPriceByCategory?.[activeCategory] !== false
              const showPlanPrice = Boolean(plan.price?.trim()) && categoryShowPrice && plan.showPrice !== false

              return (
                <div
                  key={`${activeCategory}-${plan.name}-${idx}`}
                  className={`group relative flex flex-col justify-between rounded-none p-7 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1.5 sm:p-8 ${
                    plan.featured
                      ? 'surface-dark border-2 border-blue bg-navy text-white shadow-[6px_6px_0_0_#245bdb] hover:border-white hover:shadow-[10px_10px_0_0_#245bdb] sm:shadow-[10px_10px_0_0_#245bdb] sm:hover:shadow-[14px_14px_0_0_#245bdb]'
                      : 'border-2 border-navy bg-white text-navy hover:border-blue hover:shadow-[8px_8px_0_0_#245bdb]'
                  }`}
                >
                  <div>
                    {plan.highlightBadge && (
                      <div className="mb-4">
                        <span className="inline-flex rounded-none bg-blue px-3 py-1 font-display text-[11px] font-extrabold tracking-[0.14em] text-white uppercase">
                          {plan.highlightBadge}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex rounded-none px-3 py-1 font-display text-[11px] font-bold tracking-[0.1em] uppercase ${
                          plan.featured
                            ? plan.highlightBadge
                              ? 'border border-white/25 bg-white/10 text-eyebrow-light'
                              : 'bg-blue text-white'
                            : 'bg-navy text-white'
                        }`}
                      >
                        {plan.cadence}
                      </span>

                      {plan.techBadge && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-none border px-2.5 py-1 text-[11px] font-semibold ${
                            plan.featured
                              ? 'border-white/20 bg-white/10 text-white/95'
                              : 'border-line bg-ice text-navy'
                          }`}
                        >
                          <CustomCodeMark featured={plan.featured} />
                          <span>{plan.techBadge}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="mt-5 font-display text-2xl font-extrabold tracking-[-0.02em] uppercase">
                      {plan.name}
                    </h3>
                    <p className={`mt-2 text-sm leading-relaxed ${plan.featured ? 'text-white/80' : 'text-slate'}`}>
                      {plan.summary}
                    </p>

                    {showPlanPrice && (
                      <div className="mt-5 border-y border-current/15 py-4">
                        <p
                          className={`font-display text-3xl font-extrabold tracking-[-0.03em] tabular-nums sm:text-[34px] ${
                            plan.featured ? 'text-white' : 'text-blue'
                          }`}
                        >
                          {plan.price}
                        </p>
                      </div>
                    )}

                    <div className={showPlanPrice ? 'mt-5' : 'mt-7 border-t border-current/15 pt-6'}>
                      {plan.featuresHeading && (
                        <p
                          className={`mb-3 font-display text-[11px] font-extrabold tracking-[0.16em] uppercase ${
                            plan.featured ? 'text-eyebrow-navy' : 'text-blue'
                          }`}
                        >
                          {plan.featuresHeading}
                        </p>
                      )}

                      <ul className="space-y-2.5">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5 text-sm leading-snug">
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-none text-[10px] font-bold ${
                                plan.featured ? 'bg-blue text-white' : 'bg-navy text-white'
                              }`}
                            >
                              ✓
                            </span>
                            <span className={plan.featured ? 'text-white/90' : 'text-navy'}>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 pt-2">
                    <Link
                      to={plan.to}
                      className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-none px-6 py-3.5 font-display text-xs font-bold tracking-[0.14em] uppercase transition-all duration-200 hover:-translate-y-0.5 ${
                        plan.featured
                          ? 'bg-blue text-white hover:bg-white hover:text-navy'
                          : 'border-2 border-navy bg-white text-navy group-hover:border-blue hover:border-blue hover:bg-blue hover:text-white'
                      }`}
                    >
                      {t.services.choosePlan} <ArrowIcon />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
          )}

          {activePlanDisclaimer && (
            <div className="mt-8 rounded-none border-2 border-navy bg-white px-5 py-4 text-center shadow-[4px_4px_0_0_#111827]">
              <p className="text-xs font-semibold tracking-[0.02em] text-navy sm:text-sm">{activePlanDisclaimer}</p>
            </div>
          )}
        </div>
      </section>
      )}

      <CtaSection title={data.ctaTitle} />
    </>
  )
}
