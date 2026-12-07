import { Link } from 'react-router'
import type { Project } from '@/types'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import { ProjectVisual } from '@/components/work/ProjectVisual'
import { StackLogoBadge } from '@/components/work/StackLogoRegistry'

function getCompactBadgeLabel(project: Project): string {
  const raw = (project.clientName || project.industry || '').trim()
  return raw.replace(/\s*\(Internal Product\)\s*/i, '').trim() || project.industry
}

function ProjectMediaFrame({ project }: { project: Project }) {
  return (
    <Link
      to={`/work/${project.slug}`}
      aria-label={`View ${project.name} case study`}
      className="group block aspect-[16/10] w-full overflow-hidden rounded-none bg-ice"
    >
      {project.coverImageUrl ? (
        <ProjectMockupFrame
          imageUrl={project.coverImageUrl}
          alt={project.name}
          style={project.mockupStyle ?? 'none'}
          projectName={project.name}
          variant="hero"
          className="rounded-none"
        />
      ) : (
        <div className="h-full w-full [&_.project-visual]:!h-full [&_.project-visual]:!rounded-none">
          <ProjectVisual project={project} />
        </div>
      )}
    </Link>
  )
}

export function HomeWorkShowcaseGrid({ projects }: { projects: Project[] }) {
  const showcaseProjects = projects.slice(0, 4)

  if (showcaseProjects.length === 0) {
    return null
  }

  const isSingleFeatured = showcaseProjects.length === 1
  const singleProject = isSingleFeatured ? showcaseProjects[0] : null

  return (
    <div
      aria-label="Our Work"
      className="bg-white py-12 sm:py-16 lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:py-4 2xl:py-10"
    >
      <div className="shell">
        {singleProject ? (
          <article className="grid grid-cols-1 items-center gap-6 border-2 border-navy bg-ice/40 p-4 sm:gap-8 sm:p-8 lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:p-5 2xl:grid-cols-[1.28fr_1fr] 2xl:gap-10 2xl:p-8">
            <ProjectMediaFrame project={singleProject} />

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
                  {singleProject.category}
                </p>
              </div>

              {singleProject.overview && (
                <p className="line-clamp-3 text-sm leading-relaxed text-slate">{singleProject.overview}</p>
              )}

              {singleProject.metrics.length > 0 && (
                <dl className="grid grid-cols-3 gap-3 border-y border-navy/15 py-3">
                  {singleProject.metrics.slice(0, 3).map((metric) => (
                    <div key={metric.label} className="min-w-0">
                      <dt className="truncate font-display text-[10px] font-semibold tracking-[0.08em] text-slate uppercase">
                        {metric.label}
                      </dt>
                      <dd className="mt-0.5 truncate font-display text-base font-extrabold text-navy sm:text-lg">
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
                  LEARN MORE
                </Link>
              </div>
            </div>
          </article>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:gap-y-14">
            {showcaseProjects.map((project, index) => (
              <article
                key={project.slug}
                className={`flex flex-col ${showcaseProjects.length === 3 && index === 0 ? 'md:col-span-2' : ''}`}
              >
                <ProjectMediaFrame project={project} />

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
                      {project.category}
                    </p>

                    <p className="line-clamp-1 text-[11px] font-medium tracking-[0.06em] text-slate uppercase">
                      {project.services}
                    </p>
                  </div>

                  <Link
                    to={`/work/${project.slug}`}
                    className="inline-flex min-h-11 shrink-0 items-center rounded-none bg-navy px-5 py-2.5 font-display text-[11px] font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-blue"
                  >
                    LEARN MORE
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-center sm:mt-12 lg:mt-5 2xl:mt-10">
          <Link
            to="/work"
            className="inline-flex min-h-12 items-center rounded-none bg-navy px-9 py-3.5 font-display text-xs font-bold tracking-[0.16em] text-white uppercase transition-colors hover:bg-blue"
          >
            SEE MORE PROJECTS
          </Link>
        </div>
      </div>
    </div>
  )
}
