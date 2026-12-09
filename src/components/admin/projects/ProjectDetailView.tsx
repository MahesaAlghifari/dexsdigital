import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { AdminCaseStudySectionInput, AdminProject, ProjectCategory } from '@/types'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import { StackLogoBadge } from '@/components/work/StackLogoRegistry'
import {
  ADMIN_CARD_CLASS,
  ADMIN_PILL_BTN_SECONDARY,
  AdminDetailActionBar,
  AdminIcon,
  AdminNotice,
  AdminStatusBadge,
} from '@/components/admin/AdminUi'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { ProjectCoverThumbnail } from './ProjectCoverFallback'
import { getCategoryBadgeClass, getMockupBadgeLabel, type NoticeState } from './projectFormHelpers'

interface ProjectDetailViewProps {
  project: AdminProject
  sections: AdminCaseStudySectionInput[]
  detailLoading: boolean
  actionBusy: boolean
  notice: NoticeState
  onDismissNotice: () => void
  onBack: (category: ProjectCategory) => void
  onEdit: (id: string) => void
  onDelete: (id: string, name: string, category: ProjectCategory) => Promise<void>
  onToggleStatus: (project: AdminProject) => Promise<void>
  onDuplicate: (id: string) => Promise<void>
}

export type ProjectDetailTabId = 'overview' | 'stages' | 'outcomes' | 'all'

export function ProjectDetailView({
  project,
  sections,
  detailLoading,
  actionBusy,
  notice,
  onDismissNotice,
  onBack,
  onEdit,
  onDelete,
  onToggleStatus,
  onDuplicate,
}: ProjectDetailViewProps) {
  const [activeSection, setActiveSection] = useState<ProjectDetailTabId>('overview')

  useEffect(() => {
    setActiveSection('overview')
  }, [project.id])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onBeforePrint = () => setActiveSection('all')
    window.addEventListener('beforeprint', onBeforePrint)
    return () => window.removeEventListener('beforeprint', onBeforePrint)
  }, [])

  const isDetailMarketing = project.category === 'Performance Marketing'
  const mockupBadge = getMockupBadgeLabel(project.mockupStyle)
  const showOverviewAndStack = activeSection === 'all' || activeSection === 'overview'
  const showStages = activeSection === 'all' || activeSection === 'stages'
  const showOutcomesAndGallery = activeSection === 'all' || activeSection === 'outcomes'

  const detailTabs: Array<{ id: ProjectDetailTabId; label: string }> = [
    { id: 'overview', label: 'Overview & Stack' },
    { id: 'stages', label: `Process Stages (${sections.length})` },
    { id: 'outcomes', label: 'Outcomes & Gallery' },
    { id: 'all', label: 'Show All' },
  ]

  return (
    <div className="space-y-6">
      <AdminDetailActionBar
        backLabel="Back to Projects"
        onBack={() => onBack(project.category)}
        onEdit={() => onEdit(project.id)}
        editLabel="Edit Project"
        editAriaLabel={`Edit ${project.name}`}
        deleteLabel="Delete"
        deleteAriaLabel={`Delete ${project.name}`}
        onDelete={() => onDelete(project.id, project.name, project.category)}
        extraActions={
          <>
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => void onToggleStatus(project)}
              className={ADMIN_PILL_BTN_SECONDARY}
            >
              <span>{project.status === 'published' ? 'Move to Draft' : 'Publish'}</span>
            </button>
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => void onDuplicate(project.id)}
              className={ADMIN_PILL_BTN_SECONDARY}
            >
              <AdminIcon name="copy" />
              <span>Duplicate</span>
            </button>
            {project.status === 'published' && (
              <Link
                to={`/work/${project.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                <span>View Live ↗</span>
              </Link>
            )}
          </>
        }
      />

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={onDismissNotice} />}

      <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
        <ProjectCoverThumbnail
          imageUrl={project.coverImageUrl}
          name={project.name}
          industry={project.industry}
          tone={project.tone}
          mockupStyle={project.mockupStyle ?? 'none'}
          mockupFit={project.mockupFit}
          backdropText={project.backdropText}
          backdropMetaLeft={project.backdropMetaLeft}
          backdropMetaRight={project.backdropMetaRight}
          variant="hero"
          size="detail"
          className="h-56 w-full sm:h-72"
        />

        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <AdminStatusBadge status={project.status} />
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${getCategoryBadgeClass(project.category)}`}
            >
              {project.category}
            </span>
            {project.scopeLabel && (
              <span className="rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                {project.scopeLabel}
              </span>
            )}
            {mockupBadge && (
              <span className="rounded-full bg-soft/75 px-3 py-1 text-[11px] font-semibold text-blue">
                {mockupBadge}
              </span>
            )}
            {project.isFeaturedHome && <AdminStatusBadge status="featured" />}
            {project.isFictional && (
              <span className="rounded-full bg-ice px-3 py-1 text-[11px] font-medium text-slate">
                Concept Case Study
              </span>
            )}
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">{project.name}</h2>
            <p className="mt-2 max-w-3xl text-base leading-[1.65] text-slate">{project.overview}</p>
          </div>

          {!isDetailMarketing && (project.liveUrl || project.repoUrl) && (
            <div className="flex flex-wrap gap-3 pt-1">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <span>Live URL ↗</span>
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <span>Repository ↗</span>
                </a>
              )}
            </div>
          )}

          <dl className="grid grid-cols-1 gap-3 border-t border-line/60 pt-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl bg-ice/60 p-4">
              <dt className="text-[11px] font-semibold text-slate">Slug</dt>
              <dd className="mt-1 font-mono text-xs text-navy">/work/{project.slug}</dd>
            </div>
            <div className="rounded-xl bg-ice/60 p-4">
              <dt className="text-[11px] font-semibold text-slate">Client</dt>
              <dd className="mt-1 font-medium text-navy">{project.clientName?.trim() || '—'}</dd>
            </div>
            <div className="rounded-xl bg-ice/60 p-4">
              <dt className="text-[11px] font-semibold text-slate">Industry</dt>
              <dd className="mt-1 font-medium text-navy">{project.industry}</dd>
            </div>
            <div className="rounded-xl bg-ice/60 p-4">
              <dt className="text-[11px] font-semibold text-slate">Services</dt>
              <dd className="mt-1 font-medium text-navy">{project.services}</dd>
            </div>
            <div className="rounded-xl bg-ice/60 p-4">
              <dt className="text-[11px] font-semibold text-slate">Timeline</dt>
              <dd className="mt-1 font-medium text-navy">{project.timeline?.trim() || '—'}</dd>
            </div>
            <div className="rounded-xl bg-ice/60 p-4">
              <dt className="text-[11px] font-semibold text-slate">Sort Order</dt>
              <dd className="mt-1 font-medium text-navy">#{project.sortOrder}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Section Switcher Bar */}
      <div className={`${ADMIN_CARD_CLASS} no-print flex flex-wrap items-center justify-between gap-2 p-2.5 sm:px-4`}>
        <div role="tablist" aria-label="Project detail sections" className="flex flex-wrap items-center gap-1.5">
          {detailTabs.map((tab) => {
            const active = activeSection === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveSection(tab.id)}
                className={`inline-flex min-h-10 items-center rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-navy text-white shadow-xs'
                    : 'bg-ice/70 text-slate hover:bg-soft/60 hover:text-navy'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {showOverviewAndStack && (project.overviewTitle || project.overviewImageUrl) && (
        <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              01 / OVERVIEW
            </span>
            {project.overviewTitle && (
              <h3 className="mt-3 font-display text-xl font-bold text-navy">{project.overviewTitle}</h3>
            )}
          </div>
          {project.overviewImageUrl && (
            <div className="rounded-2xl bg-ice/60 p-4">
              <div className="aspect-[16/9] w-full overflow-hidden rounded-xl sm:max-w-lg">
                <ProjectMockupFrame
                  imageUrl={project.overviewImageUrl}
                  alt={`${project.name} overview showcase`}
                  style={project.mockupStyle ?? 'none'}
                  projectName={project.name}
                  mockupFit={project.mockupFit}
                  backdropText={project.backdropText}
                  backdropMetaLeft={project.backdropMetaLeft}
                  backdropMetaRight={project.backdropMetaRight}
                  variant="overview"
                />
              </div>
            </div>
          )}
        </section>
      )}

      {showOverviewAndStack && (
        <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
            {isDetailMarketing ? 'Channels & Analytics' : 'Tools & Architecture'}
          </span>
          <h3 className="mt-3 font-display text-lg font-bold text-navy">
            {isDetailMarketing
              ? `Advertising & Analytics Platforms (${project.stackKeys.length})`
              : `Tech / Platform Stack (${project.stackKeys.length})`}
          </h3>
        </div>
        {project.stackKeys.length === 0 ? (
          <p className="rounded-xl bg-ice/60 p-5 text-sm text-slate">No stack selected yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {project.stackKeys.map((stackKey) => (
              <StackLogoBadge key={stackKey} stackKey={stackKey} variant="tile" />
            ))}
          </div>
        )}
      </section>
      )}

      {showOutcomesAndGallery && (
        <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
            Measurable Impact
          </span>
          <h3 className="mt-3 font-display text-lg font-bold text-navy">
            Key Metrics & Outcomes ({project.metrics.length})
          </h3>
        </div>
        {project.metrics.length === 0 ? (
          <p className="rounded-xl bg-ice/60 p-5 text-sm text-slate">No metrics added yet.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {project.metrics.map((metric, idx) => (
              <div key={`${metric.label}-${idx}`} className="rounded-2xl bg-ice/60 p-5">
                <p className="font-display text-2xl font-bold tracking-tight text-blue">{metric.value}</p>
                <p className="mt-1 text-xs font-semibold tracking-wide text-navy uppercase">{metric.label}</p>
                {metric.detail && <p className="mt-2 text-xs leading-relaxed text-slate">{metric.detail}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
      )}

      {showOutcomesAndGallery && project.galleryImages.length > 0 && (
        <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              Legacy Showcase
            </span>
            <h3 className="mt-3 font-display text-lg font-bold text-navy">
              Additional Legacy Gallery ({project.galleryImages.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {project.galleryImages.map((img, idx) => (
              <figure key={`${img.url}-${idx}`} className="overflow-hidden rounded-2xl bg-ice/60 p-3">
                {img.mockupStyle && img.mockupStyle !== 'none' ? (
                  <div className="aspect-[16/10] w-full overflow-hidden rounded-xl">
                    <ProjectMockupFrame
                      imageUrl={img.url}
                      alt={img.caption || `${project.name} gallery visual ${idx + 1}`}
                      style={img.mockupStyle}
                      projectName={project.name}
                      mockupFit={img.mockupFit}
                      backdropText={img.backdropText}
                      backdropMetaLeft={img.backdropMetaLeft}
                      backdropMetaRight={img.backdropMetaRight}
                      variant="card"
                    />
                  </div>
                ) : (
                  <img
                    src={resolveMediaUrl(img.url)}
                    alt={img.caption || `${project.name} gallery visual ${idx + 1}`}
                    className="aspect-[16/10] w-full rounded-xl object-cover"
                    loading="lazy"
                  />
                )}
                {img.caption && <figcaption className="mt-2.5 text-xs text-slate">{img.caption}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      )}

      {showStages && (
        <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
        <div>
          <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
            Workflow &amp; Deliverables
          </span>
          <h3 className="mt-3 font-display text-lg font-bold text-navy">Process Stages ({sections.length})</h3>
        </div>

        {detailLoading ? (
          <div className="h-40 rounded-xl bg-ice/60" aria-busy="true" />
        ) : sections.length === 0 ? (
          <p className="rounded-xl bg-ice/60 p-5 text-sm text-slate">No process stages configured for this project.</p>
        ) : (
          <div className="space-y-4">
            {sections.map((section, idx) => {
              const deliverables = section.deliverables ?? []
              const stageImages = (section.images ?? []).slice(0, 4)
              return (
                <div
                  key={`${section.sectionKey}-${idx}`}
                  className={`space-y-3 rounded-2xl p-5 ${section.isNotice ? 'bg-soft/45' : 'bg-ice/60'}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex rounded-full bg-white px-3 py-1 font-display text-xs font-bold text-blue">
                      {section.sectionLabel}
                    </span>
                    <span className="font-mono text-[11px] text-slate">#{section.sectionKey}</span>
                  </div>
                  <div>
                    <h4 className="font-display text-lg font-bold text-navy">{section.heading}</h4>
                    {section.shortSummary && (
                      <p className="mt-0.5 text-xs font-medium text-blue">{section.shortSummary}</p>
                    )}
                  </div>
                  <p className="text-sm leading-[1.65] text-slate">{section.text}</p>

                  {deliverables.length > 0 && (
                    <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pt-1 pb-1">
                      {deliverables.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-white px-3 py-1 text-[11px] font-medium text-navy"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {stageImages.length > 0 && (
                    <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
                      {stageImages.map((img, imgIdx) => (
                        <figure key={`${img.url}-${imgIdx}`} className="overflow-hidden rounded-xl bg-white p-2">
                          {img.mockupStyle && img.mockupStyle !== 'none' ? (
                            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg">
                              <ProjectMockupFrame
                                imageUrl={img.url}
                                alt={img.caption || `${section.heading} visual ${imgIdx + 1}`}
                                style={img.mockupStyle}
                                projectName={project.name}
                                mockupFit={img.mockupFit}
                                backdropText={img.backdropText}
                                backdropMetaLeft={img.backdropMetaLeft}
                                backdropMetaRight={img.backdropMetaRight}
                                variant="card"
                              />
                            </div>
                          ) : (
                            <img
                              src={resolveMediaUrl(img.url)}
                              alt={img.caption || `${section.heading} visual ${imgIdx + 1}`}
                              className="aspect-[16/10] w-full rounded-lg object-cover"
                              loading="lazy"
                            />
                          )}
                          {img.caption && <figcaption className="mt-1.5 text-[11px] text-slate">{img.caption}</figcaption>}
                        </figure>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>
      )}
    </div>
  )
}
