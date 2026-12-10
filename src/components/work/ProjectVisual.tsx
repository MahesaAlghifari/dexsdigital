import type { Project } from '@/types'
import { ProjectMockupFrame } from './ProjectMockupFrame'

export function ProjectVisual({ project, large = false }: { project: Project; large?: boolean }) {
  if (project.coverImageUrl) {
    return (
      <div className={`project-visual ${project.tone} ${large ? 'large' : ''} !h-auto aspect-[16/10] w-full !p-0`}>
        <ProjectMockupFrame
          imageUrl={project.coverImageUrl}
          alt={project.name}
          style={project.mockupStyle ?? 'none'}
          projectName={project.name}
          mockupFit={project.mockupFit}
          backdropText={project.backdropText}
          backdropMetaLeft={project.backdropMetaLeft}
          backdropMetaRight={project.backdropMetaRight}
          variant={large ? 'overview' : 'hero'}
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
