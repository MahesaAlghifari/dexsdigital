import { useEffect } from 'react'
import { Link, useLoaderData } from 'react-router'
import { usePageMeta } from '@/hooks/usePageMeta'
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
  usePageMeta('Dexs Digital | Web Development & Performance Marketing')
  const { home, projects } = useLoaderData() as { home: HomeData; projects: Project[] }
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
      <HomeShowreelHero data={home.hero} />
      <HomeStatementBanner intro={home.intro} primaryCta={home.hero.primaryCta} />

      <section
        aria-label="Our Capabilities"
        className="scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:snap-start"
      >
        <MarqueeTicker leadText="SAY HELLO TO" accentText="OUR CAPABILITIES" />
        <HomePillarsAccordion pillars={home.pillars} />
      </section>

      <section
        aria-label="Powered by the Best Stack"
        className="scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:snap-start"
      >
        <MarqueeTicker leadText="POWERED BY" accentText="THE BEST STACK" />
        <HomeLogosGrid />
      </section>

      {selected.length > 0 && (
        <section
          aria-label="Featured Work"
          className="scroll-mt-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:snap-start"
        >
          <MarqueeTicker leadText="OUR" accentText="WORK" accentStyle="pill" />
          <HomeWorkShowcaseGrid projects={selected} />
        </section>
      )}

      <HomeTestimonialBanner testimonials={home.testimonials} />
      <HomeBriefSection copy={home.briefSection} />

      <section aria-label="Start a conversation" className="surface-dark border-t-4 border-blue bg-navy py-7 text-white">
        <div className="shell flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-block rounded-none bg-blue px-3.5 py-1.5 font-display text-xs font-extrabold tracking-[0.14em] uppercase">
              COME SAY HELLO
            </span>
            <p className="font-display text-base font-extrabold tracking-[-0.01em] text-white uppercase sm:text-lg">
              Ready to build something measurable?
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex min-h-11 items-center rounded-none border border-white/25 px-5 py-2.5 font-display text-xs font-bold tracking-[0.14em] text-eyebrow-navy uppercase transition-colors hover:border-blue hover:bg-blue hover:text-white"
          >
            START A CONVERSATION →
          </Link>
        </div>
      </section>
    </>
  )
}
