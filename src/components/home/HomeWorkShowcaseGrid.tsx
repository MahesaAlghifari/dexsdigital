import { Link } from 'react-router'
import type { Project } from '@/types'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import { ProjectVisual } from '@/components/work/ProjectVisual'

export function HomeWorkShowcaseGrid({ projects }: { projects: Project[] }) {
  const showcaseProjects = projects.slice(0, 4)

  if (showcaseProjects.length === 0) {
    return null
  }

  return (
    <section aria-label="Our Work" className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="shell">
        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-y-16">
          {showcaseProjects.map((project) => (
            <article key={project.slug} className="flex flex-col">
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

              <div className="mt-4 flex flex-wrap items-end justify-between gap-4 sm:flex-nowrap">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <span className="inline-block rounded-none bg-navy px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.12em] text-white uppercase">
                    {project.clientName || project.industry}
                  </span>

                  <h3 className="block">
                    <Link
                      to={`/work/${project.slug}`}
                      className="inline-block rounded-none bg-blue px-3 py-1 font-display text-lg font-extrabold tracking-[-0.01em] text-white uppercase transition-colors hover:bg-blue-hover sm:text-xl"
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

        <div className="mt-14 flex justify-center">
          <Link
            to="/work"
            className="inline-flex min-h-12 items-center rounded-none bg-navy px-9 py-3.5 font-display text-xs font-bold tracking-[0.16em] text-white uppercase transition-colors hover:bg-blue"
          >
            SEE MORE PROJECTS
          </Link>
        </div>
      </div>
    </section>
  )
}
