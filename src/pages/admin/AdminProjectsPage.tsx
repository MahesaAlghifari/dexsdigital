import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { usePageMeta } from '@/hooks/usePageMeta'
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard'
import {
  deleteProject,
  duplicateProject,
  getAdminProjectDetail,
  listAllProjects,
  saveProject,
  updateProjectStatus,
} from '@/services/adminService'
import type {
  AdminCaseStudySectionInput,
  AdminProject,
  AdminProjectInput,
  ProjectCategory,
  PublishStatus,
} from '@/types'
import { ProjectDetailView } from '@/components/admin/projects/ProjectDetailView'
import {
  type CategoryFilterTab,
  categoryToQueryParam,
  cloneSections,
  emptyProjectInput,
  getDefaultSectionsForCategory,
  type NoticeState,
  type PendingSaveState,
  type ProjectFormErrors,
  projectToForm,
  queryParamToCategory,
  validateAndBuildProjectSave,
  type ViewMode,
} from '@/components/admin/projects/projectFormHelpers'
import { ProjectFormView } from '@/components/admin/projects/ProjectFormView'
import { ProjectListView } from '@/components/admin/projects/ProjectListView'

export default function AdminProjectsPage() {
  usePageMeta('Projects | Admin | Dexs Digital', undefined, { noIndex: true })
  const [searchParams, setSearchParams] = useSearchParams()

  const idParam = searchParams.get('id')
  const modeParam = searchParams.get('mode')
  const categoryParam = searchParams.get('category')
  const tabParam = searchParams.get('tab')

  const categoryTab: CategoryFilterTab = queryParamToCategory(tabParam)
  const initialNewCategory: ProjectCategory = queryParamToCategory(categoryParam)

  const [projects, setProjects] = useState<AdminProject[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | PublishStatus>('all')
  const [savedDetail, setSavedDetail] = useState<{
    project: AdminProject
    sections: AdminCaseStudySectionInput[]
  } | null>(null)
  const [form, setForm] = useState<AdminProjectInput>(() => emptyProjectInput(1, initialNewCategory))
  const [sections, setSections] = useState<AdminCaseStudySectionInput[]>(() =>
    getDefaultSectionsForCategory(initialNewCategory),
  )
  const [baselineSnapshot, setBaselineSnapshot] = useState('')
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [notice, setNotice] = useState<NoticeState>(null)
  const [fieldErrors, setFieldErrors] = useState<ProjectFormErrors>({})
  const [errorSummary, setErrorSummary] = useState<string[]>([])
  const [validationAttempt, setValidationAttempt] = useState(0)
  const [pendingSave, setPendingSave] = useState<PendingSaveState | null>(null)

  const projectsCountRef = useRef(0)
  const createRouteInitRef = useRef<string | null>(null)
  projectsCountRef.current = projects.length

  async function refreshList() {
    setLoading(true)
    try {
      const list = await listAllProjects()
      setProjects(list)
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load projects.' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refreshList()
  }, [])

  const matchedProject = idParam ? projects.find((p) => p.id === idParam) ?? null : null
  const viewMode: ViewMode =
    modeParam === 'new' && !idParam
      ? 'create'
      : matchedProject
        ? modeParam === 'edit'
          ? 'edit'
          : 'detail'
        : 'list'

  const isDirty =
    (viewMode === 'edit' || viewMode === 'create') &&
    !detailLoading &&
    baselineSnapshot !== '' &&
    JSON.stringify({ form, sections }) !== baselineSnapshot

  const unsavedGuard = useUnsavedChangesGuard(isDirty)

  useEffect(() => {
    if (!loading && idParam && !matchedProject) {
      setSearchParams(tabParam ? { tab: tabParam } : {}, { replace: true })
    }
  }, [loading, idParam, matchedProject, tabParam, setSearchParams])

  useEffect(() => {
    if (!idParam || !matchedProject) {
      if (modeParam === 'new') {
        const targetCategory = queryParamToCategory(categoryParam)
        const createKey = `new:${categoryToQueryParam(targetCategory)}`
        if (createRouteInitRef.current !== createKey) {
          createRouteInitRef.current = createKey
          const freshForm = emptyProjectInput(projectsCountRef.current + 1, targetCategory)
          const freshSections = getDefaultSectionsForCategory(targetCategory)
          setSavedDetail(null)
          setForm(freshForm)
          setSections(freshSections)
          setBaselineSnapshot(JSON.stringify({ form: freshForm, sections: freshSections }))
        }
      } else {
        createRouteInitRef.current = null
        setBaselineSnapshot('')
      }
      return
    }

    createRouteInitRef.current = null
    let active = true
    setDetailLoading(true)
    getAdminProjectDetail(matchedProject.id)
      .then((detail) => {
        if (!active) return
        const nextForm = projectToForm(detail.project)
        const nextSections = cloneSections(detail.sections)
        setSavedDetail(detail)
        setForm(nextForm)
        setSections(nextSections)
        setBaselineSnapshot(JSON.stringify({ form: nextForm, sections: nextSections }))
      })
      .catch((err) => {
        if (active) {
          setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to load project details.' })
        }
      })
      .finally(() => {
        if (active) setDetailLoading(false)
      })

    return () => {
      active = false
    }
  }, [idParam, modeParam, categoryParam, matchedProject])

  useEffect(() => {
    if (!loading && viewMode === 'create' && !isDirty && projects.length > 0) {
      const nextSort = projects.length + 1
      if (form.sortOrder !== nextSort) {
        const updatedForm = { ...form, sortOrder: nextSort }
        setForm(updatedForm)
        setBaselineSnapshot(JSON.stringify({ form: updatedForm, sections }))
      }
    }
  }, [loading, viewMode, isDirty, projects.length, form, sections])

  useEffect(() => {
    if (!pendingSave) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) setPendingSave(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pendingSave, saving])

  function clearValidationState() {
    setFieldErrors({})
    setErrorSummary([])
    setValidationAttempt(0)
  }

  function clearFieldError(key: string) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev
      const copy = { ...prev }
      delete copy[key]
      return copy
    })
  }

  function clearErrorPrefix(prefix: string) {
    setFieldErrors((prev) => {
      const next: Record<string, string> = {}
      let changed = false
      for (const [k, v] of Object.entries(prev)) {
        if (k.startsWith(prefix)) changed = true
        else next[k] = v
      }
      return changed ? next : prev
    })
  }

  function openNew(targetCategory: ProjectCategory = 'Web Development') {
    setNotice(null)
    clearValidationState()
    const categoryQuery = categoryToQueryParam(targetCategory)
    createRouteInitRef.current = `new:${categoryQuery}`
    const freshForm = emptyProjectInput(projectsCountRef.current + 1, targetCategory)
    const freshSections = getDefaultSectionsForCategory(targetCategory)
    setSavedDetail(null)
    setForm(freshForm)
    setSections(freshSections)
    setBaselineSnapshot(JSON.stringify({ form: freshForm, sections: freshSections }))
    setSearchParams({ mode: 'new', category: categoryQuery })
  }

  function openEdit(id: string) {
    setNotice(null)
    clearValidationState()
    if (savedDetail && savedDetail.project.id === id) {
      const nextForm = projectToForm(savedDetail.project)
      const nextSections = cloneSections(savedDetail.sections)
      setForm(nextForm)
      setSections(nextSections)
      setBaselineSnapshot(JSON.stringify({ form: nextForm, sections: nextSections }))
    }
    setSearchParams({ id, mode: 'edit' })
  }

  function handleCancelForm() {
    unsavedGuard.confirmOrRun(() => {
      setNotice(null)
      clearValidationState()
      if (viewMode === 'edit' && savedDetail) {
        const nextForm = projectToForm(savedDetail.project)
        const nextSections = cloneSections(savedDetail.sections)
        setForm(nextForm)
        setSections(nextSections)
        setBaselineSnapshot(JSON.stringify({ form: nextForm, sections: nextSections }))
        setSearchParams({ id: savedDetail.project.id })
      } else {
        const returnTab = categoryToQueryParam(form.category)
        const freshForm = emptyProjectInput(projects.length + 1, form.category)
        const freshSections = getDefaultSectionsForCategory(form.category)
        setForm(freshForm)
        setSections(freshSections)
        setBaselineSnapshot('')
        setSearchParams({ tab: returnTab })
      }
    })
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)
    const result = validateAndBuildProjectSave(form, sections)
    if (!result.pendingSave) {
      setFieldErrors(result.errors)
      setErrorSummary(result.summary)
      setValidationAttempt((n) => n + 1)
      setNotice({
        type: 'error',
        message: `Cannot save yet: ${result.summary.length} validation ${
          result.summary.length === 1 ? 'issue needs' : 'issues need'
        } attention below.`,
      })
      return
    }
    clearValidationState()
    setPendingSave(result.pendingSave)
  }

  async function executeConfirmedSave() {
    if (!pendingSave || saving) return
    setSaving(true)
    setNotice(null)
    try {
      const saved = await saveProject(pendingSave.payload, pendingSave.sections)
      const [list, freshDetail] = await Promise.all([listAllProjects(), getAdminProjectDetail(saved.id)])
      const nextForm = projectToForm(freshDetail.project)
      const nextSections = cloneSections(freshDetail.sections)
      setProjects(list)
      setSavedDetail(freshDetail)
      setForm(nextForm)
      setSections(nextSections)
      clearValidationState()
      setPendingSave(null)
      setBaselineSnapshot(JSON.stringify({ form: nextForm, sections: nextSections }))
      setNotice({ type: 'success', message: `Saved "${saved.name}".` })
      unsavedGuard.runWithoutGuard(() => setSearchParams({ id: saved.id }))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to save project.' })
      setPendingSave(null)
    } finally {
      setSaving(false)
    }
  }

  async function handleToggleStatus(project: AdminProject) {
    const nextStatus: PublishStatus = project.status === 'published' ? 'draft' : 'published'
    setActionBusy(true)
    setNotice(null)
    try {
      const updated = await updateProjectStatus(project.id, nextStatus)
      const list = await listAllProjects()
      setProjects(list)
      setSavedDetail((prev) => (prev && prev.project.id === updated.id ? { ...prev, project: updated } : prev))
      setNotice({ type: 'success', message: `"${updated.name}" moved to ${updated.status}.` })
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to update status.' })
    } finally {
      setActionBusy(false)
    }
  }

  async function handleDuplicate(projectId: string) {
    setActionBusy(true)
    setNotice(null)
    try {
      const copy = await duplicateProject(projectId)
      const list = await listAllProjects()
      setProjects(list)
      setNotice({ type: 'success', message: `Duplicated as "${copy.name}" (draft).` })
      setSearchParams({ id: copy.id })
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to duplicate project.' })
    } finally {
      setActionBusy(false)
    }
  }

  async function handleDelete(projectId: string, projectName: string, projectCategory: ProjectCategory) {
    setNotice(null)
    try {
      await deleteProject(projectId)
      const list = await listAllProjects()
      setProjects(list)
      setSavedDetail(null)
      setBaselineSnapshot('')
      setNotice({ type: 'success', message: `Deleted "${projectName}".` })
      unsavedGuard.runWithoutGuard(() => setSearchParams({ tab: categoryToQueryParam(projectCategory) }))
    } catch (err) {
      setNotice({ type: 'error', message: err instanceof Error ? err.message : 'Failed to delete project.' })
    }
  }

  const categoryCounts: Record<CategoryFilterTab, number> = {
    'Web Development': projects.filter((p) => p.category === 'Web Development').length,
    'Performance Marketing': projects.filter((p) => p.category === 'Performance Marketing').length,
    'Digital Experience': projects.filter((p) => p.category === 'Digital Experience').length,
  }

  const filteredProjects = projects.filter((project) => {
    if (project.category !== categoryTab) return false
    if (statusFilter !== 'all' && project.status !== statusFilter) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      project.name.toLowerCase().includes(q) ||
      project.industry.toLowerCase().includes(q) ||
      project.slug.toLowerCase().includes(q)
    )
  })

  if (loading && viewMode === 'list') {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="h-16 rounded-2xl bg-white" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    )
  }

  if (viewMode === 'list') {
    return (
      <ProjectListView
        categoryTab={categoryTab}
        categoryCounts={categoryCounts}
        search={search}
        onSearchChange={setSearch}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        filteredProjects={filteredProjects}
        notice={notice}
        onDismissNotice={() => setNotice(null)}
        onSelectCategoryTab={(tab) => setSearchParams({ tab: categoryToQueryParam(tab) })}
        onOpenNew={openNew}
        onOpenDetail={(id) => {
          setNotice(null)
          setSearchParams({ id })
        }}
      />
    )
  }

  if (viewMode === 'detail' && matchedProject) {
    const activeProject = savedDetail?.project ?? matchedProject
    return (
      <ProjectDetailView
        project={activeProject}
        sections={savedDetail?.sections ?? []}
        detailLoading={detailLoading}
        actionBusy={actionBusy}
        notice={notice}
        onDismissNotice={() => setNotice(null)}
        onBack={(targetCat) => {
          setNotice(null)
          clearValidationState()
          setSearchParams({ tab: categoryToQueryParam(targetCat) })
        }}
        onEdit={openEdit}
        onDelete={handleDelete}
        onToggleStatus={handleToggleStatus}
        onDuplicate={handleDuplicate}
      />
    )
  }

  return (
    <ProjectFormView
      viewMode={viewMode === 'edit' ? 'edit' : 'create'}
      savedProjectName={savedDetail?.project.name}
      detailLoading={detailLoading}
      saving={saving}
      form={form}
      setForm={setForm}
      sections={sections}
      setSections={setSections}
      fieldErrors={fieldErrors}
      errorSummary={errorSummary}
      validationAttempt={validationAttempt}
      clearFieldError={clearFieldError}
      clearErrorPrefix={clearErrorPrefix}
      notice={notice}
      onDismissNotice={() => setNotice(null)}
      pendingSave={pendingSave}
      onCancelPendingSave={() => setPendingSave(null)}
      onConfirmSave={executeConfirmedSave}
      unsavedDialogOpen={unsavedGuard.isDialogOpen}
      onKeepEditing={unsavedGuard.keepEditing}
      onDiscardChanges={unsavedGuard.discardChanges}
      onCancelForm={handleCancelForm}
      onSubmitForm={handleSave}
    />
  )
}
