import { useEffect, useState } from 'react'
import { Link, useLoaderData, useLocation } from 'react-router'
import {
  SERVICES_CONNECTED_GROWTH_DEFAULT,
  SERVICES_PLANS_DEFAULT,
  SERVICES_PORTFOLIO_PROOF_DEFAULT,
  SERVICES_PROCESS_DEFAULT,
} from '@/data/services'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { usePageMeta } from '@/hooks/usePageMeta'
import type { ServiceDeliveryStep, ServicesOverviewData } from '@/types'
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
  accent,
}: {
  badgeText: string
  summary: string
  steps: ServiceDeliveryStep[]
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
                  STEP {step.number}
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

export default function ServicesPage() {
  usePageMeta('Services | Dexs Digital')
  useAutoIntroScroll('services-mvp')
  const { services: data } = useLoaderData() as {
    services: ServicesOverviewData
  }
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
    data.offerings.find((item) =>
      activeCategory === 'marketing'
        ? item.eyebrow.toLowerCase().includes('marketing')
        : !item.eyebrow.toLowerCase().includes('marketing'),
    ) ?? data.offerings[0]

  const activeSectionId = activeCategory === 'marketing' ? 'performance-marketing' : 'web-development'
  const connectedGrowth =
    data.connectedGrowthByCategory?.[activeCategory] ?? SERVICES_CONNECTED_GROWTH_DEFAULT[activeCategory]
  const rawSteps = data.processByCategory?.[activeCategory]
  const steps = rawSteps && rawSteps.length > 0 ? rawSteps : SERVICES_PROCESS_DEFAULT[activeCategory]
  const rawPlans = data.plansByCategory?.[activeCategory]
  const activePlans = rawPlans && rawPlans.length > 0 ? rawPlans : SERVICES_PLANS_DEFAULT[activeCategory]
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
          'Two focused disciplines built to clarify your message, attract qualified demand, and drive measurable growth.'
        }
        showBottomNotch={false}
      />

      <section
        id="services-mvp"
        className="scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col"
      >
        <MarqueeTicker leadText="BUILT FOR GROWTH" accentText="OUR SERVICES" />

        <div className="bg-white pt-12 pb-16 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-16">
          <div className="shell">
        <div
          className="mb-12 flex flex-wrap items-center justify-center gap-3"
          role="tablist"
          aria-label="Filter service category"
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
            Web Development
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
            Performance Marketing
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
                CORE CAPABILITIES INCLUDED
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
            eyebrow="HOW WE DELIVER"
            title="Clear milestones from strategy to launch."
            text="Structured milestones from discovery and build through measurable launch."
          />

          <div className="mt-14">
            <ProcessMilestoneTrack
              badgeText={activeCategory === 'web' ? 'Web Development Process' : 'Performance Marketing Process'}
              summary={
                activeCategory === 'web'
                  ? 'From discovery to live launch and team handover.'
                  : 'Transparent, measurable, and result-oriented creative & ad execution.'
              }
              steps={steps}
              accent={activeCategory === 'web' ? 'blue' : 'violet'}
            />
          </div>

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
              {portfolioProof.ctaLabel || 'VIEW PROJECT'} <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-ice py-14 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16">
        <div className="shell">
          <SectionTitle
            eyebrow="COLLABORATION TIERS"
            title={
              activeCategory === 'web'
                ? 'Web development engagement plans.'
                : 'Starter, Growth, and Scale plans.'
            }
            text="Packages are customizable based on your budget requirements."
          />

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {activePlans.map((plan) => (
              <div
                key={`${activeCategory}-${plan.name}`}
                className={`flex flex-col justify-between rounded-none p-8 sm:p-9 ${
                  plan.featured
                    ? 'surface-dark border-2 border-blue bg-navy text-white shadow-[6px_6px_0_0_#245bdb] sm:shadow-[10px_10px_0_0_#245bdb]'
                    : 'border-2 border-navy bg-white text-navy'
                }`}
              >
                <div>
                  <span
                    className={`inline-flex rounded-none px-3 py-1 font-display text-[11px] font-bold tracking-[0.1em] uppercase ${
                      plan.featured ? 'bg-blue text-white' : 'bg-navy text-white'
                    }`}
                  >
                    {plan.cadence}
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold">{plan.name}</h3>
                  <p className={`mt-3 text-sm leading-relaxed ${plan.featured ? 'text-white/80' : 'text-slate'}`}>
                    {plan.summary}
                  </p>

                  <ul className="mt-7 space-y-3 border-t border-current/15 pt-6">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-3 text-sm">
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-none text-[11px] font-bold ${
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

                <div className="mt-8 pt-2">
                  <Link
                    to={plan.to}
                    className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-none px-6 py-3.5 font-display text-xs font-bold tracking-[0.14em] uppercase transition-colors ${
                      plan.featured
                        ? 'bg-blue text-white hover:bg-white hover:text-navy'
                        : 'border-2 border-navy bg-white text-navy hover:bg-navy hover:text-white'
                    }`}
                  >
                    Choose Plan <ArrowIcon />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaSection title={data.ctaTitle} />
    </>
  )
}
