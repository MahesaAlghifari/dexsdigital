import { Link } from 'react-router'
import type { Project } from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { ProjectVisual } from './ProjectVisual'
import { StackLogoBadge } from './StackLogoRegistry'

export function ProjectCard({ project, large = false }: { project: Project; large?: boolean }) {
  const leadMetric = project.metrics[0]
  const visibleStacks = project.stackKeys.slice(0, 3)

  return (
    <Link to={`/work/${project.slug}`} className={`project-card group block ${large ? 'md:col-span-full' : ''}`}>
      <ProjectVisual project={project} large={large} />
      <div className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="min-w-0 font-display text-xl font-bold text-navy sm:text-2xl">{project.name}</h3>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line/50 bg-ice px-3 py-1 text-[11px] font-semibold whitespace-nowrap text-navy">
            {project.category}
            <ArrowIcon className="w-3.5" />
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate">{project.overview}</p>

        {(leadMetric || visibleStacks.length > 0) && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {visibleStacks.map((key) => (
              <StackLogoBadge key={key} stackKey={key} variant="pill" />
            ))}
            {leadMetric && (
              <span className="inline-flex items-center rounded-full bg-soft px-3 py-1 text-xs font-semibold text-blue">
                {leadMetric.value}
              </span>
            )}
          </div>
        )}
      </div>
    </Link>
  )
}
