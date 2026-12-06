import { useEffect, useRef, useState } from 'react'
import { Link, useLoaderData, useNavigation, useSearchParams } from 'react-router'
import { WORK_FILTERS } from '@/data/projects'
import { useAutoIntroScroll } from '@/hooks/useAutoIntroScroll'
import { usePageMeta } from '@/hooks/usePageMeta'
import type { Project } from '@/types'
import { CtaSection } from '@/components/ui/CtaSection'
import { SubpageHero } from '@/components/ui/SubpageHero'
import { ProjectCard } from '@/components/work/ProjectCard'

export default function WorkPage() {
  usePageMeta('Work | Dexs Digital')
  useAutoIntroScroll('work-mvp')
  const projects = useLoaderData() as Project[]
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategory = searchParams.get('category') ?? 'All Projects'
  const visibleFilters = WORK_FILTERS.filter(
    (item) =>
      item !== 'Digital Experience' ||
      projects.some((p) => p.category === 'Digital Experience') ||
      rawCategory === 'Digital Experience',
  )
  const activeFilter = (visibleFilters as string[]).includes(rawCategory) ? rawCategory : 'All Projects'

  const visible = activeFilter === 'All Projects' ? projects : projects.filter((p) => p.category === activeFilter)
  const navigation = useNavigation()
  const resultsRef = useRef<HTMLElement>(null)
  const pendingScrollRef = useRef(false)
  const [scrollTick, setScrollTick] = useState(0)

  useEffect(() => {
    if (!pendingScrollRef.current || navigation.state !== 'idle') return
    const timer = window.setTimeout(() => {
      pendingScrollRef.current = false
      const el = resultsRef.current
      if (!el) return
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 88)
      window.scrollTo({ top, behavior: 'smooth' })
    }, 50)
    return () => window.clearTimeout(timer)
  }, [scrollTick, navigation.state])

  function selectFilter(next: string) {
    pendingScrollRef.current = true
    if (next === 'All Projects') {
      setSearchParams({}, { preventScrollReset: true })
    } else {
      setSearchParams({ category: next }, { preventScrollReset: true })
    }
    setScrollTick((n) => n + 1)
  }

  return (
    <>
      <SubpageHero
        pattern="work"
        eyebrow="OUR WORK"
        title="All our project work. Built for real results."
        text="Focused websites and performance campaigns engineered for measurable results."
      />

      <section id="work-mvp" ref={resultsRef} className="shell scroll-mt-24 pt-6 pb-16 lg:pt-8 lg:pb-24">
        {projects.length === 0 ? (
          <div className="rounded-3xl bg-ice p-10 text-center sm:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">PORTFOLIO IN PROGRESS</p>
            <h2 className="mx-auto mt-3 max-w-xl font-display text-2xl font-bold tracking-tight text-navy sm:text-3xl">
              New case studies are on the way.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-slate">
              We are curating our latest web development and performance marketing engagements. Explore our services or reach out to discuss your next project.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex min-h-11 items-center rounded-full bg-blue px-6 text-xs font-semibold text-white transition-colors hover:bg-navy"
              >
                Start a Project
              </Link>
              <Link
                to="/services"
                className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-6 text-xs font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white"
              >
                Explore Services
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap justify-center gap-2.5" role="group" aria-label="Filter projects by category">
              {visibleFilters.map((item) => {
                const isActive = item === activeFilter
                return (
                  <button
                    type="button"
                    key={item}
                    aria-pressed={isActive}
                    onClick={() => selectFilter(item)}
                    className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'border-navy bg-navy text-white'
                        : 'border-line bg-white text-navy hover:border-navy hover:bg-navy hover:text-white'
                    }`}
                  >
                    {item}
                  </button>
                )
              })}
            </div>

            {visible.length === 0 ? (
              <div className="my-12 rounded-3xl bg-ice p-10 text-center">
                <p className="text-sm text-slate">No projects found in &ldquo;{activeFilter}&rdquo; yet.</p>
                <button
                  type="button"
                  onClick={() => selectFilter('All Projects')}
                  className="mt-5 inline-flex min-h-11 items-center rounded-full border border-navy bg-navy px-5 text-xs font-semibold text-white transition-colors hover:bg-blue"
                >
                  Show all projects
                </button>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 md:mt-12 md:grid-cols-2 md:gap-y-16">
                {visible.map((project) => (
                  <ProjectCard key={project.slug} project={project} large={false} />
                ))}
              </div>
            )}
          </>
        )}
      </section>

      <CtaSection />
    </>
  )
}
