import { useLoaderData } from 'react-router'
import { usePageMeta } from '@/hooks/usePageMeta'
import type { HomeData, Project } from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { Button } from '@/components/ui/Button'
import { CtaSection } from '@/components/ui/CtaSection'
import { ProcessSection } from '@/components/ui/ProcessSection'
import { Reveal } from '@/components/ui/Reveal'
import { SectionTitle } from '@/components/ui/SectionTitle'
import { HomeHero } from '@/components/work/HomeHero'
import { ProjectCard } from '@/components/work/ProjectCard'

const APPROACH_HIGHLIGHTS = [
  {
    title: 'Strategy First',
    description: 'Every engagement begins with commercial goals and clear buyer positioning.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </svg>
    ),
  },
  {
    title: 'Built for Speed & UX',
    description: 'Modern, lightweight digital experiences crafted to convert across every screen.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
  {
    title: 'Within 1x24 Hours Reply',
    description: 'Direct communication, structured milestones, and transparent reporting.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
]

const SERVICE_PANEL_TAGS: Record<'blue' | 'pale', string[]> = {
  blue: ['Custom Web Apps', 'Admin Dashboard', 'SEO & Speed'],
  pale: ['Meta & TikTok Ads', 'Google Search', 'Funnel CRO'],
}

export default function HomePage() {
  usePageMeta('Dexs Digital | Web Development & Performance Marketing')
  const { home, projects } = useLoaderData() as { home: HomeData; projects: Project[] }
  const featured = projects.filter((project) => project.isFeaturedHome)
  const selected = (featured.length > 0 ? featured : projects).slice(0, 3)

  return (
    <>
      <HomeHero data={home.hero} />

      <Reveal>
        <section
          id="approach"
          className="shell scroll-mt-20 grid grid-cols-1 items-center gap-10 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:py-[130px]"
        >
          <div>
            <span className="inline-flex rounded-full bg-soft px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] text-blue uppercase">
              {home.intro.index}
            </span>
            <h2 className="mt-5 font-display text-[clamp(30px,3.8vw,46px)] font-bold text-navy">{home.intro.title}</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate sm:text-lg">{home.intro.text}</p>
            <div className="mt-8">
              <Button to="/about" variant="outline">
                Learn About Us <ArrowIcon />
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {APPROACH_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-3xl border border-line/50 bg-ice p-5 transition duration-200 hover:shadow-xs sm:p-6"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-soft text-blue">
                  {item.icon}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-navy">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      <section className="bg-ice py-20 lg:py-[130px]">
        <div className="shell">
          <SectionTitle eyebrow={home.whatWeDo.eyebrow} title={home.whatWeDo.title} />
          <div className="mt-16 grid min-h-[620px] grid-cols-1 gap-6 lg:grid-cols-2">
            {home.whatWeDo.panels.map((panel) => {
              const isBlue = panel.variant === 'blue'
              const tags = SERVICE_PANEL_TAGS[panel.variant]
              return (
                <Reveal
                  key={panel.number}
                  className={`service-panel relative flex min-h-[490px] flex-col items-start overflow-hidden rounded-3xl p-8 transition-[transform,box-shadow] duration-300 hover:-translate-y-1.5 hover:shadow-xl sm:min-h-[550px] sm:p-[54px] ${
                    isBlue ? 'surface-dark bg-blue text-white' : 'bg-soft text-navy'
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 200 200"
                    fill="none"
                    className="pointer-events-none absolute -top-6 -right-6 h-48 w-48 opacity-15"
                  >
                    {isBlue ? (
                      <>
                        <rect x="34" y="34" width="132" height="132" rx="28" stroke="currentColor" strokeWidth="2" />
                        <rect x="64" y="64" width="72" height="72" rx="16" stroke="currentColor" strokeWidth="1.5" />
                        <circle cx="166" cy="34" r="6" fill="currentColor" />
                      </>
                    ) : (
                      <>
                        <circle cx="120" cy="80" r="76" stroke="currentColor" strokeWidth="2" />
                        <circle cx="120" cy="80" r="46" stroke="currentColor" strokeDasharray="5 6" strokeWidth="1.5" />
                        <path d="M40 150C80 110 130 90 185 35" stroke="currentColor" strokeWidth="2" />
                      </>
                    )}
                  </svg>

                  <span className={`relative z-10 self-end font-display text-xs font-semibold ${isBlue ? 'opacity-88' : 'opacity-65'}`}>
                    {panel.number}
                  </span>
                  <p
                    className={`relative z-10 mt-[60px] mb-6 text-xs font-semibold tracking-[0.15em] sm:mt-[90px] ${
                      isBlue ? 'text-eyebrow-light' : 'text-blue'
                    }`}
                  >
                    {panel.eyebrow}
                  </p>
                  <h3 className="relative z-10 text-[34px] sm:text-[42px]">
                    {panel.titleLines[0]}
                    <br />
                    {panel.titleLines[1]}
                  </h3>
                  <p className={`relative z-10 mt-6 max-w-[430px] ${isBlue ? 'opacity-92' : 'opacity-80'}`}>
                    {panel.description}
                  </p>

                  <div className="relative z-10 mt-6 flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          isBlue ? 'bg-white/15 text-white' : 'bg-white/80 text-navy'
                        }`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Button
                    to={panel.to}
                    variant="outline"
                    className="!min-h-11 !border-0 !border-b !border-current !bg-transparent !px-0 !py-2.5 !gap-[15px] relative z-10 mt-auto pt-8 !text-inherit hover:!gap-[22px] hover:!shadow-none hover:!translate-y-0 link-shift"
                  >
                    {panel.linkLabel} <ArrowIcon />
                  </Button>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {selected.length > 0 && (
        <section className="shell py-20 lg:py-[130px]">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionTitle eyebrow="SELECTED WORK" title="Good work speaks through results." />
            <Button to="/work" variant="outline" className="shrink-0">
              View All Work <ArrowIcon />
            </Button>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-[50px] md:mt-14 md:grid-cols-2 md:gap-y-[70px]">
            {selected.map((project, i) => (
              <Reveal key={project.slug} delay={i * 90}>
                <ProjectCard project={project} large={false} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="surface-dark relative overflow-hidden bg-navy py-20 text-white lg:py-[130px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#245bdb]/26 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#7b61ff]/20 blur-[110px]"
        />

        <div className="shell relative z-10">
          <div>
            <p className="mb-6 text-xs font-semibold tracking-[0.15em] text-eyebrow-navy">{home.whyDexs.eyebrow}</p>
            <h2 className="text-[clamp(32px,5vw,68px)]">
              {home.whyDexs.titleLines[0]}
              <br />
              {home.whyDexs.titleLines[1]}
            </h2>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-6 lg:mt-20 lg:grid-cols-3">
            {home.whyDexs.principles.map((item, i) => (
              <Reveal
                key={item.number}
                delay={i * 80}
                className="rounded-3xl border border-white/12 bg-white/8 p-7 transition duration-300 hover:-translate-y-1 hover:bg-white/12 sm:p-8"
              >
                <span className="inline-flex h-8 w-fit items-center rounded-full bg-blue/25 px-3 font-display text-xs font-bold text-eyebrow-light">
                  {item.number}
                </span>
                <h3 className="mt-7 font-display text-[25px] font-bold">{item.title}</h3>
                {item.description && <p className="mt-3 max-w-[330px] leading-relaxed text-[#aab4c6]">{item.description}</p>}
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ProcessSection steps={home.processSteps} />
      <CtaSection />
    </>
  )
}
