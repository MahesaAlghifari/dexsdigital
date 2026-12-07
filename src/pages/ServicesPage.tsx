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
import type { ProjectDetail, ServiceDeliveryStep, ServicesOverviewData } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { CtaSection } from '@/components/ui/CtaSection'
import { EditorialLabelStack } from '@/components/ui/EditorialLabelStack'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SubpageHero } from '@/components/ui/SubpageHero'

function ProcessCircleTrack({
  badgeText,
  summary,
  steps,
  accent,
  activeStepIndex,
  onSelectStep,
}: {
  badgeText: string
  summary: string
  steps: ServiceDeliveryStep[]
  accent: 'blue' | 'violet'
  activeStepIndex: number
  onSelectStep: (index: number) => void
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

      <div className="relative mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-9 right-[12.5%] left-[12.5%] hidden h-0.5 lg:block ${
            isBlue
              ? 'bg-gradient-to-r from-blue/30 via-blue to-blue/40'
              : 'bg-gradient-to-r from-[#7b61ff]/30 via-[#7b61ff] to-blue/40'
          }`}
        />

        {steps.map((step, i) => {
          const isSelected = activeStepIndex === i

          return (
            <button
              key={`${accent}-${step.number}`}
              type="button"
              onClick={() => onSelectStep(i)}
              aria-pressed={isSelected}
              className="group relative flex flex-col items-center text-center focus-visible:outline-none"
            >
              <span
                className={`relative z-10 mx-auto flex h-18 w-18 items-center justify-center rounded-none border-2 font-display text-lg font-extrabold transition-all duration-200 ${
                  isBlue
                    ? isSelected
                      ? 'scale-105 border-navy bg-blue text-white shadow-[4px_4px_0_0_#111827]'
                      : 'border-navy bg-white text-navy group-hover:border-blue group-hover:bg-blue group-hover:text-white'
                    : isSelected
                      ? 'scale-105 border-navy bg-[#6344f5] text-white shadow-[4px_4px_0_0_#111827]'
                      : 'border-navy bg-white text-[#6344f5] group-hover:border-[#6344f5] group-hover:bg-[#6344f5] group-hover:text-white'
                }`}
              >
                {step.number}
              </span>

              <h3
                className={`mt-5 font-display text-xl font-bold transition-colors ${
                  isSelected ? (isBlue ? 'text-blue' : 'text-[#6344f5]') : 'text-navy group-hover:text-blue'
                }`}
              >
                {step.title}
              </h3>
              <p className="mx-auto mt-2 max-w-[240px] text-sm leading-relaxed text-slate">{step.description}</p>

              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {step.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className={`inline-flex rounded-none px-3 py-1 text-[11px] font-semibold uppercase transition-colors ${
                      isSelected
                        ? isBlue
                          ? 'bg-blue text-white'
                          : 'bg-[#6344f5] text-white'
                        : 'border border-line bg-ice text-navy'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`mt-6 block h-6 w-0.5 md:hidden ${isBlue ? 'bg-blue/30' : 'bg-[#7b61ff]/30'}`}
                />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function ServicesPage() {
  usePageMeta('Services | Dexs Digital')
  useAutoIntroScroll('services-mvp')
  const { services: data, projects } = useLoaderData() as {
    services: ServicesOverviewData
    projects: ProjectDetail[]
  }
  const location = useLocation()
  const [activeCategory, setActiveCategory] = useState<'web' | 'marketing'>(() =>
    location.hash === '#performance-marketing' ? 'marketing' : 'web',
  )
  const [activeStepIndex, setActiveStepIndex] = useState(0)

  useEffect(() => {
    if (location.hash === '#performance-marketing') {
      setActiveCategory('marketing')
      setActiveStepIndex(0)
    } else if (location.hash === '#web-development') {
      setActiveCategory('web')
      setActiveStepIndex(0)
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
  const activeStep = steps[activeStepIndex] ?? steps[0]
  const rawPlans = data.plansByCategory?.[activeCategory]
  const activePlans = rawPlans && rawPlans.length > 0 ? rawPlans : SERVICES_PLANS_DEFAULT[activeCategory]
  const portfolioProof = data.portfolioProof?.title ? data.portfolioProof : SERVICES_PORTFOLIO_PROOF_DEFAULT

  const matchingProject = projects.find(
    (p) => p.category === (activeCategory === 'web' ? 'Web Development' : 'Performance Marketing'),
  )
  const matchedStage = matchingProject?.sections?.[activeStepIndex]
  const fallbackStageImage = matchedStage?.images?.[0] ?? null
  const customStepImageUrl = activeStep.imageUrl?.trim() || null
  const stageImageUrl = customStepImageUrl || fallbackStageImage?.url?.trim() || null
  const stageImageAlt = customStepImageUrl
    ? `${activeStep.title} showcase`
    : fallbackStageImage?.caption || `${activeStep.title} showcase`
  const stageImageHeadline = customStepImageUrl
    ? activeStep.showcaseHeadline
    : fallbackStageImage?.caption || activeStep.showcaseHeadline
  const gradientClass = activeStep.gradientClass || 'from-[#0f172a] via-[#172554] to-[#245bdb]'

  function selectCategory(next: 'web' | 'marketing') {
    setActiveCategory(next)
    setActiveStepIndex(0)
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
      />

      <section
        id="services-mvp"
        className="scroll-mt-20 bg-white pt-12 pb-16 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16"
      >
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
            text="Select any stage below to preview its deliverable showcase."
          />

          <div className="mt-14">
            <ProcessCircleTrack
              badgeText={activeCategory === 'web' ? 'Web Development Process' : 'Performance Marketing Process'}
              summary={
                activeCategory === 'web'
                  ? 'From discovery to live launch and team handover.'
                  : 'Intent research, aligned offer pages, and continuous ROAS optimization.'
              }
              steps={steps}
              accent={activeCategory === 'web' ? 'blue' : 'violet'}
              activeStepIndex={activeStepIndex}
              onSelectStep={setActiveStepIndex}
            />
          </div>

          <div className="mt-14 overflow-hidden rounded-none border-2 border-navy bg-ice shadow-[6px_6px_0_0_#245bdb] sm:shadow-[10px_10px_0_0_#245bdb]">
            {stageImageUrl ? (
              <div className="relative aspect-video w-full overflow-hidden">
                <img
                  src={resolveMediaUrl(stageImageUrl)}
                  alt={stageImageAlt}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/95 via-navy/65 to-transparent p-3.5 text-white sm:p-8">
                  <span className="inline-flex rounded-none bg-blue px-2.5 py-0.5 font-display text-[10px] font-bold tracking-[0.12em] uppercase sm:px-3 sm:py-1 sm:text-[11px]">
                    STEP {activeStep.number} · {activeStep.title}
                  </span>
                  <p className="mt-1.5 line-clamp-2 font-display text-sm leading-snug font-bold sm:mt-2 sm:text-2xl">
                    {stageImageHeadline}
                  </p>
                </div>
              </div>
            ) : (
              <div
                className={`relative flex aspect-video w-full items-center justify-center overflow-hidden bg-gradient-to-br ${gradientClass} p-4 text-center text-white transition-all duration-300 sm:p-8 lg:p-10`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-white/10 blur-[100px]"
                />
                <div className="relative z-10 max-w-2xl">
                  <span className="inline-flex rounded-none bg-blue px-3 py-1 font-display text-[10px] font-bold tracking-[0.14em] text-white uppercase sm:px-3.5 sm:text-[11px]">
                    STEP {activeStep.number} · {activeStep.title}
                  </span>
                  <p className="mt-2 font-display text-lg leading-snug font-bold tracking-tight sm:mt-4 sm:text-2xl lg:text-3xl">
                    {activeStep.showcaseHeadline}
                  </p>
                  <p className="mt-1.5 text-[11px] leading-snug text-white/80 sm:mt-2 sm:text-sm">
                    {activeStep.showcaseDetail}
                  </p>
                  <div className="mt-3 hidden flex-wrap justify-center gap-2 sm:flex">
                    {(matchedStage?.deliverables && matchedStage.deliverables.length > 0
                      ? matchedStage.deliverables
                      : activeStep.tags
                    ).map((pill) => (
                      <span
                        key={pill}
                        className="inline-flex rounded-none border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium text-white uppercase"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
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
            eyebrow="VIEW PLAN"
            title={
              activeCategory === 'web'
                ? 'Web development engagement plans.'
                : 'Performance marketing engagement plans.'
            }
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
