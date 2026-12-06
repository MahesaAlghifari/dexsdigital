import { useEffect, useState } from 'react'
import { useLoaderData, useLocation } from 'react-router'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { usePageMeta } from '@/hooks/usePageMeta'
import type { ProjectDetail, ServicesOverviewData } from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { Button } from '@/components/ui/Button'
import { CtaSection } from '@/components/ui/CtaSection'
import { FeatureList } from '@/components/ui/FeatureList'
import { Reveal } from '@/components/ui/Reveal'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { SubpageHero } from '@/components/ui/SubpageHero'

interface DeliveryStepItem {
  number: string
  title: string
  description: string
  tags: string[]
  showcaseHeadline: string
  showcaseDetail: string
  gradientClass: string
}

interface ServicePlanItem {
  name: string
  cadence: string
  summary: string
  features: string[]
  to: string
  featured?: boolean
}

const PROCESS_BY_CATEGORY: Record<'web' | 'marketing', DeliveryStepItem[]> = {
  web: [
    {
      number: '01',
      title: 'Discovery & Structure',
      description: 'Align business goals, buyer needs, and page hierarchy before visual work starts.',
      tags: ['Sitemap', 'Goal Alignment'],
      showcaseHeadline: 'User journeys & conversion architecture mapped upfront.',
      showcaseDetail: 'Clear page hierarchy and buyer priorities structured before pixels are drawn.',
      gradientClass: 'from-[#0f172a] via-[#172554] to-[#245bdb]',
    },
    {
      number: '02',
      title: 'UI & UX Design',
      description: 'Craft clean responsive layouts so visitors trust your offer on every device.',
      tags: ['Wireframes', 'Visual System'],
      showcaseHeadline: 'Modern interfaces built for readability and credibility.',
      showcaseDetail: 'Interactive screen systems tested across desktop and mobile viewports.',
      gradientClass: 'from-[#111827] via-[#1e3a8a] to-[#3b82f6]',
    },
    {
      number: '03',
      title: 'Build & Launch',
      description: 'Fast engineering paired with intuitive admin dashboard updates and verified live QA.',
      tags: ['Responsive Build', 'Live QA'],
      showcaseHeadline: 'Production-grade code paired with self-serve admin tools.',
      showcaseDetail: 'Speed optimization, HTTPS verification, and cross-device QA prior to launch.',
      gradientClass: 'from-[#0b132b] via-[#1d4ed8] to-[#2563eb]',
    },
    {
      number: '04',
      title: 'Handover & Growth',
      description: 'Visual user manual and analytics setup so your team scales content freely.',
      tags: ['User Manual', 'Analytics Setup'],
      showcaseHeadline: 'Complete visual documentation for full team autonomy.',
      showcaseDetail: 'Walkthrough guides and live analytics configured for ongoing iterations.',
      gradientClass: 'from-[#172554] via-[#1e40af] to-[#0284c7]',
    },
  ],
  marketing: [
    {
      number: '01',
      title: 'Funnel & Audit',
      description: 'Map customer intent, buying triggers, and conversion tracking accurately.',
      tags: ['Audience Map', 'Tracking Audit'],
      showcaseHeadline: 'Audience segments and clean event tracking diagnosed first.',
      showcaseDetail: 'Pinpointing conversion leaks and commercial search intent prior to media spend.',
      gradientClass: 'from-[#1e1b4b] via-[#312e81] to-[#6344f5]',
    },
    {
      number: '02',
      title: 'Campaign Strategy',
      description: 'Structure ad budgets around qualified leads rather than vanity clicks.',
      tags: ['Channel Plan', 'Keyword & Hooks'],
      showcaseHeadline: 'Disciplined media plans centered on unit economics.',
      showcaseDetail: 'Keyword intent clusters, Meta audience hooks, and offer-to-funnel allocation.',
      gradientClass: 'from-[#0f172a] via-[#3b0764] to-[#7b61ff]',
    },
    {
      number: '03',
      title: 'Creatives & Launch',
      description: 'Pair ad visuals directly with dedicated landing pages for seamless conversion.',
      tags: ['Ad Creatives', 'Landing Sync'],
      showcaseHeadline: 'Aligned social creatives matched directly with offer pages.',
      showcaseDetail: 'Consistent promise from ad impression to checkout or lead submission.',
      gradientClass: 'from-[#172554] via-[#4c1d95] to-[#6366f1]',
    },
    {
      number: '04',
      title: 'Optimize & Scale',
      description: 'Review weekly conversion signals, cut waste, and scale winning funnels.',
      tags: ['ROAS Tuning', 'Monthly Insights'],
      showcaseHeadline: 'Clear weekly visual insights and disciplined budget scaling.',
      showcaseDetail: 'Doubling down on top-converting angles while protecting blended CPA.',
      gradientClass: 'from-[#111827] via-[#4338ca] to-[#245bdb]',
    },
  ],
}

const CONNECTED_GROWTH_BY_CATEGORY: Record<
  'web' | 'marketing',
  { eyebrow: string; title: string; text: string; nodes: Array<{ title: string; subtitle: string }> }
> = {
  web: {
    eyebrow: 'CONNECTED ARCHITECTURE',
    title: 'Every page engineered to convert.',
    text: 'Research, visual clarity, and fast front-end engineering reinforce each other so visitors understand your offer and take action.',
    nodes: [
      { title: 'STRATEGY', subtitle: 'Clear buyer journeys' },
      { title: 'DESIGN & BUILD', subtitle: 'Fast, responsive interfaces' },
      { title: 'OWNERSHIP', subtitle: 'Easy admin dashboard control' },
    ],
  },
  marketing: {
    eyebrow: 'CONNECTED FUNNEL',
    title: 'Every campaign tuned around qualified demand.',
    text: 'Targeting, creative testing, and conversion landing pages work together to lower acquisition cost and scale returns.',
    nodes: [
      { title: 'DEMAND', subtitle: 'High-intent targeting' },
      { title: 'LANDING ALIGNMENT', subtitle: 'Consistent message & CRO' },
      { title: 'SCALE', subtitle: 'Measured ROAS improvement' },
    ],
  },
}

const PLANS_BY_CATEGORY: Record<'web' | 'marketing', ServicePlanItem[]> = {
  web: [
    {
      name: 'Starter Landing Site',
      cadence: 'Focused One-Page',
      summary: 'High-converting campaign or company landing page built fast for immediate credibility.',
      features: [
        'Custom responsive layout',
        'Mobile-first speed optimization',
        'Lead & WhatsApp integration',
        'Basic SEO metadata setup',
      ],
      to: '/contact?service=Web+Development',
    },
    {
      name: 'Business Growth Website',
      cadence: 'Most Popular · Full Site',
      summary: 'Multi-page brand website designed to explain your value clearly and capture inbound leads.',
      features: [
        'Custom UI & UX design system',
        'Responsive multi-page development',
        'Admin Dashboard integration',
        'Visual user manual & handover',
      ],
      to: '/contact?service=Web+Development',
      featured: true,
    },
    {
      name: 'Custom Web Platform',
      cadence: 'Scale & Web App',
      summary: 'Tailored interactive web applications with structured databases and custom workflows.',
      features: [
        'Full-stack architecture & API',
        'Role-based Admin Dashboard tools',
        'Analytics & event instrumentation',
        'Post-launch technical support',
      ],
      to: '/contact?service=Web+Development',
    },
  ],
  marketing: [
    {
      name: 'Channel Launch',
      cadence: 'Focused Foundation',
      summary: 'Clean setup of your first paid acquisition channel with verified tracking and offer alignment.',
      features: [
        'Pixel, GA4 & conversion audit',
        'Meta or Google Search setup',
        'Core audience & keyword structure',
        'Initial campaign performance report',
      ],
      to: '/contact?service=Performance+Marketing',
    },
    {
      name: 'Performance Growth',
      cadence: 'Most Popular · Retainer',
      summary: 'Ongoing multi-channel paid acquisition and creative testing tailored around ROAS and CPA.',
      features: [
        'Meta Ads & Google Search management',
        'Dedicated offer page alignment',
        'Weekly creative & bid testing',
        'Visual monthly playbook & reporting',
      ],
      to: '/contact?service=Performance+Marketing',
      featured: true,
    },
    {
      name: 'Full-Funnel Scale',
      cadence: 'Growth Partnership',
      summary: 'Combined paid media scaling, landing page CRO sprints, and cross-channel attribution.',
      features: [
        'Cross-channel demand expansion',
        'Dedicated CRO landing sprints',
        'Server-side conversion tracking',
        'Weekly executive growth reviews',
      ],
      to: '/contact?service=Both+Services',
    },
  ],
}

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
  steps: DeliveryStepItem[]
  accent: 'blue' | 'violet'
  activeStepIndex: number
  onSelectStep: (index: number) => void
}) {
  const isBlue = accent === 'blue'

  return (
    <div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <span
          className={`inline-flex w-fit items-center rounded-full px-3.5 py-1.5 font-display text-xs font-bold tracking-[0.06em] uppercase ${
            isBlue ? 'bg-soft text-blue' : 'bg-[#ece8ff] text-[#6344f5]'
          }`}
        >
          {badgeText}
        </span>
        <p className="text-sm text-slate">{summary}</p>
      </div>

      <div className="relative mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-10 right-[12.5%] left-[12.5%] hidden h-0.5 lg:block ${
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
                className={`relative z-10 mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-white font-display text-lg font-extrabold shadow-md transition-all duration-200 ${
                  isBlue
                    ? isSelected
                      ? 'scale-105 bg-blue text-white ring-4 ring-blue/25'
                      : 'bg-soft text-blue ring-1 ring-blue/20 group-hover:scale-105 group-hover:ring-2'
                    : isSelected
                      ? 'scale-105 bg-[#6344f5] text-white ring-4 ring-[#7b61ff]/30'
                      : 'bg-[#ece8ff] text-[#6344f5] ring-1 ring-[#7b61ff]/25 group-hover:scale-105 group-hover:ring-2'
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
                    className={`inline-flex rounded-full px-3 py-1 text-[11px] font-medium transition-colors ${
                      isSelected
                        ? isBlue
                          ? 'bg-soft text-blue'
                          : 'bg-[#ece8ff] text-[#6344f5]'
                        : 'bg-ice text-navy'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`mt-6 block h-6 w-0.5 rounded-full md:hidden ${isBlue ? 'bg-blue/25' : 'bg-[#7b61ff]/25'}`}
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
    const targetId = location.hash.slice(1)
    const rafId = window.requestAnimationFrame(() => {
      const target = document.getElementById(targetId)
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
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
  const connectedGrowth = CONNECTED_GROWTH_BY_CATEGORY[activeCategory]
  const steps = PROCESS_BY_CATEGORY[activeCategory]
  const activeStep = steps[activeStepIndex] ?? steps[0]
  const activePlans = PLANS_BY_CATEGORY[activeCategory]

  const matchingProject = projects.find(
    (p) => p.category === (activeCategory === 'web' ? 'Web Development' : 'Performance Marketing'),
  )
  const matchedStage = matchingProject?.sections?.[activeStepIndex]
  const stageImage = matchedStage?.images?.[0] ?? null

  function selectCategory(next: 'web' | 'marketing') {
    setActiveCategory(next)
    setActiveStepIndex(0)
    if (window.scrollY < 150) {
      document.getElementById('services-mvp')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <>
      <SubpageHero
        pattern="services"
        eyebrow="OUR SERVICES"
        title="Web Development & Performance Marketing"
        text="Two focused disciplines built to clarify your message, attract qualified demand, and drive measurable growth."
      />

      <section id="services-mvp" className="shell scroll-mt-24 pt-8 pb-14 lg:pt-12 lg:pb-20">
        <div
          className="mb-10 flex flex-wrap items-center justify-center gap-3"
          role="tablist"
          aria-label="Filter service category"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'web'}
            onClick={() => selectCategory('web')}
            className={`inline-flex min-h-11 items-center rounded-full border px-5 py-2.5 text-xs font-semibold transition-colors ${
              activeCategory === 'web'
                ? 'border-navy bg-navy text-white'
                : 'border-line bg-white text-navy hover:border-navy hover:bg-navy hover:text-white'
            }`}
          >
            Web Development
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'marketing'}
            onClick={() => selectCategory('marketing')}
            className={`inline-flex min-h-11 items-center rounded-full border px-5 py-2.5 text-xs font-semibold transition-colors ${
              activeCategory === 'marketing'
                ? 'border-navy bg-navy text-white'
                : 'border-line bg-white text-navy hover:border-navy hover:bg-navy hover:text-white'
            }`}
          >
            Performance Marketing
          </button>
        </div>

        {activeOffering && (
          <div
            id={activeSectionId}
            className="grid scroll-mt-24 grid-cols-1 gap-8 py-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:py-8"
          >
            <div>
              <div className="flex items-center gap-3">
                <span className="inline-flex h-7 items-center rounded-full bg-soft px-3 font-display text-xs font-bold text-blue">
                  {activeOffering.number}
                </span>
                <span className="text-xs font-semibold tracking-[0.15em] text-blue">{activeOffering.eyebrow}</span>
              </div>
              <h2 className="mt-4 font-display text-[clamp(30px,3.8vw,44px)] font-bold text-navy">
                {activeOffering.title}
              </h2>
              <p className="mt-4 max-w-[540px] text-base leading-relaxed text-slate">{activeOffering.description}</p>
            </div>
            <FeatureList items={activeOffering.features} />
          </div>
        )}
      </section>

      <section className="bg-ice py-16 lg:py-24">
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
                <div className="rounded-3xl bg-white px-7 py-9 font-display text-[17px] font-bold tracking-[0.06em] shadow-xs">
                  {node.title}
                  <small className="mt-2.5 block font-sans text-[13px] font-normal tracking-normal text-slate">
                    {node.subtitle}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-24">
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

          <div className="mt-14 overflow-hidden rounded-3xl border border-line/60 bg-ice">
            {stageImage?.url ? (
              <div className="relative aspect-video w-full overflow-hidden">
                <img
                  src={stageImage.url}
                  alt={stageImage.caption || `${activeStep.title} showcase`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/85 via-navy/40 to-transparent p-5 text-white sm:p-8">
                  <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-[0.12em] uppercase">
                    STEP {activeStep.number} · {activeStep.title}
                  </span>
                  <p className="mt-2 font-display text-lg font-bold sm:text-2xl">
                    {stageImage.caption || activeStep.showcaseHeadline}
                  </p>
                </div>
              </div>
            ) : (
              <div
                className={`relative flex aspect-video w-full items-center justify-center overflow-hidden bg-gradient-to-br ${activeStep.gradientClass} p-4 text-center text-white transition-all duration-300 sm:p-8 lg:p-10`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 h-72 w-72 rounded-full bg-white/10 blur-[100px]"
                />
                <div className="relative z-10 max-w-2xl">
                  <span className="inline-flex rounded-full bg-white/14 px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-eyebrow-light uppercase sm:px-3.5 sm:text-[11px]">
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
                        className="inline-flex rounded-full bg-white/12 px-3 py-1 text-xs font-medium text-white"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-3xl bg-ice p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="text-xs font-semibold tracking-[0.15em] text-blue uppercase">PORTFOLIO PROOF</p>
              <h3 className="mt-2 font-display text-2xl font-bold text-navy sm:text-[28px]">
                Want to see these processes applied to real engagements?
              </h3>
            </div>
            <Button to="/work" className="shrink-0">
              View Project <ArrowIcon />
            </Button>
          </div>
        </div>
      </section>

      <section className="bg-ice/60 py-16 lg:py-24">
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
              <Reveal
                key={`${activeCategory}-${plan.name}`}
                className={`flex flex-col justify-between rounded-3xl p-8 sm:p-9 ${
                  plan.featured
                    ? 'surface-dark bg-navy text-white shadow-xl'
                    : 'border border-line/70 bg-white text-navy shadow-xs'
                }`}
              >
                <div>
                  <span
                    className={`inline-flex rounded-full px-3.5 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase ${
                      plan.featured ? 'bg-white/14 text-eyebrow-light' : 'bg-soft text-blue'
                    }`}
                  >
                    {plan.cadence}
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold">{plan.name}</h3>
                  <p className={`mt-3 text-sm leading-relaxed ${plan.featured ? 'text-white/80' : 'text-slate'}`}>
                    {plan.summary}
                  </p>

                  <ul className="mt-7 space-y-3 border-t border-current/12 pt-6">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-3 text-sm">
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            plan.featured ? 'bg-white/15 text-white' : 'bg-soft text-blue'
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
                  <Button to={plan.to} variant={plan.featured ? 'primary' : 'outline'} className="w-full">
                    Choose Plan <ArrowIcon />
                  </Button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaSection title={data.ctaTitle} />
    </>
  )
}
