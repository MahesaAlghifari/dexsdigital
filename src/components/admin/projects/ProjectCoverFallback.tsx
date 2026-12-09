import type { MockupFitMode, ProjectMockupStyle, ProjectStackKey, ProjectTone } from '@/types'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import { StackLogoBadge } from '@/components/work/StackLogoRegistry'
import { TONE_BG_CLASS } from './projectFormHelpers'

interface ProjectCoverThumbnailProps {
  imageUrl?: string | null
  name: string
  industry: string
  tone: ProjectTone
  mockupStyle?: ProjectMockupStyle
  mockupFit?: MockupFitMode | null
  backdropText?: string | null
  backdropMetaLeft?: string | null
  backdropMetaRight?: string | null
  variant?: 'overview' | 'hero' | 'card'
  size?: 'card' | 'detail'
  className?: string
  imgClassName?: string
}

export function ProjectCoverThumbnail({
  imageUrl,
  name,
  industry,
  tone,
  mockupStyle = 'none',
  mockupFit,
  backdropText,
  backdropMetaLeft,
  backdropMetaRight,
  variant,
  size = 'card',
  className = 'h-44 w-full rounded-xl',
  imgClassName = 'h-full w-full object-cover',
}: ProjectCoverThumbnailProps) {
  const isDetail = size === 'detail'
  const fallbackTitle = isDetail ? name : (name || 'Project').split(' ')[0]

  return (
    <div className={`relative overflow-hidden ${TONE_BG_CLASS[tone]} ${className}`}>
      {imageUrl ? (
        <ProjectMockupFrame
          imageUrl={imageUrl}
          alt={name || 'Project cover preview'}
          style={mockupStyle}
          projectName={name || 'Project'}
          mockupFit={mockupFit}
          backdropText={backdropText}
          backdropMetaLeft={backdropMetaLeft}
          backdropMetaRight={backdropMetaRight}
          variant={variant ?? (isDetail ? 'hero' : 'card')}
          className={imgClassName}
        />
      ) : (
        <div className={`flex h-full flex-col justify-between ${isDetail ? 'p-8' : 'p-5'}`}>
          <span
            className={`font-semibold tracking-[0.14em] uppercase opacity-75 ${
              isDetail ? 'text-xs' : 'text-[10px]'
            }`}
          >
            {industry || 'Industry'}
          </span>
          <strong
            className={`font-display font-extrabold tracking-[-0.04em] ${
              isDetail ? 'text-4xl sm:text-5xl' : 'text-3xl'
            }`}
          >
            {fallbackTitle}
          </strong>
          <span className={`bg-blue ${isDetail ? 'h-1 w-24' : 'h-0.5 w-14'}`} />
        </div>
      )}
    </div>
  )
}

export function ProjectStackBadges({
  stackKeys,
  maxVisible = 3,
  className = 'flex flex-wrap items-center gap-1.5',
}: {
  stackKeys: ProjectStackKey[]
  maxVisible?: number
  className?: string
}) {
  if (stackKeys.length === 0) return null

  return (
    <div className={className}>
      {stackKeys.slice(0, maxVisible).map((stackKey) => (
        <StackLogoBadge key={stackKey} stackKey={stackKey} variant="pill" />
      ))}
      {stackKeys.length > maxVisible && (
        <span className="inline-flex items-center rounded-full bg-ice px-2.5 py-1 text-[11px] font-semibold text-slate">
          +{stackKeys.length - maxVisible}
        </span>
      )}
    </div>
  )
}

export function ArrayOrderToolbar({
  index,
  length,
  label,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  index: number
  length: number
  label: string
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        type="button"
        onClick={onMoveUp}
        disabled={index === 0}
        aria-label={`Move ${label} up`}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
      >
        ↑
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        disabled={index === length - 1}
        aria-label={`Move ${label} down`}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
      >
        ↓
      </button>
      <button
        type="button"
        onClick={onRemove}
        className="inline-flex min-h-11 items-center rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger hover:border-danger"
      >
        Remove
      </button>
    </div>
  )
}
