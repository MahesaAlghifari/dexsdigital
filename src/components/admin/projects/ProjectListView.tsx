import type { AdminProject, ProjectCategory, PublishStatus } from '@/types'
import {
  ADMIN_CARD_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  AdminIcon,
  AdminNotice,
  AdminStatusBadge,
} from '@/components/admin/AdminUi'
import { ProjectCoverThumbnail, ProjectStackBadges } from './ProjectCoverFallback'
import {
  CATEGORY_FILTER_TABS,
  type CategoryFilterTab,
  getCategoryBadgeClass,
  type NoticeState,
  STATUS_FILTER_TABS,
} from './projectFormHelpers'

interface ProjectListViewProps {
  categoryTab: CategoryFilterTab
  categoryCounts: Record<CategoryFilterTab, number>
  search: string
  onSearchChange: (next: string) => void
  statusFilter: 'all' | PublishStatus
  onStatusFilterChange: (next: 'all' | PublishStatus) => void
  filteredProjects: AdminProject[]
  notice: NoticeState
  onDismissNotice: () => void
  onSelectCategoryTab: (tab: CategoryFilterTab) => void
  onOpenNew: (category: ProjectCategory) => void
  onOpenDetail: (id: string) => void
}

function getNewProjectButtonLabel(category: CategoryFilterTab): string {
  if (category === 'Performance Marketing') return '+ New Marketing Project'
  if (category === 'Digital Experience') return '+ New Digital Experience'
  return '+ New Web Project'
}

export function ProjectListView({
  categoryTab,
  categoryCounts,
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  filteredProjects,
  notice,
  onDismissNotice,
  onSelectCategoryTab,
  onOpenNew,
  onOpenDetail,
}: ProjectListViewProps) {
  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between`}>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter workspace by project category">
          {CATEGORY_FILTER_TABS.map((tab) => {
            const active = categoryTab === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategoryTab(tab.value)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold transition ${
                  active ? 'bg-navy text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active ? 'bg-white/20 text-white' : 'bg-white text-navy'
                  }`}
                >
                  {categoryCounts[tab.value]}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onOpenNew(categoryTab)} className={ADMIN_PILL_BTN_PRIMARY}>
            {getNewProjectButtonLabel(categoryTab)}
          </button>
        </div>
      </div>

      <div className={`${ADMIN_CARD_CLASS} flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between`}>
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <label htmlFor="projects-search" className="sr-only">
              Search projects by name, industry, or slug
            </label>
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate">
              <AdminIcon name="search" />
            </span>
            <input
              id="projects-search"
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search project, industry, slug..."
              className="min-h-11 w-full rounded-full border border-line/80 bg-ice/60 py-2.5 pr-4 pl-10 text-base transition focus:border-blue focus:bg-white focus:shadow-[0_0_0_3px_rgba(36,91,219,0.1)] lg:text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by status">
            {STATUS_FILTER_TABS.map((tab) => {
              const active = statusFilter === tab
              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onStatusFilterChange(tab)}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold capitalize transition ${
                    active ? 'bg-blue text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
                  }`}
                >
                  {tab}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={onDismissNotice} />}

      <p className="px-1 text-xs font-medium text-slate">
        Showing <span className="font-semibold text-navy">{filteredProjects.length}</span> of{' '}
        {categoryCounts[categoryTab]} {categoryTab} projects
      </p>

      {filteredProjects.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} flex flex-col items-center gap-4 p-10 text-center`}>
          <p className="text-sm text-slate">No {categoryTab} projects found.</p>
          <button type="button" onClick={() => onOpenNew(categoryTab)} className={ADMIN_PILL_BTN_PRIMARY}>
            {getNewProjectButtonLabel(categoryTab)}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => onOpenDetail(project.id)}
              className={`${ADMIN_CARD_CLASS} group flex w-full min-w-0 flex-col overflow-hidden p-4 text-left transition hover:border-blue/40 hover:shadow-md`}
            >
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
                variant="card"
                imgClassName="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
              />

              <div className="mt-4 flex flex-1 flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeClass(project.category)}`}
                  >
                    {project.category}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {project.isFeaturedHome && <AdminStatusBadge status="featured" />}
                    <AdminStatusBadge status={project.status} />
                  </div>
                </div>

                <h2 className="mt-3 min-w-0 break-words font-display text-lg font-bold text-navy group-hover:text-blue">
                  {project.name}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-xs leading-[1.6] text-slate">{project.overview}</p>

                <ProjectStackBadges stackKeys={project.stackKeys} className="mt-3 flex flex-wrap items-center gap-1.5" />

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
                  <p className="text-[11px] font-medium text-slate">
                    #{project.sortOrder} · {project.industry}
                  </p>
                  {project.metrics[0] && (
                    <span className="inline-flex items-center rounded-full bg-soft/75 px-2.5 py-0.5 text-[11px] font-semibold text-blue">
                      {project.metrics[0].label}: {project.metrics[0].value}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
