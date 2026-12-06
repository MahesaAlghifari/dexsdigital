import type { Project } from '@/types'

export function ProjectVisual({ project, large = false }: { project: Project; large?: boolean }) {
  if (project.coverImageUrl) {
    return (
      <div className={`project-visual ${project.tone} ${large ? 'large' : ''} !p-0`}>
        <img
          src={project.coverImageUrl}
          alt={project.name}
          className="cover-zoom-img h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    )
  }

  return (
    <div className={`project-visual ${project.tone} ${large ? 'large' : ''}`} aria-hidden="true">
      <div className="mock-browser">
        <span />
        <span />
        <span />
      </div>
      <div className="mock-type">
        <small>{project.industry}</small>
        <strong>{project.name.split(' ')[0]}</strong>
        <i />
      </div>
      <div className="mock-orb" />
    </div>
  )
}
