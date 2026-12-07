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

  return (
    <>
      <HomeShowreelHero data={home.hero} />
      <HomeStatementBanner intro={home.intro} primaryCta={home.hero.primaryCta} />
      <MarqueeTicker leadText="SAY HELLO TO" accentText="OUR CAPABILITIES" />
      <HomePillarsAccordion pillars={home.pillars} />
      <MarqueeTicker leadText="POWERED BY" accentText="THE BEST STACK" />
      <HomeLogosGrid />
      <MarqueeTicker leadText="OUR" accentText="WORK" />
      {selected.length > 0 && <HomeWorkShowcaseGrid projects={selected} />}
      <HomeTestimonialBanner testimonials={home.testimonials} />
      <HomeBriefSection copy={home.briefSection} />

      <section aria-label="Start a conversation" className="surface-dark border-t border-white/10 bg-navy py-5 text-white">
        <div className="shell flex flex-wrap items-center justify-between gap-4">
          <span className="inline-block rounded-none bg-blue px-3 py-1 font-display text-xs font-extrabold tracking-[0.14em] uppercase">
            COME SAY HELLO
          </span>
          <Link
            to="/contact"
            className="font-display text-xs font-bold tracking-[0.14em] text-eyebrow-navy uppercase transition-colors hover:text-white"
          >
            START A CONVERSATION →
          </Link>
        </div>
      </section>
    </>
  )
}
