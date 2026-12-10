import { Link } from 'react-router'
import { localizeProject, useLanguage } from '@/i18n'
import type { Project } from '@/types'
import { ProjectVisual } from './ProjectVisual'
import { StackLogoBadge } from './StackLogoRegistry'

export function ProjectCard({ project: rawProject, large = false }: { project: Project; large?: boolean }) {
  const { lang, t } = useLanguage()
  const project = localizeProject(rawProject, lang)
  const leadMetric = project.metrics[0]
  const visibleStacks = project.stackKeys.slice(0, 3)

  return (
    <Link to={`/work/${project.slug}`} className={`project-card group block ${large ? 'md:col-span-full' : ''}`}>
      <div className="overflow-hidden rounded-none">
        <ProjectVisual project={project} large={large} />
      </div>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4 sm:flex-nowrap">
        <div className="min-w-0 flex-1 space-y-2">
          <span className="inline-block rounded-none bg-navy px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.12em] text-white uppercase">
            {project.clientName || project.industry}
          </span>

          <h3 className="block">
            <span className="inline-block rounded-none bg-blue px-3 py-1 font-display text-lg font-extrabold tracking-[-0.01em] text-white uppercase transition-colors group-hover:bg-blue-hover sm:text-xl">
              {project.name}
            </span>
          </h3>

          <p className="font-display text-xs font-extrabold tracking-[0.1em] text-navy uppercase">
            {t.work.filterLabels[project.category] ?? project.category}
          </p>

          <p className="line-clamp-3 text-sm leading-relaxed text-slate">{project.overview}</p>

          {(leadMetric || visibleStacks.length > 0) && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {visibleStacks.map((key) => (
                <StackLogoBadge key={key} stackKey={key} variant="pill" />
              ))}
              {leadMetric && (
                <span className="inline-flex items-center rounded-none bg-soft px-3 py-1 font-display text-xs font-bold tracking-[0.06em] text-blue uppercase">
                  {leadMetric.value}
                </span>
              )}
            </div>
          )}
        </div>

        <span className="inline-flex min-h-11 shrink-0 items-center rounded-none bg-navy px-4 py-2 font-display text-[11px] font-bold tracking-[0.14em] text-white uppercase transition-colors group-hover:bg-blue">
          {t.work.learnMore}
        </span>
      </div>
    </Link>
  )
}
