import { Link } from 'react-router'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import { ProjectVisual } from '@/components/work/ProjectVisual'
import { StackLogoBadge } from '@/components/work/StackLogoRegistry'
import { useSectionInView } from '@/hooks/useSectionInView'
import { localizeProject, useLanguage } from '@/i18n'
import type { HomeData, Project } from '@/types'

function getCompactBadgeLabel(project: Project): string {
  const raw = (project.clientName || project.industry || '').trim()
  return raw.replace(/\s*\((Internal Product|Produk Internal)\)\s*/i, '').trim() || project.industry
}

function ProjectMediaFrame({
  project,
  inView,
  delayMs,
}: {
  project: Project
  inView: boolean
  delayMs: number
}) {
  const { t } = useLanguage()
  return (
    <Link
      to={`/work/${project.slug}`}
      data-cursor="view"
      aria-label={`${t.work.viewCaseStudyPrefix}${project.name}${t.work.viewCaseStudySuffix}`}
      className="block aspect-[16/10] w-full overflow-hidden rounded-none bg-ice"
    >
      <div
        className={`dexs-work-curtain h-full w-full ${inView ? 'is-inview' : ''}`}
        style={{ transitionDelay: inView ? `${delayMs}ms` : '0ms' }}
      >
        <div
          className={`dexs-work-media-scale h-full w-full ${inView ? 'is-inview' : ''}`}
          style={{ transitionDelay: inView ? `${delayMs}ms` : '0ms' }}
        >
          <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.02]">
            {project.coverImageUrl ? (
              <ProjectMockupFrame
                imageUrl={project.coverImageUrl}
                alt={project.name}
                style={project.mockupStyle ?? 'none'}
                projectName={project.name}
                mockupFit={project.mockupFit}
                backdropText={project.backdropText}
                backdropMetaLeft={project.backdropMetaLeft}
                backdropMetaRight={project.backdropMetaRight}
                variant="hero"
                className="rounded-none"
              />
            ) : (
              <div className="h-full w-full [&_.project-visual]:!h-full">
                <ProjectVisual project={project} />
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}

export function HomeWorkShowcaseGrid({
  projects,
  selectedWork,
}: {
  projects: Project[]
  selectedWork?: HomeData['selectedWork']
}) {
  const { ref, inView } = useSectionInView<HTMLDivElement>({ threshold: 0.08 })
  const { lang, t } = useLanguage()
  const showcaseProjects = projects.slice(0, 4).map((p) => localizeProject(p, lang))
  const badgeText = selectedWork?.eyebrow?.trim() || t.home.ourWorkBadge
  const headingText = selectedWork?.title?.trim() || t.home.ourWorkHeading
  const subcopyText = selectedWork?.subtitle?.trim() || t.home.ourWorkSubcopy
  const seeMoreLabel = selectedWork?.ctaLabel?.trim() || t.home.seeMoreProjects

  if (showcaseProjects.length === 0) {
    return null
  }

  const isSingleFeatured = showcaseProjects.length === 1
  const singleProject = isSingleFeatured ? showcaseProjects[0] : null

  return (
    <div
      ref={ref}
      aria-label={badgeText}
      className="bg-white py-10 sm:py-20 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-24 2xl:py-28"
    >
      <div className="shell">
        <div
          className={`dexs-work-header mb-7 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-5 sm:mb-12 sm:gap-4 sm:pb-6 ${
            inView ? 'is-inview' : ''
          }`}
        >
          <div>
            <span className="inline-block rounded-none bg-blue px-3 py-1 font-display text-[11px] font-bold tracking-[0.16em] text-white uppercase">
              {badgeText}
            </span>
            <h2 className="mt-2.5 font-display text-2xl font-extrabold tracking-[-0.02em] text-navy uppercase sm:mt-3 sm:text-4xl">
              {headingText}
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate">{subcopyText}</p>
        </div>

        {singleProject ? (
          <div className={`dexs-work-card ${inView ? 'is-inview' : ''}`}>
            <article className="group grid grid-cols-1 items-center gap-6 border-2 border-navy bg-ice/40 p-4 transition-colors duration-200 hover:border-blue sm:gap-8 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:p-5 2xl:grid-cols-[1.28fr_1fr] 2xl:gap-10 2xl:p-8">
              <ProjectMediaFrame project={singleProject} inView={inView} delayMs={60} />

              <div className="min-w-0 space-y-4">
                <div className="space-y-2">
                  <span className="inline-block rounded-none bg-navy px-2.5 py-1 font-display text-[11px] leading-none font-bold tracking-[0.12em] text-white uppercase">
                    {getCompactBadgeLabel(singleProject)}
                  </span>

                  <h3 className="block">
                    <Link
                      to={`/work/${singleProject.slug}`}
                      className="inline-block rounded-none bg-blue px-3 py-1.5 font-display text-lg leading-snug font-extrabold tracking-[-0.01em] text-white uppercase transition-colors hover:bg-blue-hover sm:text-2xl"
                    >
                      {singleProject.name}
                    </Link>
                  </h3>

                  <p className="font-display text-xs font-extrabold tracking-[0.1em] text-navy uppercase">
                    {t.work.filterLabels[singleProject.category] ?? singleProject.category}
                  </p>
                </div>

                {singleProject.overview && (
                  <p className="line-clamp-3 text-sm leading-relaxed text-slate">{singleProject.overview}</p>
                )}

                {singleProject.metrics.length > 0 && (
                  <dl className="grid grid-cols-3 gap-2 border-y border-navy/15 py-2.5 sm:gap-3 sm:py-3">
                    {singleProject.metrics.slice(0, 3).map((metric) => (
                      <div key={metric.label} className="min-w-0">
                        <dt className="truncate font-display text-[9px] font-semibold tracking-[0.06em] text-slate uppercase sm:text-[10px] sm:tracking-[0.08em]">
                          {metric.label}
                        </dt>
                        <dd className="mt-0.5 truncate font-display text-sm font-extrabold text-navy sm:text-lg">
                          {metric.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}

                {singleProject.stackKeys.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {singleProject.stackKeys.slice(0, 4).map((key) => (
                      <StackLogoBadge key={key} stackKey={key} variant="pill" className="rounded-none text-[11px]" />
                    ))}
                  </div>
                )}

                <div className="pt-1">
                  <Link
                    to={`/work/${singleProject.slug}`}
                    className="inline-flex min-h-11 items-center rounded-none bg-navy px-6 py-3 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-blue"
                  >
                    {t.home.learnMore}
                  </Link>
                </div>
              </div>
            </article>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-2 lg:gap-y-14">
            {showcaseProjects.map((project, index) => {
              const delayMs = index * 90
              return (
                <div
                  key={project.slug}
                  className={`dexs-work-card flex flex-col ${inView ? 'is-inview' : ''} ${
                    showcaseProjects.length === 3 && index === 0 ? 'md:col-span-2' : ''
                  }`}
                  style={{ transitionDelay: inView ? `${delayMs}ms` : '0ms' }}
                >
                  <article className="group flex flex-1 flex-col border-b-2 border-line/70 pb-5 transition-colors duration-200 hover:border-blue">
                    <ProjectMediaFrame project={project} inView={inView} delayMs={delayMs + 40} />

                    <div className="mt-4 flex flex-wrap items-end justify-between gap-4 sm:flex-nowrap">
                      <div className="min-w-0 flex-1 space-y-2">
                        <span className="inline-block rounded-none bg-navy px-2.5 py-1 font-display text-[11px] leading-none font-bold tracking-[0.12em] text-white uppercase">
                          {getCompactBadgeLabel(project)}
                        </span>

                        <h3 className="block">
                          <Link
                            to={`/work/${project.slug}`}
                            className="inline-block rounded-none bg-blue px-3 py-1 font-display text-lg leading-snug font-extrabold tracking-[-0.01em] text-white uppercase transition-colors hover:bg-blue-hover sm:text-xl"
                          >
                            {project.name}
                          </Link>
                        </h3>

                        <p className="font-display text-xs font-extrabold tracking-[0.1em] text-navy uppercase">
                          {t.work.filterLabels[project.category] ?? project.category}
                        </p>

                        <p className="line-clamp-1 text-[11px] font-medium tracking-[0.06em] text-slate uppercase">
                          {project.services}
                        </p>
                      </div>

                      <Link
                        to={`/work/${project.slug}`}
                        className="inline-flex min-h-11 shrink-0 items-center rounded-none bg-navy px-5 py-2.5 font-display text-[11px] font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-blue"
                      >
                        {t.home.learnMore}
                      </Link>
                    </div>
                  </article>
                </div>
              )
            })}
          </div>
        )}

        <div className="mt-8 flex justify-center sm:mt-14 lg:mt-14">
          <Link
            to="/work"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-none bg-navy px-7 py-3.5 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-blue sm:w-auto sm:px-9 sm:tracking-[0.16em]"
          >
            {seeMoreLabel}
          </Link>
        </div>
      </div>
    </div>
  )
}
