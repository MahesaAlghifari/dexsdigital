import { useEffect } from 'react'
import { Link, useLoaderData } from 'react-router'
import { usePageMeta } from '@/hooks/usePageMeta'
import { localizeHomeData, useLanguage } from '@/i18n'
import type { HomeData, Project } from '@/types'
import { HomeBriefSection } from '@/components/home/HomeBriefSection'
import { HomeLogosGrid } from '@/components/home/HomeLogosGrid'
import { HomePillarsAccordion } from '@/components/home/HomePillarsAccordion'
import { HomeShowreelHero } from '@/components/home/HomeShowreelHero'
import { HomeStatementBanner } from '@/components/home/HomeStatementBanner'
import { HomeTestimonialBanner } from '@/components/home/HomeTestimonialBanner'
import { HomeWorkShowcaseGrid } from '@/components/home/HomeWorkShowcaseGrid'
import { MarqueeTicker } from '@/components/home/MarqueeTicker'

export default function HomePage() {
  const { lang, t } = useLanguage()
  usePageMeta(t.meta.home.title, t.meta.home.description)
  const { home: rawHome, projects } = useLoaderData() as { home: HomeData; projects: Project[] }
  const home = localizeHomeData(rawHome, lang)
  const featured = projects.filter((project) => project.isFeaturedHome)
  const selected = (featured.length > 0 ? featured : projects).slice(0, 4)

  useEffect(() => {
    const root = document.documentElement
    root.classList.add('home-snap-active')
    return () => {
      root.classList.remove('home-snap-active')
    }
  }, [])

  return (
    <>
      <HomeShowreelHero />
      <HomeStatementBanner hero={home.hero} intro={home.intro} primaryCta={home.hero.primaryCta} />

      <section
        aria-label="Our Capabilities"
        className="scroll-mt-16 sm:scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:snap-start"
      >
        <MarqueeTicker leadText={t.home.marqueeCapLead} accentText={t.home.marqueeCapAccent} />
        <HomePillarsAccordion pillars={home.pillars} />
      </section>

      <section
        aria-label="Trusted by Our Clients"
        className="scroll-mt-16 sm:scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:snap-start"
      >
        <MarqueeTicker leadText={t.home.marqueeClientsLead} accentText={t.home.marqueeClientsAccent} />
        <HomeLogosGrid logos={home.clientLogos} />
      </section>

      {selected.length > 0 && (
        <section
          aria-label="Featured Work"
          className="scroll-mt-16 border-t border-line/60 bg-white sm:scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:snap-start"
        >
          <HomeWorkShowcaseGrid projects={selected} selectedWork={home.selectedWork} />
        </section>
      )}

      <HomeTestimonialBanner testimonials={home.testimonials} />
      <HomeBriefSection copy={home.briefSection} />

      <section aria-label="Start a conversation" className="surface-dark border-t-4 border-blue bg-navy py-6 text-white sm:py-7">
        <div className="shell flex flex-col items-start justify-between gap-3.5 sm:flex-row sm:items-center sm:gap-4">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
            <span className="inline-block rounded-none bg-blue px-3 py-1.5 font-display text-[11px] font-extrabold tracking-[0.14em] uppercase sm:px-3.5 sm:text-xs">
              {home.bottomCta?.badge?.trim() || t.home.bottomBadge}
            </span>
            <p className="font-display text-sm font-extrabold tracking-[-0.01em] text-white uppercase sm:text-lg">
              {home.bottomCta?.prompt?.trim() || t.home.bottomPrompt}
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-none border border-white/25 px-5 py-2.5 font-display text-xs font-bold tracking-[0.14em] text-eyebrow-navy uppercase transition-colors hover:border-blue hover:bg-blue hover:text-white sm:w-auto"
          >
            {home.bottomCta?.buttonLabel?.trim() || t.home.bottomCta}
          </Link>
        </div>
      </section>
    </>
  )
}
