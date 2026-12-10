import { type Dispatch, type FormEvent, type SetStateAction, useEffect, useRef, useState } from 'react'
import type {
  AdminCaseStudySectionInput,
  ProjectGalleryImage,
  ProjectMetric,
  ProjectStackKey,
} from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import {
  STACK_GROUP_LABELS,
  STACK_ITEMS,
  StackLogoBadge,
} from '@/components/work/StackLogoRegistry'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
  AdminIcon,
  AdminImageField,
  AdminNotice,
  AdminOptionCardGroup,
  AdminStatusBadge,
  AdminUnsavedChangesDialog,
  getStableObjectKey,
  preserveObjectKey,
  slugifyText,
} from '@/components/admin/AdminUi'
import { getMockupChoiceLabel } from '@/components/admin/AdminImageEditorModal'
import { ArrayOrderToolbar, ProjectCoverThumbnail, ProjectStackBadges } from './ProjectCoverFallback'
import {
  buildEmptyStage,
  buildMockupFieldProps,
  CATEGORY_FILTER_TABS,
  getAllowedStackGroups,
  getCategoryBadgeClass,
  getSectionPreset,
  getStageCategoryTag,
  MARKETING_METRIC_PRESET,
  MAX_STACK_SELECTION,
  MAX_STAGE_DELIVERABLES,
  moveArrayItem,
  normalizeStageLabels,
  type NoticeState,
  type PendingSaveState,
  type ProjectFormErrors,
  type ProjectFormState,
  STATUS_OPTIONS,
  TONE_OPTIONS,
  WEB_DEV_METRIC_PRESET,
} from './projectFormHelpers'

export type ProjectFormTabId = 'identity' | 'visuals' | 'stages' | 'outcomes'

const FORM_SECTION_TABS: Array<{ id: ProjectFormTabId; shortNum: string; label: string }> = [
  { id: 'identity', shortNum: '01', label: 'Identity & Info' },
  { id: 'visuals', shortNum: '02', label: 'Overview & Stack' },
  { id: 'stages', shortNum: '03', label: 'Process Stages' },
  { id: 'outcomes', shortNum: '04', label: 'Outcomes & Gallery' },
]

export function classifyProjectFormErrorTab(key: string): ProjectFormTabId {
  if (key.startsWith('stage-')) return 'stages'
  if (key.startsWith('metric-') || key.startsWith('gallery-')) return 'outcomes'
  return 'identity'
}

export function getProjectFormTabErrors(fieldErrors: ProjectFormErrors): Record<ProjectFormTabId, number> {
  const counts: Record<ProjectFormTabId, number> = {
    identity: 0,
    visuals: 0,
    stages: 0,
    outcomes: 0,
  }
  for (const key of Object.keys(fieldErrors)) {
    counts[classifyProjectFormErrorTab(key)] += 1
  }
  return counts
}

interface ProjectFormViewProps {
  viewMode: 'create' | 'edit'
  savedProjectName?: string
  detailLoading: boolean
  saving: boolean
  form: ProjectFormState
  setForm: Dispatch<SetStateAction<ProjectFormState>>
  sections: AdminCaseStudySectionInput[]
  setSections: Dispatch<SetStateAction<AdminCaseStudySectionInput[]>>
  fieldErrors: ProjectFormErrors
  errorSummary: string[]
  validationAttempt?: number
  clearFieldError: (key: string) => void
  clearErrorPrefix: (prefix: string) => void
  notice: NoticeState
  onDismissNotice: () => void
  pendingSave: PendingSaveState | null
  onCancelPendingSave: () => void
  onConfirmSave: () => Promise<void>
  unsavedDialogOpen: boolean
  onKeepEditing: () => void
  onDiscardChanges: () => void
  onCancelForm: () => void
  onSubmitForm: (event: FormEvent<HTMLFormElement>) => void
}

export function ProjectFormView({
  viewMode,
  savedProjectName,
  detailLoading,
  saving,
  form,
  setForm,
  sections,
  setSections,
  fieldErrors,
  errorSummary,
  validationAttempt = 0,
  clearFieldError,
  clearErrorPrefix,
  notice,
  onDismissNotice,
  pendingSave,
  onCancelPendingSave,
  onConfirmSave,
  unsavedDialogOpen,
  onKeepEditing,
  onDiscardChanges,
  onCancelForm,
  onSubmitForm,
}: ProjectFormViewProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const fieldErrorsRef = useRef(fieldErrors)
  fieldErrorsRef.current = fieldErrors

  const [slugManual, setSlugManual] = useState(false)
  const [slugUnlocked, setSlugUnlocked] = useState(false)
  const [tagDrafts, setTagDrafts] = useState<Record<number, string>>({})
  const [activeTab, setActiveTab] = useState<ProjectFormTabId>('identity')
  const [showAllSections, setShowAllSections] = useState(false)
  const [expandedStages, setExpandedStages] = useState<Record<number, boolean>>({ 0: true })

  useEffect(() => {
    setSlugManual(false)
    setSlugUnlocked(false)
    setTagDrafts({})
    setActiveTab('identity')
    setShowAllSections(false)
    setExpandedStages({ 0: true })
  }, [viewMode, form.id])

  useEffect(() => {
    if (!validationAttempt) return
    const currentErrors = fieldErrorsRef.current
    const counts = getProjectFormTabErrors(currentErrors)
    const firstErrTab = (['identity', 'visuals', 'stages', 'outcomes'] as const).find(
      (tabId) => counts[tabId] > 0,
    )
    if (firstErrTab) {
      setActiveTab(firstErrTab)
    }

    const errorStages = new Set<number>()
    for (const key of Object.keys(currentErrors)) {
      const match = /^stage-(?:heading|text|img)-(\d+)/.exec(key)
      if (match) errorStages.add(Number(match[1]))
    }
    if (errorStages.size > 0) {
      setExpandedStages((prev) => {
        const next = { ...prev }
        for (const sIdx of errorStages) next[sIdx] = true
        return next
      })
    }

    if (typeof window !== 'undefined') {
      window.requestAnimationFrame(() => {
        const invalidEl = formRef.current?.querySelector<HTMLElement>(
          '[aria-invalid="true"], [data-field-error="true"]',
        )
        if (invalidEl) {
          invalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' })
          if (
            invalidEl instanceof HTMLInputElement ||
            invalidEl instanceof HTMLTextAreaElement ||
            invalidEl instanceof HTMLButtonElement
          ) {
            invalidEl.focus({ preventScroll: true })
          }
        } else {
          formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      })
    }
  }, [validationAttempt])

  const onToggleStackKey = (key: ProjectStackKey) =>
    setForm((prev) => {
      const exists = prev.stackKeys.includes(key)
      if (!exists && prev.stackKeys.length >= MAX_STACK_SELECTION) return prev
      return { ...prev, stackKeys: exists ? prev.stackKeys.filter((item) => item !== key) : [...prev.stackKeys, key] }
    })

  const onUpdateSection = (index: number, patch: Partial<AdminCaseStudySectionInput>) =>
    setSections((prev) => prev.map((item, i) => (i === index ? preserveObjectKey(item, { ...item, ...patch }) : item)))

  const onMoveSection = (index: number, direction: -1 | 1) => {
    clearErrorPrefix('stage-img-')
    setSections((prev) => normalizeStageLabels(moveArrayItem(prev, index, direction)))
  }

  const onRemoveSection = (index: number) => {
    clearErrorPrefix('stage-img-')
    setSections((prev) => normalizeStageLabels(prev.filter((_, i) => i !== index)))
    setTagDrafts({})
  }

  const onAddSection = () => {
    const nextIdx = sections.length
    setSections((prev) => normalizeStageLabels([...prev, buildEmptyStage(prev.length)]))
    setExpandedStages((prev) => ({ ...prev, [nextIdx]: true }))
  }

  const onApplyStagePreset = (preset: 'webdev' | 'marketing') => {
    const hasContent = sections.some((s) => s.text.trim().length > 0 || (s.images?.length ?? 0) > 0)
    if (
      hasContent &&
      typeof window !== 'undefined' &&
      !window.confirm('Replace current process stages and their visuals with this preset?')
    ) {
      return
    }
    clearErrorPrefix('stage-img-')
    setSections(getSectionPreset(preset))
    setTagDrafts({})
    setExpandedStages({ 0: true })
  }

  const toggleStageExpanded = (idx: number) =>
    setExpandedStages((prev) => ({
      ...prev,
      [idx]: !(prev[idx] ?? idx === 0),
    }))

  const setAllStagesExpanded = (expanded: boolean) => {
    const next: Record<number, boolean> = {}
    sections.forEach((_, idx) => {
      next[idx] = expanded
    })
    setExpandedStages(next)
  }

  const onAddDeliverable = (sectionIdx: number, rawTag: string) => {
    const tag = rawTag.trim()
    if (!tag) return
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        const current = item.deliverables ?? []
        if (current.length >= MAX_STAGE_DELIVERABLES || current.includes(tag)) return item
        return preserveObjectKey(item, { ...item, deliverables: [...current, tag] })
      }),
    )
    setTagDrafts((prev) => ({ ...prev, [sectionIdx]: '' }))
  }

  const onRemoveDeliverable = (sectionIdx: number, tagIdx: number) =>
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        return preserveObjectKey(item, {
          ...item,
          deliverables: (item.deliverables ?? []).filter((_, idx) => idx !== tagIdx),
        })
      }),
    )

  const onAddStageImage = (sectionIdx: number) =>
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        const current = item.images ?? []
        if (current.length >= 4) return item
        return preserveObjectKey(item, { ...item, images: [...current, { url: '', caption: '' }] })
      }),
    )

  const onUpdateStageImage = (sectionIdx: number, imgIdx: number, patch: Partial<ProjectGalleryImage>) =>
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        return preserveObjectKey(item, {
          ...item,
          images: (item.images ?? []).map((img, j) => (j === imgIdx ? preserveObjectKey(img, { ...img, ...patch }) : img)),
        })
      }),
    )

  const onMoveStageImage = (sectionIdx: number, imgIdx: number, direction: -1 | 1) =>
    setSections((prev) =>
      prev.map((item, i) =>
        i === sectionIdx
          ? preserveObjectKey(item, { ...item, images: moveArrayItem(item.images ?? [], imgIdx, direction) })
          : item,
      ),
    )

  const onRemoveStageImage = (sectionIdx: number, imgIdx: number) =>
    setSections((prev) =>
      prev.map((item, i) =>
        i === sectionIdx
          ? preserveObjectKey(item, { ...item, images: (item.images ?? []).filter((_, j) => j !== imgIdx) })
          : item,
      ),
    )

  const onApplyMetricPreset = (preset: ProjectMetric[]) => {
    clearErrorPrefix('metric-')
    setForm((p) => ({ ...p, metrics: preset.map((m) => ({ ...m })) }))
  }
  const onAddMetric = () => setForm((p) => ({ ...p, metrics: [...p.metrics, { label: '', value: '', detail: '' }] }))
  const onUpdateMetric = (idx: number, patch: Partial<ProjectMetric>) =>
    setForm((p) => ({
      ...p,
      metrics: p.metrics.map((m, i) => (i === idx ? preserveObjectKey(m, { ...m, ...patch }) : m)),
    }))
  const onMoveMetric = (idx: number, dir: -1 | 1) => {
    clearErrorPrefix('metric-')
    setForm((p) => ({ ...p, metrics: moveArrayItem(p.metrics, idx, dir) }))
  }
  const onRemoveMetric = (idx: number) => {
    clearErrorPrefix('metric-')
    setForm((p) => ({ ...p, metrics: p.metrics.filter((_, i) => i !== idx) }))
  }

  const onAddGalleryImage = () =>
    setForm((p) => ({ ...p, galleryImages: [...p.galleryImages, { url: '', caption: '' }] }))
  const onUpdateGalleryImage = (idx: number, patch: Partial<ProjectGalleryImage>) =>
    setForm((p) => ({
      ...p,
      galleryImages: p.galleryImages.map((g, i) => (i === idx ? preserveObjectKey(g, { ...g, ...patch }) : g)),
    }))
  const onMoveGalleryImage = (idx: number, dir: -1 | 1) => {
    clearErrorPrefix('gallery-')
    setForm((p) => ({ ...p, galleryImages: moveArrayItem(p.galleryImages, idx, dir) }))
  }
  const onRemoveGalleryImage = (idx: number) => {
    clearErrorPrefix('gallery-')
    setForm((p) => ({ ...p, galleryImages: p.galleryImages.filter((_, i) => i !== idx) }))
  }

  const isMarketing = form.category === 'Performance Marketing'
  const visibleStackGroups = getAllowedStackGroups(form.category)
  const tabErrorCounts = getProjectFormTabErrors(fieldErrors)
  const showIdentity = showAllSections || activeTab === 'identity'
  const showVisuals = showAllSections || activeTab === 'visuals'
  const showStages = showAllSections || activeTab === 'stages'
  const showOutcomes = showAllSections || activeTab === 'outcomes'
  const activeTabIndex = FORM_SECTION_TABS.findIndex((t) => t.id === activeTab)
  const prevTab = activeTabIndex > 0 ? FORM_SECTION_TABS[activeTabIndex - 1] : null
  const nextTab = activeTabIndex < FORM_SECTION_TABS.length - 1 ? FORM_SECTION_TABS[activeTabIndex + 1] : null
  const getFieldInputClass = (key: string, textarea = false) =>
    `${textarea ? ADMIN_TEXTAREA_CLASS : ADMIN_INPUT_CLASS}${
      fieldErrors[key]
        ? ' border-danger bg-danger/5 focus:border-danger focus:shadow-[0_0_0_3px_rgba(220,38,38,0.12)]'
        : ''
    }`

  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <button type="button" onClick={onCancelForm} className={ADMIN_PILL_BTN_SECONDARY}>
          <AdminIcon name="back" />
          <span>{viewMode === 'edit' ? 'Cancel & Back to Detail' : 'Cancel'}</span>
        </button>

        <span className="text-xs font-semibold text-slate">
          {viewMode === 'edit'
            ? `Editing: ${savedProjectName ?? form.name}`
            : `Creating New ${form.category} Project`}
        </span>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={onDismissNotice} />}

      {errorSummary.length > 0 && (
        <div
          role="alert"
          className="rounded-2xl border border-danger/35 bg-danger/5 p-4 text-sm text-danger sm:p-5"
        >
          <p className="font-display text-sm font-bold">
            Please fix {errorSummary.length} {errorSummary.length === 1 ? 'issue' : 'issues'} before saving:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed">
            {errorSummary.map((msg, i) => (
              <li key={`${msg}-${i}`}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <form
        ref={formRef}
        noValidate
        onSubmit={onSubmitForm}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && e.target instanceof HTMLInputElement && e.target.type !== 'submit') {
            e.preventDefault()
          }
        }}
        className={`${ADMIN_CARD_CLASS} p-4 sm:p-6 lg:p-8`}
      >
        {detailLoading ? (
          <div className="h-64 rounded-2xl bg-ice/60" aria-busy="true" />
        ) : (
          <div className="space-y-6">
            <div className="border-b border-line/70 pb-5">
              <h2 className="font-display text-xl font-bold text-navy sm:text-2xl">
                {form.id ? `Edit: ${form.name || 'Project'}` : 'Create New Project'}
              </h2>
              <p className="mt-1 text-xs text-slate">
                Navigate section-by-section using the tabs below — all changes stay preserved until you save.
              </p>
            </div>

            {/* Sticky Section Tabs Navigation */}
            <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line/80 bg-white/95 p-2.5 shadow-sm backdrop-blur-sm">
              <div role="tablist" aria-label="Project form sections" className="flex flex-wrap items-center gap-1.5">
                {FORM_SECTION_TABS.map((tab) => {
                  const isActive = !showAllSections && activeTab === tab.id
                  const errCount = tabErrorCounts[tab.id]
                  const labelText =
                    tab.id === 'stages'
                      ? `${tab.shortNum} · ${tab.label} (${sections.length})`
                      : `${tab.shortNum} · ${tab.label}`
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setShowAllSections(false)
                        setActiveTab(tab.id)
                      }}
                      className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        isActive
                          ? 'bg-navy text-white shadow-xs'
                          : 'bg-ice/70 text-slate hover:bg-soft/60 hover:text-navy'
                      }`}
                    >
                      <span>{labelText}</span>
                      {errCount > 0 && (
                        <span
                          aria-label={`${errCount} validation errors`}
                          className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[10px] font-bold text-white"
                        >
                          {errCount}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              <button
                type="button"
                aria-pressed={showAllSections}
                onClick={() => setShowAllSections((prev) => !prev)}
                className={`inline-flex min-h-10 items-center rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  showAllSections
                    ? 'border-blue bg-soft text-blue'
                    : 'border-line bg-white text-slate hover:border-navy hover:text-navy'
                }`}
              >
                {showAllSections ? 'Showing All Sections' : 'All Sections'}
              </button>
            </div>

            {/* TAB 1: Identity, Hero Text & Project Info Bar */}
            {showIdentity && (
              <div className="space-y-6" role="tabpanel" aria-label="Identity & Info">
                <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-navy">Identity &amp; Publish Status</h3>
                  <p className="mt-0.5 text-xs text-slate">
                    Pilih kategori workspace: Web Development untuk website/sistem (mendukung Live URL), atau Performance Marketing untuk kampanye &amp; metrik funnel.
                  </p>
                </div>

                <span
                  className={`inline-flex min-h-9 items-center rounded-full px-3.5 text-xs font-semibold ${getCategoryBadgeClass(form.category)}`}
                >
                  Workspace: {form.category}
                </span>
              </div>

              <AdminOptionCardGroup
                label="Publish Status"
                options={STATUS_OPTIONS}
                value={form.status}
                onChange={(status) => setForm((p) => ({ ...p, status }))}
                columns={3}
              />

              <div className="flex flex-col gap-2">
                <span className="text-xs font-semibold text-navy">Project Category</span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Select project category">
                  {CATEGORY_FILTER_TABS.map((cat) => {
                    const active = form.category === cat.value
                    return (
                      <button
                        key={cat.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setForm((p) => ({ ...p, category: cat.value }))}
                        className={`inline-flex min-h-11 items-center rounded-full border px-4 text-xs font-semibold transition ${
                          active
                            ? 'border-blue bg-soft text-blue'
                            : 'border-line bg-white text-slate hover:border-navy hover:text-navy'
                        }`}
                      >
                        {cat.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1.2fr_1fr_140px]">
                <div className="flex flex-col gap-2">
                  <label htmlFor="proj-name" className="text-xs font-semibold text-navy">
                    Project Name <span className="text-danger">*</span>
                  </label>
                  <input
                    id="proj-name"
                    required
                    aria-invalid={Boolean(fieldErrors.name)}
                    value={form.name}
                    onChange={(e) => {
                      const nextName = e.target.value
                      clearFieldError('name')
                      setForm((p) => ({
                        ...p,
                        name: nextName,
                        ...(viewMode === 'create' && !slugManual ? { slug: slugifyText(nextName) } : {}),
                      }))
                    }}
                    placeholder={isMarketing ? 'e.g. Q4 Paid Acquisition Funnel' : 'e.g. Northline Operations Portal'}
                    className={getFieldInputClass('name')}
                  />
                  {fieldErrors.name && <p className="text-xs font-medium text-danger">{fieldErrors.name}</p>}
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="proj-slug" className="text-xs font-semibold text-navy">
                      URL Slug
                    </label>
                    {viewMode === 'create' ? (
                      slugManual && (
                        <button
                          type="button"
                          onClick={() => {
                            setSlugManual(false)
                            setForm((p) => ({ ...p, slug: slugifyText(p.name) }))
                          }}
                          className="text-[11px] font-semibold text-blue hover:underline"
                        >
                          Sync from name
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSlugUnlocked((prev) => !prev)}
                        className="text-[11px] font-semibold text-blue hover:underline"
                      >
                        {slugUnlocked ? 'Lock Slug' : 'Unlock Slug'}
                      </button>
                    )}
                  </div>
                  <input
                    id="proj-slug"
                    disabled={viewMode === 'edit' && !slugUnlocked}
                    value={form.slug}
                    onChange={(e) => {
                      setSlugManual(true)
                      setForm((p) => ({ ...p, slug: e.target.value }))
                    }}
                    onBlur={() => {
                      const clean = slugifyText(form.slug)
                      if (clean) {
                        setForm((p) => ({ ...p, slug: clean }))
                      }
                    }}
                    placeholder="auto-generated-from-name"
                    className={
                      viewMode === 'edit' && !slugUnlocked
                        ? `${ADMIN_INPUT_CLASS} cursor-not-allowed bg-ice/80 text-slate`
                        : ADMIN_INPUT_CLASS
                    }
                  />
                  {viewMode === 'edit' && slugUnlocked && (
                    <span className="text-[11px] text-amber-800">
                      Changing the slug updates its public URL (/work/{form.slug || '...'}).
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-2 md:col-span-2 xl:col-span-1">
                  <label htmlFor="proj-sort" className="text-xs font-semibold text-navy">
                    Sort Order
                  </label>
                  <input
                    id="proj-sort"
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-line/60 pt-5">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="proj-scope-label" className="text-xs font-semibold text-navy">
                      Scope Pill Label
                    </label>
                    <input
                      id="proj-scope-label"
                      value={form.scopeLabel ?? ''}
                      onChange={(e) => setForm((p) => ({ ...p, scopeLabel: e.target.value || null }))}
                      placeholder={isMarketing ? 'e.g. Paid Ads & Funnel' : 'e.g. Full-Stack Web App'}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                  {!isMarketing && (
                    <div className="flex flex-col gap-2">
                      <label htmlFor="proj-live-url" className="text-xs font-semibold text-navy">
                        Live Website URL
                      </label>
                      <input
                        id="proj-live-url"
                        type="url"
                        aria-invalid={Boolean(fieldErrors.liveUrl)}
                        value={form.liveUrl ?? ''}
                        onChange={(e) => {
                          clearFieldError('liveUrl')
                          setForm((p) => ({ ...p, liveUrl: e.target.value || null }))
                        }}
                        placeholder="https://example.com"
                        className={getFieldInputClass('liveUrl')}
                      />
                      {fieldErrors.liveUrl && <p className="text-xs font-medium text-danger">{fieldErrors.liveUrl}</p>}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="proj-overview" className="text-xs font-semibold text-navy">
                    Hero Description <span className="text-danger">*</span>
                  </label>
                  <textarea
                    id="proj-overview"
                    required
                    aria-invalid={Boolean(fieldErrors.overview)}
                    rows={3}
                    value={form.overview}
                    onChange={(e) => {
                      clearFieldError('overview')
                      setForm((p) => ({ ...p, overview: e.target.value }))
                    }}
                    placeholder={
                      isMarketing
                        ? 'Concise summary of the campaign objective and audience funnel...'
                        : 'Concise summary of the product goal and key problem solved...'
                    }
                    className={getFieldInputClass('overview', true)}
                  />
                  {fieldErrors.overview && <p className="text-xs font-medium text-danger">{fieldErrors.overview}</p>}
                </div>
              </div>
            </section>

            {/* Section — Cover Visual & Card Preview (part of Tab 1 Identity & Info) */}
            <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
              <div>
                <h3 className="font-display text-base font-bold text-navy">Cover Visual &amp; Card Preview</h3>
                <p className="mt-0.5 text-xs text-slate">
                  Appears in the dark top banner on the public case study page and work card grid.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/65 bg-white px-4 py-3 text-xs text-slate">
                <span>
                  Mockup frame dipilih langsung saat upload atau melalui switcher di bawah preview <strong>Cover Visual</strong> &amp; <strong>Overview Showcase</strong> (berlaku bersamaan di halaman publik).
                </span>
                <span className="inline-flex shrink-0 rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                  Active Mockup: {getMockupChoiceLabel(form.mockupStyle ?? 'none')}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-8 xl:grid-cols-[1.25fr_0.9fr]">
                <div className="space-y-5">
                  <AdminImageField
                    id="proj-cover"
                    label="Cover Visual"
                    value={form.coverImageUrl}
                    folder="projects"
                    showUrlInput={false}
                    defaultAspect="16:10"
                    {...buildMockupFieldProps(form, (patch) => setForm((p) => ({ ...p, ...patch })))}
                    onChange={(url) => setForm((p) => ({ ...p, coverImageUrl: url }))}
                  />
                </div>

                <div className="space-y-6">
                  <div className="space-y-2.5">
                    <span className="block text-xs font-semibold text-navy">Preview Card</span>
                    <div className="rounded-2xl border border-line/70 bg-white p-4 shadow-sm">
                      <ProjectCoverThumbnail
                        imageUrl={form.coverImageUrl}
                        name={form.name || 'Project cover preview'}
                        industry={form.industry}
                        tone={form.tone}
                        mockupStyle={form.mockupStyle ?? 'none'}
                        mockupFit={form.mockupFit}
                        backdropText={form.backdropText}
                        backdropMetaLeft={form.backdropMetaLeft}
                        backdropMetaRight={form.backdropMetaRight}
                        variant="card"
                      />
                      <div className="mt-4 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeClass(form.category)}`}
                          >
                            {form.category}
                          </span>
                          <AdminStatusBadge status={form.status} />
                        </div>
                        <p className="font-display text-base font-bold text-navy">{form.name || 'Untitled Project'}</p>
                        <p className="line-clamp-2 text-xs text-slate">
                          {form.overview || 'Brief hero description will appear here.'}
                        </p>
                        <ProjectStackBadges stackKeys={form.stackKeys} className="flex flex-wrap items-center gap-1.5 pt-1" />
                        {form.metrics[0]?.label.trim() && form.metrics[0]?.value.trim() && (
                          <div className="pt-1">
                            <span className="inline-flex items-center rounded-full bg-soft/75 px-2.5 py-0.5 text-[11px] font-semibold text-blue">
                              {form.metrics[0].label}: {form.metrics[0].value}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {(!form.mockupStyle || form.mockupStyle === 'none') && (
                    <AdminOptionCardGroup
                      label="Fallback Visual Tone"
                      options={TONE_OPTIONS}
                      value={form.tone}
                      onChange={(tone) => setForm((p) => ({ ...p, tone }))}
                      columns={2}
                    />
                  )}
                </div>
              </div>
            </section>

            {/* Section — Project Info Bar (part of Tab 1 Identity & Info) */}
            <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
              <div>
                <h3 className="font-display text-base font-bold text-navy">Project Info Bar</h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="flex flex-col gap-2">
                  <label htmlFor="proj-client" className="text-xs font-semibold text-navy">
                    Client Name
                  </label>
                  <input
                    id="proj-client"
                    value={form.clientName ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, clientName: e.target.value || null }))}
                    placeholder="e.g. PT Nusantara Logistics"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="proj-industry" className="text-xs font-semibold text-navy">
                    Industry <span className="text-danger">*</span>
                  </label>
                  <input
                    id="proj-industry"
                    required
                    aria-invalid={Boolean(fieldErrors.industry)}
                    value={form.industry}
                    onChange={(e) => {
                      clearFieldError('industry')
                      setForm((p) => ({ ...p, industry: e.target.value }))
                    }}
                    placeholder="e.g. B2B Logistics"
                    className={getFieldInputClass('industry')}
                  />
                  {fieldErrors.industry && <p className="text-xs font-medium text-danger">{fieldErrors.industry}</p>}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="proj-services" className="text-xs font-semibold text-navy">
                    Services Summary <span className="text-danger">*</span>
                  </label>
                  <input
                    id="proj-services"
                    required
                    aria-invalid={Boolean(fieldErrors.services)}
                    value={form.services}
                    onChange={(e) => {
                      clearFieldError('services')
                      setForm((p) => ({ ...p, services: e.target.value }))
                    }}
                    placeholder={isMarketing ? 'Meta Ads, Google Ads, Funnel CRO' : 'Strategy, UX, Web Development'}
                    className={getFieldInputClass('services')}
                  />
                  {fieldErrors.services && <p className="text-xs font-medium text-danger">{fieldErrors.services}</p>}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="proj-timeline" className="text-xs font-semibold text-navy">
                    Timeline
                  </label>
                  <input
                    id="proj-timeline"
                    value={form.timeline ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, timeline: e.target.value || null }))}
                    placeholder="e.g. 6 Weeks · Q3 2025"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
            </section>
          </div>
        )}

            {/* TAB 2: Overview & Stack */}
            {showVisuals && (
              <div className="space-y-6" role="tabpanel" aria-label="Overview & Stack">
                {/* Section — Overview Section & Stack */}
                <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
              <div className="space-y-1.5">
                <span className="inline-flex rounded-full bg-soft px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-blue uppercase">
                  01 / OVERVIEW
                </span>
                <h3 className="font-display text-base font-bold text-navy">Overview Section</h3>
                <p className="text-xs text-slate">
                  Overview headline, wide showcase visual, and tools/platforms shown right after the Info Bar.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-col gap-2">
                  <label htmlFor="proj-overview-title" className="text-xs font-semibold text-navy">
                    Overview Headline
                  </label>
                  <input
                    id="proj-overview-title"
                    value={form.overviewTitle ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, overviewTitle: e.target.value || null }))}
                    placeholder={
                      isMarketing
                        ? 'e.g. Scaling qualified pipeline while cutting acquisition costs.'
                        : 'e.g. Built so teams can work without scattered spreadsheets.'
                    }
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div className="space-y-3">
                  <AdminImageField
                    id="proj-overview-image"
                    label="Overview Showcase Image"
                    value={form.overviewImageUrl ?? null}
                    folder="projects"
                    showUrlInput={false}
                    defaultAspect="16:9"
                    {...buildMockupFieldProps(form, (patch) => setForm((p) => ({ ...p, ...patch })))}
                    onChange={(url) => setForm((p) => ({ ...p, overviewImageUrl: url }))}
                  />
                  <p className="text-[11px] text-slate">
                    Displayed in the Overview Section. Falls back to Cover Visual if left blank.
                  </p>
                  {(form.overviewImageUrl || form.coverImageUrl) && (
                    <div className="space-y-1.5 pt-1">
                      <span className="block text-[11px] font-semibold text-navy">
                        Public 01 / OVERVIEW Live Preview ({form.mockupStyle ?? 'none'})
                      </span>
                      <div className="aspect-[16/9] w-full max-w-xl overflow-hidden rounded-2xl border border-line/60 bg-ice shadow-xs">
                        <ProjectMockupFrame
                          imageUrl={(form.overviewImageUrl || form.coverImageUrl)!}
                          alt={`${form.name || 'Project'} overview preview`}
                          style={form.mockupStyle ?? 'none'}
                          projectName={form.name || 'Project'}
                          mockupFit={form.mockupFit}
                          backdropText={form.backdropText}
                          backdropMetaLeft={form.backdropMetaLeft}
                          backdropMetaRight={form.backdropMetaRight}
                          variant="overview"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-5 border-t border-line/60 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-display text-sm font-bold text-navy">
                        {isMarketing ? 'Advertising & Analytics Platforms' : 'Tech Stack'}
                      </h4>
                      <p className="text-xs text-slate">
                        {isMarketing
                          ? `Select up to ${MAX_STACK_SELECTION} paid media channels, tracking tools, and analytics platforms used in this campaign.`
                          : `Select up to ${MAX_STACK_SELECTION} languages, frameworks, infrastructure, and design tools used to build this project.`}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex min-h-9 items-center rounded-full bg-soft px-3.5 text-xs font-semibold text-blue">
                        {form.stackKeys.length} / {MAX_STACK_SELECTION} selected
                      </span>
                      {form.stackKeys.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, stackKeys: [] }))}
                          className={ADMIN_PILL_BTN_SECONDARY}
                        >
                          Clear all
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-5">
                    {visibleStackGroups.map((group) => {
                      const groupItems = STACK_ITEMS.filter((item) => item.group === group)
                      return (
                        <div key={group} className="space-y-2.5">
                          <h5 className="text-xs font-semibold tracking-wider text-slate uppercase">
                            {STACK_GROUP_LABELS[group]}
                          </h5>
                          <div className="flex flex-wrap gap-2.5">
                            {groupItems.map((item) => {
                              const selected = form.stackKeys.includes(item.key)
                              const reachedLimit = !selected && form.stackKeys.length >= MAX_STACK_SELECTION
                              return (
                                <button
                                  key={item.key}
                                  type="button"
                                  aria-pressed={selected}
                                  disabled={reachedLimit}
                                  onClick={() => onToggleStackKey(item.key)}
                                  className={`inline-flex min-h-11 max-w-full min-w-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                                    selected
                                      ? 'border-blue bg-soft/45 text-navy ring-1 ring-blue/30'
                                      : reachedLimit
                                        ? 'cursor-not-allowed border-line/60 bg-white/70 text-navy opacity-45'
                                        : 'border-line/80 bg-white text-navy hover:border-blue/40 hover:bg-ice/60'
                                  }`}
                                >
                                  <StackLogoBadge
                                    stackKey={item.key}
                                    variant="pill"
                                    className="min-w-0 !border-0 !bg-transparent !p-0"
                                  />
                                  {selected && (
                                    <span
                                      aria-hidden="true"
                                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue text-[10px] font-bold text-white"
                                    >
                                      ✓
                                    </span>
                                  )}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

            {/* TAB 3: 02 / PROCESS & Collapsible Stages */}
            {showStages && (
              <div role="tabpanel" aria-label="Process Stages">
                <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-navy">02 / PROCESS &amp; Stages</h3>
                      <p className="mt-0.5 text-xs text-slate">
                        Configure client-friendly stages (`03`–`06`), deliverables pills (Option 2), and 0–4 visuals per stage.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {sections.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setAllStagesExpanded(true)}
                            className={ADMIN_PILL_BTN_SECONDARY}
                          >
                            Expand All
                          </button>
                          <button
                            type="button"
                            onClick={() => setAllStagesExpanded(false)}
                            className={ADMIN_PILL_BTN_SECONDARY}
                          >
                            Collapse All
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => onApplyStagePreset(isMarketing ? 'marketing' : 'webdev')}
                        className={ADMIN_PILL_BTN_SECONDARY}
                      >
                        {isMarketing ? 'Reset to Marketing Stages' : 'Reset to Web Dev Stages'}
                      </button>
                      <button type="button" onClick={onAddSection} className={ADMIN_PILL_BTN_SECONDARY}>
                        + Add Stage
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {sections.map((section, idx) => {
                      const stageNum = String(idx + 3).padStart(2, '0')
                      const stageTag = getStageCategoryTag(section.sectionLabel)
                      const stageHeading = section.heading.trim() || `Additional Step ${stageNum}`
                      const stageDeliverables = section.deliverables ?? []
                      const stageImages = section.images ?? []
                      const draftTag = tagDrafts[idx] ?? ''
                      const stageErrCount = Object.keys(fieldErrors).filter(
                        (k) =>
                          k === `stage-heading-${idx}` ||
                          k === `stage-text-${idx}` ||
                          k.startsWith(`stage-img-${idx}-`),
                      ).length
                      const isExpanded = (expandedStages[idx] ?? idx === 0) || stageErrCount > 0

                      return (
                        <div
                          key={getStableObjectKey(section, 'stage')}
                          className={`rounded-2xl border p-4 sm:p-5 ${
                            stageErrCount > 0 ? 'border-danger/55 bg-danger/5' : 'border-line/50 bg-ice/65'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              aria-controls={`stage-panel-${idx}`}
                              onClick={() => toggleStageExpanded(idx)}
                              className="flex min-h-11 flex-1 flex-wrap items-center gap-2 text-left"
                            >
                              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-soft px-2 font-display text-xs font-bold text-blue">
                                {stageNum}
                              </span>
                              <span className="font-display text-sm font-bold text-navy">{stageHeading}</span>
                              <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-slate uppercase">
                                {stageTag}
                              </span>
                              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate">
                                {stageDeliverables.length} deliverables · {stageImages.length}{' '}
                                {stageImages.length === 1 ? 'image' : 'images'}
                              </span>
                              {stageErrCount > 0 && (
                                <span className="inline-flex rounded-full bg-danger px-2.5 py-0.5 text-[10px] font-bold text-white">
                                  {stageErrCount} {stageErrCount === 1 ? 'error' : 'errors'}
                                </span>
                              )}
                            </button>

                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                aria-controls={`stage-panel-${idx}`}
                                onClick={() => toggleStageExpanded(idx)}
                                className="inline-flex min-h-10 items-center rounded-full border border-line bg-white px-3.5 text-[11px] font-semibold text-navy transition hover:border-blue hover:text-blue"
                              >
                                {isExpanded ? 'Collapse ▴' : 'Expand ▾'}
                              </button>
                              <ArrayOrderToolbar
                                index={idx}
                                length={sections.length}
                                label={`stage ${stageNum}`}
                                onMoveUp={() => onMoveSection(idx, -1)}
                                onMoveDown={() => onMoveSection(idx, 1)}
                                onRemove={() => onRemoveSection(idx)}
                              />
                            </div>
                          </div>

                          {isExpanded && (
                            <div id={`stage-panel-${idx}`} className="mt-4 space-y-4 border-t border-line/50 pt-4">

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`stage-heading-${idx}`} className="text-[11px] font-semibold text-navy">
                          Stage Heading <span className="text-danger">*</span>
                        </label>
                        <input
                          id={`stage-heading-${idx}`}
                          required
                          aria-invalid={Boolean(fieldErrors[`stage-heading-${idx}`])}
                          value={section.heading}
                          onChange={(e) => {
                            clearFieldError(`stage-heading-${idx}`)
                            onUpdateSection(idx, { heading: e.target.value })
                          }}
                          placeholder="e.g. UI & UX Design"
                          className={getFieldInputClass(`stage-heading-${idx}`)}
                        />
                        {fieldErrors[`stage-heading-${idx}`] && (
                          <p className="text-xs font-medium text-danger">{fieldErrors[`stage-heading-${idx}`]}</p>
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`stage-summary-${idx}`} className="text-[11px] font-semibold text-navy">
                          Short Summary (02 / PROCESS Card)
                        </label>
                        <input
                          id={`stage-summary-${idx}`}
                          value={section.shortSummary ?? ''}
                          onChange={(e) => onUpdateSection(idx, { shortSummary: e.target.value || null })}
                          placeholder="e.g. Clean flows & modern layout"
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`stage-desc-${idx}`} className="text-[11px] font-semibold text-navy">
                          Stage Description <span className="text-danger">*</span>
                        </label>
                        <textarea
                          id={`stage-desc-${idx}`}
                          rows={3}
                          required
                          aria-invalid={Boolean(fieldErrors[`stage-text-${idx}`])}
                          value={section.text}
                          onChange={(e) => {
                            clearFieldError(`stage-text-${idx}`)
                            onUpdateSection(idx, { text: e.target.value })
                          }}
                          placeholder="Client-friendly explanation of this stage..."
                          className={getFieldInputClass(`stage-text-${idx}`, true)}
                        />
                        {fieldErrors[`stage-text-${idx}`] && (
                          <p className="text-xs font-medium text-danger">{fieldErrors[`stage-text-${idx}`]}</p>
                        )}
                      </div>

                      {/* Deliverables Pills — Option 2 (Max 3) */}
                      <div className="space-y-2.5 rounded-2xl border border-line/60 bg-white p-3.5 sm:p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label htmlFor={`stage-tag-input-${idx}`} className="text-xs font-semibold text-navy">
                            Deliverables Pills (Option 2)
                          </label>
                          <span className="text-[11px] text-slate">
                            {stageDeliverables.length} / {MAX_STAGE_DELIVERABLES}
                          </span>
                        </div>

                        <div className="flex flex-nowrap items-center gap-2">
                          <input
                            id={`stage-tag-input-${idx}`}
                            disabled={stageDeliverables.length >= MAX_STAGE_DELIVERABLES}
                            value={draftTag}
                            onChange={(e) => setTagDrafts((prev) => ({ ...prev, [idx]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                onAddDeliverable(idx, draftTag)
                              }
                            }}
                            placeholder={
                              stageDeliverables.length >= MAX_STAGE_DELIVERABLES
                                ? 'Max 3 deliverables reached'
                                : 'Add deliverable tag (e.g. Wireframes) and press Enter'
                            }
                            className={`${ADMIN_INPUT_CLASS} min-w-0 flex-1`}
                          />
                          <button
                            type="button"
                            disabled={!draftTag.trim() || stageDeliverables.length >= MAX_STAGE_DELIVERABLES}
                            onClick={() => onAddDeliverable(idx, draftTag)}
                            className={`${ADMIN_PILL_BTN_SECONDARY} shrink-0 whitespace-nowrap disabled:opacity-40`}
                          >
                            Add Tag
                          </button>
                        </div>

                        {stageDeliverables.length > 0 && (
                          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pt-1 pb-1">
                            {stageDeliverables.map((tag, tagIdx) => (
                              <span
                                key={`${tag}-${tagIdx}`}
                                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-ice/80 py-1 pr-1.5 pl-3 text-xs font-medium text-navy"
                              >
                                <span>{tag}</span>
                                <button
                                  type="button"
                                  onClick={() => onRemoveDeliverable(idx, tagIdx)}
                                  aria-label={`Remove deliverable ${tag}`}
                                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate hover:bg-white hover:text-danger"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Stage Visuals (0–4 Images) */}
                      <div className="space-y-3 rounded-2xl border border-line/60 bg-white p-3.5 sm:p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-navy">
                            Stage Visuals ({stageImages.length} / 4)
                          </span>
                          <button
                            type="button"
                            disabled={stageImages.length >= 4}
                            onClick={() => onAddStageImage(idx)}
                            className={`${ADMIN_PILL_BTN_SECONDARY} disabled:opacity-40`}
                          >
                            + Add Visual
                          </button>
                        </div>

                        {stageImages.length === 0 ? (
                          <p className="rounded-xl border border-dashed border-line bg-ice/45 p-4 text-xs text-slate">
                            Text-only stage (0 visuals). Add 1 to 4 visuals to display a responsive gallery grid.
                          </p>
                        ) : (
                          <div className="space-y-3">
                            {stageImages.map((img, imgIdx) => {
                              const imgErrKey = `stage-img-${idx}-${imgIdx}`
                              const hasImgErr = Boolean(fieldErrors[imgErrKey])
                              return (
                                <div
                                  key={getStableObjectKey(img, 'stage-img')}
                                  data-field-error={hasImgErr ? 'true' : undefined}
                                  className={`space-y-3 rounded-xl border p-4 ${
                                    hasImgErr ? 'border-danger bg-danger/5' : 'border-line/60 bg-ice/50'
                                  }`}
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex h-7 items-center rounded-full bg-soft px-3 font-display text-xs font-bold text-blue">
                                      Visual {String(imgIdx + 1).padStart(2, '0')}
                                    </span>
                                    <ArrayOrderToolbar
                                      index={imgIdx}
                                      length={stageImages.length}
                                      label={`stage ${idx + 1} visual ${imgIdx + 1}`}
                                      onMoveUp={() => onMoveStageImage(idx, imgIdx, -1)}
                                      onMoveDown={() => onMoveStageImage(idx, imgIdx, 1)}
                                      onRemove={() => {
                                        clearFieldError(imgErrKey)
                                        onRemoveStageImage(idx, imgIdx)
                                      }}
                                    />
                                  </div>

                                  <AdminImageField
                                    id={`proj-stage-${idx}-img-${imgIdx}`}
                                    label="Stage Screenshot / Creative"
                                    value={img.url || null}
                                    folder="projects"
                                    showUrlInput={false}
                                    defaultAspect="4:3"
                                    {...buildMockupFieldProps(
                                      img,
                                      (patch) => onUpdateStageImage(idx, imgIdx, patch),
                                      'none',
                                    )}
                                    onChange={(url) => {
                                      clearFieldError(imgErrKey)
                                      onUpdateStageImage(idx, imgIdx, { url: url ?? '' })
                                    }}
                                  />
                                  {hasImgErr && <p className="text-xs font-medium text-danger">{fieldErrors[imgErrKey]}</p>}

                                  <div className="flex flex-col gap-1.5">
                                    <label
                                      htmlFor={`proj-stage-${idx}-caption-${imgIdx}`}
                                      className="text-[11px] font-semibold text-navy"
                                    >
                                      Caption (Optional)
                                    </label>
                                    <input
                                      id={`proj-stage-${idx}-caption-${imgIdx}`}
                                      value={img.caption ?? ''}
                                      onChange={(e) => onUpdateStageImage(idx, imgIdx, { caption: e.target.value })}
                                      placeholder="Brief caption describing this visual"
                                      className={ADMIN_INPUT_CLASS}
                                    />
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>

                      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs font-medium text-navy">
                        <input
                          type="checkbox"
                          checked={section.isNotice}
                          onChange={(e) => onUpdateSection(idx, { isNotice: e.target.checked })}
                          className="h-4 w-4 accent-blue"
                        />
                        Highlight as callout / notice box (`bg-soft`)
                      </label>
                            </div>
                          )}
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        )}

            {/* TAB 4: Outcomes & Legacy Gallery */}
            {showOutcomes && (
              <div className="space-y-6" role="tabpanel" aria-label="Outcomes & Gallery">
                <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-navy">Measured Impact (Key Outcomes)</h3>
                  <p className="mt-0.5 text-xs text-slate">
                    Quantifiable result cards highlighted on the public case study page and project card preview.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {form.metrics.length === 0 && (
                    <button
                      type="button"
                      onClick={() => onApplyMetricPreset(isMarketing ? MARKETING_METRIC_PRESET : WEB_DEV_METRIC_PRESET)}
                      className={ADMIN_PILL_BTN_SECONDARY}
                    >
                      {isMarketing ? 'Load Marketing Preset' : 'Load Web Dev Preset'}
                    </button>
                  )}
                  <button type="button" onClick={onAddMetric} className={ADMIN_PILL_BTN_SECONDARY}>
                    + Add Metric
                  </button>
                </div>
              </div>

              {form.metrics.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-line bg-white/75 p-5 text-xs text-slate">
                  {isMarketing
                    ? 'No metrics added yet. Add custom campaign outcomes or load the Marketing preset above.'
                    : 'No metrics added yet. Add custom performance outcomes or load the Web Dev preset above.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {form.metrics.map((metric, idx) => (
                    <div
                      key={getStableObjectKey(metric, 'metric')}
                      className="space-y-3 rounded-2xl border border-line/50 bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex h-7 items-center rounded-full bg-soft px-3 font-display text-xs font-bold text-blue">
                          Metric {String(idx + 1).padStart(2, '0')}
                        </span>
                        <ArrayOrderToolbar
                          index={idx}
                          length={form.metrics.length}
                          label={`metric ${idx + 1}`}
                          onMoveUp={() => onMoveMetric(idx, -1)}
                          onMoveDown={() => onMoveMetric(idx, 1)}
                          onRemove={() => onRemoveMetric(idx)}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="flex flex-col gap-1">
                          <input
                            aria-label={`Metric ${idx + 1} Label`}
                            aria-invalid={Boolean(fieldErrors[`metric-label-${idx}`])}
                            value={metric.label}
                            onChange={(e) => {
                              clearFieldError(`metric-label-${idx}`)
                              onUpdateMetric(idx, { label: e.target.value })
                            }}
                            placeholder={isMarketing ? 'Label (e.g. Target ROAS)' : 'Label (e.g. Lighthouse Score)'}
                            className={getFieldInputClass(`metric-label-${idx}`)}
                          />
                          {fieldErrors[`metric-label-${idx}`] && (
                            <p className="text-xs font-medium text-danger">{fieldErrors[`metric-label-${idx}`]}</p>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <input
                            aria-label={`Metric ${idx + 1} Value`}
                            aria-invalid={Boolean(fieldErrors[`metric-value-${idx}`])}
                            value={metric.value}
                            onChange={(e) => {
                              clearFieldError(`metric-value-${idx}`)
                              onUpdateMetric(idx, { value: e.target.value })
                            }}
                            placeholder={isMarketing ? 'Value (e.g. 4.2x)' : 'Value (e.g. 99/100)'}
                            className={getFieldInputClass(`metric-value-${idx}`)}
                          />
                          {fieldErrors[`metric-value-${idx}`] && (
                            <p className="text-xs font-medium text-danger">{fieldErrors[`metric-value-${idx}`]}</p>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          <input
                            aria-label={`Metric ${idx + 1} Detail`}
                            value={metric.detail ?? ''}
                            onChange={(e) => onUpdateMetric(idx, { detail: e.target.value })}
                            placeholder="Detail (optional)"
                            className={ADMIN_INPUT_CLASS}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Additional Legacy Gallery */}
            {form.galleryImages.length > 0 && (
              <div className="space-y-4 border-t border-line/70 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-navy">Additional Legacy Gallery (Optional)</h3>
                    <p className="text-xs text-slate">
                      Fallback flat gallery shown on older projects that have no per-stage visuals.
                    </p>
                  </div>
                  <button type="button" onClick={onAddGalleryImage} className={ADMIN_PILL_BTN_SECONDARY}>
                    + Add Legacy Image
                  </button>
                </div>

                <div className="space-y-4">
                  {form.galleryImages.map((img, idx) => (
                    <div
                      key={getStableObjectKey(img, 'gallery')}
                      data-field-error={fieldErrors[`gallery-${idx}`] ? 'true' : undefined}
                      className={`space-y-4 rounded-2xl border p-5 ${
                        fieldErrors[`gallery-${idx}`] ? 'border-danger bg-danger/5' : 'border-line/50 bg-ice/60'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex h-7 items-center rounded-full bg-soft px-3 font-display text-xs font-bold text-blue">
                          Legacy Image {String(idx + 1).padStart(2, '0')}
                        </span>
                        <ArrayOrderToolbar
                          index={idx}
                          length={form.galleryImages.length}
                          label={`legacy image ${idx + 1}`}
                          onMoveUp={() => onMoveGalleryImage(idx, -1)}
                          onMoveDown={() => onMoveGalleryImage(idx, 1)}
                          onRemove={() => onRemoveGalleryImage(idx)}
                        />
                      </div>

                      <AdminImageField
                        id={`proj-gallery-${idx}`}
                        label="Legacy Gallery Screenshot / Creative"
                        value={img.url || null}
                        folder="projects"
                        showUrlInput={false}
                        {...buildMockupFieldProps(img, (patch) => onUpdateGalleryImage(idx, patch), 'none')}
                        onChange={(url) => {
                          clearFieldError(`gallery-${idx}`)
                          onUpdateGalleryImage(idx, { url: url ?? '' })
                        }}
                      />
                      {fieldErrors[`gallery-${idx}`] && (
                        <p className="text-xs font-medium text-danger">{fieldErrors[`gallery-${idx}`]}</p>
                      )}

                      <div className="flex flex-col gap-2">
                        <label htmlFor={`proj-gallery-caption-${idx}`} className="text-xs font-semibold text-navy">
                          Caption (Optional)
                        </label>
                        <input
                          id={`proj-gallery-caption-${idx}`}
                          value={img.caption ?? ''}
                          onChange={(e) => onUpdateGalleryImage(idx, { caption: e.target.value })}
                          placeholder="Brief caption describing what this screen or creative shows"
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
              </div>
            )}

            {/* Persistent Bottom Sticky Action Bar */}
            <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white/95 p-4 shadow-lg backdrop-blur-sm">
              <button type="button" onClick={onCancelForm} className={ADMIN_PILL_BTN_SECONDARY}>
                Cancel
              </button>

              {!showAllSections && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={!prevTab}
                    onClick={() => prevTab && setActiveTab(prevTab.id)}
                    className={`${ADMIN_PILL_BTN_SECONDARY} disabled:opacity-40`}
                  >
                    ← Prev
                  </button>
                  <span className="px-1.5 text-xs font-semibold text-slate tabular-nums">
                    {activeTabIndex + 1} / {FORM_SECTION_TABS.length}
                  </span>
                  <button
                    type="button"
                    disabled={!nextTab}
                    onClick={() => nextTab && setActiveTab(nextTab.id)}
                    className={`${ADMIN_PILL_BTN_SECONDARY} disabled:opacity-40`}
                  >
                    Next →
                  </button>
                </div>
              )}

              <button type="submit" disabled={saving} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 px-7`}>
                <span>{saving ? 'Saving Project...' : 'Review & Save'}</span>
                <ArrowIcon />
              </button>
            </div>
          </div>
        )}
      </form>

      <AdminUnsavedChangesDialog
        open={unsavedDialogOpen}
        onKeepEditing={onKeepEditing}
        onDiscard={onDiscardChanges}
      />

      {pendingSave && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/45 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) onCancelPendingSave()
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-save-title"
            className={`${ADMIN_CARD_CLASS} w-full max-w-md space-y-5 p-6 shadow-2xl sm:p-7`}
          >
            <div className="space-y-2">
              <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                {pendingSave.payload.id ? 'Confirm Update' : 'Confirm New Project'}
              </span>
              <h2 id="confirm-save-title" className="font-display text-xl font-bold text-navy">
                Save changes to database?
              </h2>
              <p className="text-xs leading-relaxed text-slate">
                All required fields are valid. Review the project summary below before saving.
              </p>
            </div>

            <dl className="grid grid-cols-1 gap-2 rounded-2xl bg-ice/70 p-4 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-slate">Project Name</dt>
                <dd className="font-semibold text-navy">{pendingSave.payload.name}</dd>
              </div>
              <div>
                <dt className="text-slate">Workspace</dt>
                <dd className="font-semibold text-navy">{pendingSave.payload.category}</dd>
              </div>
              <div>
                <dt className="text-slate">Publish Status</dt>
                <dd className="font-semibold capitalize text-navy">{pendingSave.payload.status}</dd>
              </div>
              <div>
                <dt className="text-slate">URL Slug</dt>
                <dd className="font-mono text-navy">/work/{pendingSave.payload.slug}</dd>
              </div>
              <div>
                <dt className="text-slate">Process Stages</dt>
                <dd className="font-semibold text-navy">{pendingSave.sections.length}</dd>
              </div>
              <div>
                <dt className="text-slate">Measured Impact</dt>
                <dd className="font-semibold text-navy">{pendingSave.payload.metrics.length} metrics</dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line/60 pt-4">
              <button
                type="button"
                disabled={saving}
                onClick={onCancelPendingSave}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void onConfirmSave()}
                className={ADMIN_PILL_BTN_PRIMARY}
              >
                {saving ? 'Saving...' : 'Confirm & Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
