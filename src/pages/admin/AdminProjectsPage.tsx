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
  ProjectGalleryImage,
  ProjectMetric,
  ProjectStackKey,
  ProjectTone,
  PublishStatus,
} from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import {
  STACK_GROUP_LABELS,
  STACK_ITEMS,
  StackLogoBadge,
  type StackGroup,
} from '@/components/work/StackLogoRegistry'
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_PILL_BTN_PRIMARY,
  ADMIN_PILL_BTN_SECONDARY,
  ADMIN_TEXTAREA_CLASS,
  AdminDetailActionBar,
  AdminIcon,
  AdminImageField,
  AdminNotice,
  AdminOptionCardGroup,
  AdminStatusBadge,
  AdminUnsavedChangesDialog,
  slugifyText,
} from '@/components/admin/AdminUi'

const STATUS_FILTER_TABS: Array<'all' | PublishStatus> = ['all', 'published', 'draft', 'archived']

type CategoryFilterTab = 'Web Development' | 'Performance Marketing'

const MAX_STACK_SELECTION = 8
const MAX_STAGE_DELIVERABLES = 3

const CATEGORY_FILTER_TABS: Array<{ value: CategoryFilterTab; label: string }> = [
  { value: 'Web Development', label: 'Web Development' },
  { value: 'Performance Marketing', label: 'Performance Marketing' },
]

function getAllowedStackGroups(category: ProjectCategory): StackGroup[] {
  return category === 'Performance Marketing'
    ? ['ads', 'analytics']
    : ['language', 'framework', 'backend', 'design']
}

function categoryToQueryParam(category: ProjectCategory): 'web' | 'marketing' {
  return category === 'Performance Marketing' ? 'marketing' : 'web'
}

function getCategoryBadgeClass(category: ProjectCategory): string {
  if (category === 'Web Development') return 'bg-soft text-blue'
  if (category === 'Performance Marketing') return 'bg-[#ece8ff] text-violet'
  return 'bg-ice text-navy'
}

const WEB_DEV_METRIC_PRESET: ProjectMetric[] = [
  { label: 'Lighthouse Score', value: '99/100', detail: 'Core Web Vitals green on mobile & desktop' },
  { label: 'Load Time (LCP)', value: '0.8s', detail: 'Edge-cached assets and streamlined JS payload' },
  { label: 'Conversion Lift', value: '+38%', detail: 'Measured across qualified inquiry flows' },
]

const MARKETING_METRIC_PRESET: ProjectMetric[] = [
  { label: 'ROAS', value: '4.2x', detail: 'Blended return across search & paid social' },
  { label: 'CPA Reduction', value: '-34%', detail: 'Post creative & landing funnel iteration' },
  { label: 'Qualified Leads', value: '280+', detail: 'Sales-verified inbound pipeline per quarter' },
]

function moveArrayItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (target < 0 || target >= items.length) return items
  const copy = [...items]
  const [moved] = copy.splice(index, 1)
  copy.splice(target, 0, moved)
  return copy
}

function isValidHttpUrl(value: string | null | undefined): boolean {
  const trimmed = value?.trim()
  if (!trimmed) return true
  return /^https?:\/\//i.test(trimmed)
}

function getStageCategoryTag(label: string): string {
  const parts = label.split('/')
  const rawTag = parts.length > 1 ? parts.slice(1).join('/').trim() : label.replace(/^\d+\s*/, '').trim()
  return rawTag.toUpperCase() || 'STAGE'
}

function normalizeStageLabels(list: AdminCaseStudySectionInput[]): AdminCaseStudySectionInput[] {
  const usedKeys = new Set<string>()
  return list.map((stage, idx) => {
    const num = String(idx + 3).padStart(2, '0')
    const tag = getStageCategoryTag(stage.sectionLabel)
    const heading = stage.heading.trim() || `Additional Step ${num}`
    const existingKey = stage.sectionKey.trim()
    const baseKey =
      existingKey && !/^stage-\d+$/i.test(existingKey) ? existingKey : slugifyText(heading) || `stage-${num}`
    let uniqueKey = baseKey
    let suffix = 2
    while (usedKeys.has(uniqueKey)) {
      uniqueKey = `${baseKey}-${suffix}`
      suffix += 1
    }
    usedKeys.add(uniqueKey)
    return {
      ...stage,
      sectionKey: uniqueKey,
      sectionLabel: `${num} / ${tag}`,
      heading,
    }
  })
}

const STATUS_OPTIONS: Array<{ value: PublishStatus; title: string; subtitle: string }> = [
  { value: 'published', title: 'Published', subtitle: 'Visible on public Work' },
  { value: 'draft', title: 'Draft', subtitle: 'Admin workspace only' },
  { value: 'archived', title: 'Archived', subtitle: 'Hidden from public list' },
]

const TONE_OPTIONS: Array<{ value: ProjectTone; title: string; subtitle: string }> = [
  { value: 'visual-blue', title: 'Electric Blue', subtitle: 'Soft blue backdrop' },
  { value: 'visual-cream', title: 'Warm Cream', subtitle: 'Editorial stone surface' },
  { value: 'visual-navy', title: 'Deep Navy', subtitle: 'High-contrast dark surface' },
  { value: 'visual-violet', title: 'Soft Violet', subtitle: 'Creative studio accent' },
]

const TONE_BG_CLASS: Record<ProjectTone, string> = {
  'visual-blue': 'bg-soft text-navy',
  'visual-cream': 'bg-[#e8e2d8] text-navy',
  'visual-navy': 'bg-[#14213b] text-white',
  'visual-violet': 'bg-[#e8e3ff] text-navy',
}

const WEB_DEV_DEFAULT_SECTIONS: AdminCaseStudySectionInput[] = [
  {
    sectionKey: 'design',
    sectionLabel: '03 / DESIGN',
    heading: 'UI & UX Design',
    shortSummary: 'Clean user flows & visual screens',
    text: 'Designing a clean, modern layout so visitors immediately understand your offer and feel confident reaching out on any device.',
    deliverables: ['Wireframes', 'Visual System', 'Mobile Preview'],
    images: [],
    isNotice: false,
  },
  {
    sectionKey: 'development',
    sectionLabel: '04 / DEVELOPMENT',
    heading: 'Development',
    shortSummary: 'Fast build & easy admin updates',
    text: 'Turning approved designs into a fast, responsive website that is easy for your team to update anytime without touching code.',
    deliverables: ['Responsive Build', 'Admin Dashboard', 'Speed Optimization'],
    images: [],
    isNotice: false,
  },
  {
    sectionKey: 'testing-deploy',
    sectionLabel: '05 / LAUNCH',
    heading: 'Testing & Deploy',
    shortSummary: 'Cross-device QA & public launch',
    text: 'Checking every button, form, and mobile view thoroughly before launching your site live to the public with active HTTPS security.',
    deliverables: ['Cross-Device QA', 'Domain & SSL', 'Live Launch'],
    images: [],
    isNotice: false,
  },
  {
    sectionKey: 'documentation',
    sectionLabel: '06 / HANDOVER',
    heading: 'Documentation & User Manual',
    shortSummary: 'Visual handbook for your team',
    text: 'Every project concludes with clear documentation and a visual User Manual so your team can publish content and manage updates independently.',
    deliverables: ['Project Docs', 'Visual User Manual', 'Team Handover'],
    images: [],
    isNotice: false,
  },
]

const MARKETING_DEFAULT_SECTIONS: AdminCaseStudySectionInput[] = [
  {
    sectionKey: 'research-strategy',
    sectionLabel: '03 / STRATEGY',
    heading: 'Research & Funnel Strategy',
    shortSummary: 'Audience map & buyer journey',
    text: 'Mapping your ideal buyers, core product hooks, and the clearest path from first ad click to completed inquiry or order.',
    deliverables: ['Buyer Mapping', 'Funnel Architecture', 'Conversion Tracking'],
    images: [],
    isNotice: false,
  },
  {
    sectionKey: 'creatives-landing',
    sectionLabel: '04 / PRODUCTION',
    heading: 'Ad Creatives & Landing Pages',
    shortSummary: 'Matched visuals & offer pages',
    text: 'Producing aligned ad visuals paired with dedicated landing pages so prospects see one consistent promise before converting.',
    deliverables: ['Video & Static Ads', 'Offer Landing Page', 'Mobile Checkout'],
    images: [],
    isNotice: false,
  },
  {
    sectionKey: 'launch-optimization',
    sectionLabel: '05 / OPTIMIZATION',
    heading: 'Campaign Launch & Optimization',
    shortSummary: 'Live testing & budget protection',
    text: 'Launching tracked campaigns and rotating creative angles routinely so ad spend concentrates on the best-performing combinations.',
    deliverables: ['Routine Pacing', 'Audience Testing', 'Budget Protection'],
    images: [],
    isNotice: false,
  },
  {
    sectionKey: 'reports-playbook',
    sectionLabel: '06 / REPORTING',
    heading: 'Monthly Reports & Playbook',
    shortSummary: 'Clear reporting & next-step plan',
    text: 'You receive easy-to-read visual performance reports—never confusing spreadsheets—alongside an actionable playbook for next month.',
    deliverables: ['Visual Report', 'Clear Insights', 'Next-Month Playbook'],
    images: [],
    isNotice: false,
  },
]

function cloneSections(items: AdminCaseStudySectionInput[]): AdminCaseStudySectionInput[] {
  return items.map((s) => ({
    ...s,
    shortSummary: s.shortSummary ?? null,
    deliverables: [...(s.deliverables ?? [])],
    images: (s.images ?? []).map((img) => ({ ...img })),
  }))
}

function getDefaultSectionsForCategory(category: ProjectCategory): AdminCaseStudySectionInput[] {
  return cloneSections(
    category === 'Performance Marketing' ? MARKETING_DEFAULT_SECTIONS : WEB_DEV_DEFAULT_SECTIONS,
  )
}

function emptyProjectInput(nextSort: number, category: ProjectCategory = 'Web Development'): AdminProjectInput {
  return {
    slug: '',
    name: '',
    industry: '',
    category,
    services: '',
    overview: '',
    tone: category === 'Performance Marketing' ? 'visual-navy' : 'visual-blue',
    coverImageUrl: null,
    scopeLabel: null,
    overviewTitle: null,
    overviewImageUrl: null,
    clientName: null,
    timeline: null,
    liveUrl: null,
    repoUrl: null,
    stackKeys: [],
    galleryImages: [],
    metrics: [],
    isFictional: false,
    isFeaturedHome: false,
    status: 'draft',
    sortOrder: nextSort,
  }
}

function toProjectInput(project: AdminProject): AdminProjectInput {
  return {
    id: project.id,
    slug: project.slug,
    name: project.name,
    industry: project.industry,
    category: project.category,
    services: project.services,
    overview: project.overview,
    tone: project.tone,
    coverImageUrl: project.coverImageUrl,
    scopeLabel: project.scopeLabel ?? null,
    overviewTitle: project.overviewTitle ?? null,
    overviewImageUrl: project.overviewImageUrl ?? null,
    clientName: project.clientName ?? null,
    timeline: project.timeline ?? null,
    liveUrl: project.liveUrl ?? null,
    repoUrl: project.repoUrl ?? null,
    stackKeys: [...project.stackKeys],
    galleryImages: project.galleryImages.map((g) => ({ ...g })),
    metrics: project.metrics.map((m) => ({ ...m })),
    isFictional: project.isFictional,
    isFeaturedHome: project.isFeaturedHome,
    status: project.status,
    sortOrder: project.sortOrder,
  }
}

export default function AdminProjectsPage() {
  usePageMeta('Projects | Admin | Dexs Digital', undefined, { noIndex: true })
  const [searchParams, setSearchParams] = useSearchParams()

  const idParam = searchParams.get('id')
  const modeParam = searchParams.get('mode')
  const categoryParam = searchParams.get('category')
  const tabParam = searchParams.get('tab')

  const categoryTab: CategoryFilterTab =
    tabParam === 'marketing' ? 'Performance Marketing' : 'Web Development'

  const initialNewCategory: 'Web Development' | 'Performance Marketing' =
    categoryParam === 'marketing' ? 'Performance Marketing' : 'Web Development'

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
  const [tagDrafts, setTagDrafts] = useState<Record<number, string>>({})
  const [baselineSnapshot, setBaselineSnapshot] = useState('')
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionBusy, setActionBusy] = useState(false)
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [errorSummary, setErrorSummary] = useState<string[]>([])
  const [pendingSave, setPendingSave] = useState<{
    payload: AdminProjectInput
    sections: AdminCaseStudySectionInput[]
  } | null>(null)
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

  // Derive active view mode from URL search params
  const matchedProject = idParam ? projects.find((p) => p.id === idParam) ?? null : null
  const viewMode: 'list' | 'detail' | 'edit' | 'create' =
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

  // Fallback safely if ?id= points to a missing/deleted record after loading
  useEffect(() => {
    if (!loading && idParam && !matchedProject) {
      setSearchParams(tabParam ? { tab: tabParam } : {}, { replace: true })
    }
  }, [loading, idParam, matchedProject, tabParam, setSearchParams])

  // Load detail when viewing/editing a project, or initialize create route once per entry
  useEffect(() => {
    if (!idParam || !matchedProject) {
      if (modeParam === 'new') {
        const createKey = categoryParam === 'marketing' ? 'new:marketing' : 'new:web'
        if (createRouteInitRef.current !== createKey) {
          createRouteInitRef.current = createKey
          const targetCategory: 'Web Development' | 'Performance Marketing' =
            categoryParam === 'marketing' ? 'Performance Marketing' : 'Web Development'
          const freshForm = emptyProjectInput(projectsCountRef.current + 1, targetCategory)
          const freshSections = getDefaultSectionsForCategory(targetCategory)
          setSavedDetail(null)
          setForm(freshForm)
          setSections(freshSections)
          setTagDrafts({})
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
        const nextForm = toProjectInput(detail.project)
        const nextSections = cloneSections(detail.sections)
        setSavedDetail(detail)
        setForm(nextForm)
        setSections(nextSections)
        setTagDrafts({})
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

  // Sync initial sortOrder after cold list load on ?mode=new without resetting user edits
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

  function selectCategoryTab(tab: CategoryFilterTab) {
    setSearchParams({ tab: categoryToQueryParam(tab) })
  }

  function openDetail(id: string) {
    setNotice(null)
    setSearchParams({ id })
  }

  function openEdit(id: string) {
    setNotice(null)
    clearValidationState()
    if (savedDetail && savedDetail.project.id === id) {
      const nextForm = toProjectInput(savedDetail.project)
      const nextSections = cloneSections(savedDetail.sections)
      setForm(nextForm)
      setSections(nextSections)
      setTagDrafts({})
      setBaselineSnapshot(JSON.stringify({ form: nextForm, sections: nextSections }))
    }
    setSearchParams({ id, mode: 'edit' })
  }

  function openNew(targetCategory: 'Web Development' | 'Performance Marketing' = 'Web Development') {
    setNotice(null)
    clearValidationState()
    const categoryQuery = targetCategory === 'Performance Marketing' ? 'marketing' : 'web'
    createRouteInitRef.current = `new:${categoryQuery}`
    const freshForm = emptyProjectInput(projectsCountRef.current + 1, targetCategory)
    const freshSections = getDefaultSectionsForCategory(targetCategory)
    setSavedDetail(null)
    setForm(freshForm)
    setSections(freshSections)
    setTagDrafts({})
    setBaselineSnapshot(JSON.stringify({ form: freshForm, sections: freshSections }))
    setSearchParams({
      mode: 'new',
      category: categoryQuery,
    })
  }

  function goBackToList(targetCategory?: ProjectCategory) {
    setNotice(null)
    clearValidationState()
    const resolvedCategory =
      targetCategory ?? savedDetail?.project.category ?? matchedProject?.category ?? categoryTab
    setSearchParams({ tab: categoryToQueryParam(resolvedCategory) })
  }

  function handleCancelForm() {
    unsavedGuard.confirmOrRun(() => {
      setNotice(null)
      clearValidationState()
      setTagDrafts({})
      if (viewMode === 'edit' && savedDetail) {
        const nextForm = toProjectInput(savedDetail.project)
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

  function updateSection(index: number, patch: Partial<AdminCaseStudySectionInput>) {
    setSections((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  function clearErrorPrefix(prefix: string) {
    setFieldErrors((prev) => {
      const next: Record<string, string> = {}
      let changed = false
      for (const [k, v] of Object.entries(prev)) {
        if (k.startsWith(prefix)) {
          changed = true
        } else {
          next[k] = v
        }
      }
      return changed ? next : prev
    })
  }

  function moveSection(index: number, direction: -1 | 1) {
    clearErrorPrefix('stage-img-')
    setSections((prev) => normalizeStageLabels(moveArrayItem(prev, index, direction)))
  }

  function removeSection(index: number) {
    clearErrorPrefix('stage-img-')
    setSections((prev) => normalizeStageLabels(prev.filter((_, i) => i !== index)))
    setTagDrafts({})
  }

  function addSection() {
    setSections((prev) => {
      const num = String(prev.length + 3).padStart(2, '0')
      return normalizeStageLabels([
        ...prev,
        {
          sectionKey: `additional-step-${num}`,
          sectionLabel: `${num} / STAGE`,
          heading: `Additional Step ${num}`,
          shortSummary: null,
          text: '',
          deliverables: [],
          images: [],
          isNotice: false,
        },
      ])
    })
  }

  function applyStagePreset(preset: 'webdev' | 'marketing') {
    const hasContent = sections.some(
      (s) => s.text.trim().length > 0 || (s.images?.length ?? 0) > 0,
    )
    if (
      hasContent &&
      typeof window !== 'undefined' &&
      !window.confirm('Replace current process stages and their visuals with this preset?')
    ) {
      return
    }
    clearErrorPrefix('stage-img-')
    const source = preset === 'webdev' ? WEB_DEV_DEFAULT_SECTIONS : MARKETING_DEFAULT_SECTIONS
    setSections(normalizeStageLabels(cloneSections(source)))
    setTagDrafts({})
  }

  function addDeliverable(sectionIdx: number, rawTag: string) {
    const tag = rawTag.trim()
    if (!tag) return
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        const current = item.deliverables ?? []
        if (current.length >= MAX_STAGE_DELIVERABLES || current.includes(tag)) return item
        return { ...item, deliverables: [...current, tag] }
      }),
    )
    setTagDrafts((prev) => ({ ...prev, [sectionIdx]: '' }))
  }

  function removeDeliverable(sectionIdx: number, tagIdx: number) {
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        const current = item.deliverables ?? []
        return { ...item, deliverables: current.filter((_, idx) => idx !== tagIdx) }
      }),
    )
  }

  function addStageImage(sectionIdx: number) {
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        const current = item.images ?? []
        if (current.length >= 4) return item
        return { ...item, images: [...current, { url: '', caption: '' }] }
      }),
    )
  }

  function updateStageImage(sectionIdx: number, imgIdx: number, patch: Partial<ProjectGalleryImage>) {
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        const current = item.images ?? []
        return {
          ...item,
          images: current.map((img, j) => (j === imgIdx ? { ...img, ...patch } : img)),
        }
      }),
    )
  }

  function moveStageImage(sectionIdx: number, imgIdx: number, direction: -1 | 1) {
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        const current = item.images ?? []
        return { ...item, images: moveArrayItem(current, imgIdx, direction) }
      }),
    )
  }

  function removeStageImage(sectionIdx: number, imgIdx: number) {
    setSections((prev) =>
      prev.map((item, i) => {
        if (i !== sectionIdx) return item
        const current = item.images ?? []
        return { ...item, images: current.filter((_, j) => j !== imgIdx) }
      }),
    )
  }

  function toggleStackKey(key: ProjectStackKey) {
    setForm((prev) => {
      const exists = prev.stackKeys.includes(key)
      if (!exists && prev.stackKeys.length >= MAX_STACK_SELECTION) return prev
      return {
        ...prev,
        stackKeys: exists ? prev.stackKeys.filter((item) => item !== key) : [...prev.stackKeys, key],
      }
    })
  }

  function addMetric() {
    setForm((prev) => ({
      ...prev,
      metrics: [...prev.metrics, { label: '', value: '', detail: '' }],
    }))
  }

  function updateMetric(index: number, patch: Partial<ProjectMetric>) {
    setForm((prev) => ({
      ...prev,
      metrics: prev.metrics.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))
  }

  function moveMetric(index: number, direction: -1 | 1) {
    clearErrorPrefix('metric-')
    setForm((prev) => ({ ...prev, metrics: moveArrayItem(prev.metrics, index, direction) }))
  }

  function removeMetric(index: number) {
    clearErrorPrefix('metric-')
    setForm((prev) => ({ ...prev, metrics: prev.metrics.filter((_, i) => i !== index) }))
  }

  function applyMetricPreset(preset: ProjectMetric[]) {
    clearErrorPrefix('metric-')
    setForm((prev) => ({ ...prev, metrics: preset.map((m) => ({ ...m })) }))
  }

  function addGalleryImage() {
    setForm((prev) => ({
      ...prev,
      galleryImages: [...prev.galleryImages, { url: '', caption: '' }],
    }))
  }

  function updateGalleryImage(index: number, patch: Partial<ProjectGalleryImage>) {
    setForm((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))
  }

  function moveGalleryImage(index: number, direction: -1 | 1) {
    clearErrorPrefix('gallery-')
    setForm((prev) => ({ ...prev, galleryImages: moveArrayItem(prev.galleryImages, index, direction) }))
  }

  function removeGalleryImage(index: number) {
    clearErrorPrefix('gallery-')
    setForm((prev) => ({ ...prev, galleryImages: prev.galleryImages.filter((_, i) => i !== index) }))
  }

  function clearFieldError(key: string) {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev
      const copy = { ...prev }
      delete copy[key]
      return copy
    })
  }

  function clearValidationState() {
    setFieldErrors({})
    setErrorSummary([])
    setPendingSave(null)
  }

  useEffect(() => {
    if (!pendingSave) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) {
        setPendingSave(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [pendingSave, saving])

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)
    const isMarketingCategory = form.category === 'Performance Marketing'
    const resolvedSlug = form.slug.trim() || slugifyText(form.name)

    const nextFieldErrors: Record<string, string> = {}
    const nextSummary: string[] = []

    if (!form.name.trim()) {
      nextFieldErrors.name = 'Project Name is required.'
      nextSummary.push('Project Name is required.')
    } else if (!resolvedSlug) {
      nextFieldErrors.name = 'Project Name must contain letters or numbers to generate a valid URL slug.'
      nextSummary.push('Project Name must contain letters or numbers for a valid URL slug.')
    }

    if (!form.overview.trim()) {
      nextFieldErrors.overview = 'Hero Description is required.'
      nextSummary.push('Hero Description is required.')
    }

    if (!isMarketingCategory && !isValidHttpUrl(form.liveUrl)) {
      nextFieldErrors.liveUrl = 'Live Website URL must start with https:// or http://.'
      nextSummary.push('Live Website URL must start with https:// or http://.')
    }

    if (!form.industry.trim()) {
      nextFieldErrors.industry = 'Industry is required.'
      nextSummary.push('Industry is required.')
    }

    if (!form.services.trim()) {
      nextFieldErrors.services = 'Services Summary is required.'
      nextSummary.push('Services Summary is required.')
    }

    form.metrics.forEach((m, idx) => {
      const num = idx + 1
      if (!m.label.trim()) {
        nextFieldErrors[`metric-label-${idx}`] = 'Label is required.'
        nextSummary.push(`Metric #${num} Label is required.`)
      }
      if (!m.value.trim()) {
        nextFieldErrors[`metric-value-${idx}`] = 'Value is required.'
        nextSummary.push(`Metric #${num} Value is required.`)
      }
    })

    sections.forEach((stage, sIdx) => {
      const stageNum = String(sIdx + 3).padStart(2, '0')
      const stageName = stage.heading.trim() || `Stage ${stageNum}`
      ;(stage.images ?? []).forEach((img, imgIdx) => {
        if (!img.url.trim()) {
          nextFieldErrors[`stage-img-${sIdx}-${imgIdx}`] = 'Upload or choose an image, or remove this visual slot.'
          nextSummary.push(`Stage ${stageNum} (${stageName}) Visual ${String(imgIdx + 1).padStart(2, '0')} is empty.`)
        }
      })
    })

    form.galleryImages.forEach((img, gIdx) => {
      if (!img.url.trim()) {
        nextFieldErrors[`gallery-${gIdx}`] = 'Upload or choose an image, or remove this slot.'
        nextSummary.push(`Legacy Gallery Image ${String(gIdx + 1).padStart(2, '0')} is empty.`)
      }
    })

    if (nextSummary.length > 0) {
      setFieldErrors(nextFieldErrors)
      setErrorSummary(nextSummary)
      setNotice({
        type: 'error',
        message: `Cannot save yet: ${nextSummary.length} validation ${nextSummary.length === 1 ? 'issue needs' : 'issues need'} attention below.`,
      })
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
      return
    }

    setFieldErrors({})
    setErrorSummary([])

    const sanitizedPayload: AdminProjectInput = {
      ...form,
      slug: resolvedSlug,
      scopeLabel: form.scopeLabel?.trim() || null,
      overviewTitle: form.overviewTitle?.trim() || null,
      overviewImageUrl: form.overviewImageUrl?.trim() || null,
      clientName: form.clientName?.trim() || null,
      timeline: form.timeline?.trim() || null,
      liveUrl: isMarketingCategory ? null : form.liveUrl?.trim() || null,
      repoUrl: null,
      stackKeys: form.stackKeys.slice(0, MAX_STACK_SELECTION),
      metrics: form.metrics.map((m) => ({
        label: m.label.trim(),
        value: m.value.trim(),
        ...(m.detail?.trim() ? { detail: m.detail.trim() } : {}),
      })),
      galleryImages: form.galleryImages.map((img) => ({
        url: img.url.trim(),
        ...(img.caption?.trim() ? { caption: img.caption.trim() } : {}),
      })),
    }

    const sanitizedSections: AdminCaseStudySectionInput[] = normalizeStageLabels(
      sections.map((s) => ({
        ...s,
        shortSummary: s.shortSummary?.trim() || null,
        deliverables: (s.deliverables ?? [])
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, MAX_STAGE_DELIVERABLES),
        images: (s.images ?? []).slice(0, 4).map((img) => ({
          url: img.url.trim(),
          ...(img.caption?.trim() ? { caption: img.caption.trim() } : {}),
        })),
      })),
    )

    setPendingSave({ payload: sanitizedPayload, sections: sanitizedSections })
  }

  async function executeConfirmedSave() {
    if (!pendingSave || saving) return
    setSaving(true)
    setNotice(null)
    try {
      const saved = await saveProject(pendingSave.payload, pendingSave.sections)
      const [list, freshDetail] = await Promise.all([listAllProjects(), getAdminProjectDetail(saved.id)])
      const nextForm = toProjectInput(freshDetail.project)
      const nextSections = cloneSections(freshDetail.sections)
      setProjects(list)
      setSavedDetail(freshDetail)
      setForm(nextForm)
      setSections(nextSections)
      setTagDrafts({})
      clearValidationState()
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
      setNotice({
        type: 'success',
        message: `"${updated.name}" moved to ${updated.status}.`,
      })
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

  // STAGE 1: LIST VIEW
  if (viewMode === 'list') {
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
                  onClick={() => selectCategoryTab(tab.value)}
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
            {categoryTab === 'Web Development' ? (
              <button
                type="button"
                onClick={() => openNew('Web Development')}
                className={ADMIN_PILL_BTN_PRIMARY}
              >
                + New Web Project
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openNew('Performance Marketing')}
                className={ADMIN_PILL_BTN_PRIMARY}
              >
                + New Marketing Project
              </button>
            )}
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
                onChange={(e) => setSearch(e.target.value)}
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
                    onClick={() => setStatusFilter(tab)}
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

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        <p className="px-1 text-xs font-medium text-slate">
          Showing <span className="font-semibold text-navy">{filteredProjects.length}</span> of{' '}
          {categoryCounts[categoryTab]} {categoryTab} projects
        </p>

        {filteredProjects.length === 0 ? (
          <div className={`${ADMIN_CARD_CLASS} flex flex-col items-center gap-4 p-10 text-center`}>
            <p className="text-sm text-slate">No {categoryTab} projects found.</p>
            <button
              type="button"
              onClick={() => openNew(categoryTab)}
              className={ADMIN_PILL_BTN_PRIMARY}
            >
              {categoryTab === 'Web Development' ? '+ New Web Project' : '+ New Marketing Project'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => openDetail(project.id)}
                className={`${ADMIN_CARD_CLASS} group flex w-full min-w-0 flex-col overflow-hidden p-4 text-left transition hover:border-blue/40 hover:shadow-md`}
              >
                <div className={`relative h-44 w-full overflow-hidden rounded-xl ${TONE_BG_CLASS[project.tone]}`}>
                  {project.coverImageUrl ? (
                    <img
                      src={project.coverImageUrl}
                      alt={project.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full flex-col justify-between p-5">
                      <span className="text-[10px] font-semibold tracking-[0.14em] uppercase opacity-75">
                        {project.industry}
                      </span>
                      <strong className="font-display text-3xl font-extrabold tracking-[-0.04em]">
                        {project.name.split(' ')[0]}
                      </strong>
                      <span className="h-0.5 w-14 bg-blue" />
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-1 flex-col">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getCategoryBadgeClass(project.category)}`}>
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

                  {project.stackKeys.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {project.stackKeys.slice(0, 3).map((stackKey) => (
                        <StackLogoBadge key={stackKey} stackKey={stackKey} variant="pill" />
                      ))}
                      {project.stackKeys.length > 3 && (
                        <span className="inline-flex items-center rounded-full bg-ice px-2.5 py-1 text-[11px] font-semibold text-slate">
                          +{project.stackKeys.length - 3}
                        </span>
                      )}
                    </div>
                  )}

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

  // STAGE 2: READ-ONLY DETAIL VIEW
  if (viewMode === 'detail' && matchedProject) {
    const activeProject = savedDetail?.project ?? matchedProject
    const activeSections = savedDetail?.sections ?? []
    const isDetailMarketing = activeProject.category === 'Performance Marketing'

    return (
      <div className="space-y-6">
        <AdminDetailActionBar
          backLabel="Back to Projects"
          onBack={() => goBackToList(activeProject.category)}
          onEdit={() => openEdit(activeProject.id)}
          editLabel="Edit Project"
          editAriaLabel={`Edit ${activeProject.name}`}
          deleteLabel="Delete"
          deleteAriaLabel={`Delete ${activeProject.name}`}
          onDelete={() => handleDelete(activeProject.id, activeProject.name, activeProject.category)}
          extraActions={
            <>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleToggleStatus(activeProject)}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                <span>{activeProject.status === 'published' ? 'Move to Draft' : 'Publish'}</span>
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleDuplicate(activeProject.id)}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                <AdminIcon name="copy" />
                <span>Duplicate</span>
              </button>
              {activeProject.status === 'published' && (
                <a
                  href={`/work/${activeProject.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <span>View Live ↗</span>
                </a>
              )}
            </>
          }
        />

        {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

        <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
          <div className={`relative h-56 w-full sm:h-72 ${TONE_BG_CLASS[activeProject.tone]}`}>
            {activeProject.coverImageUrl ? (
              <img src={activeProject.coverImageUrl} alt={activeProject.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full flex-col justify-between p-8">
                <span className="text-xs font-semibold tracking-[0.14em] uppercase opacity-75">
                  {activeProject.industry}
                </span>
                <strong className="font-display text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
                  {activeProject.name}
                </strong>
                <span className="h-1 w-24 bg-blue" />
              </div>
            )}
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <AdminStatusBadge status={activeProject.status} />
              <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${getCategoryBadgeClass(activeProject.category)}`}>
                {activeProject.category}
              </span>
              {activeProject.scopeLabel && (
                <span className="rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                  {activeProject.scopeLabel}
                </span>
              )}
              {activeProject.isFeaturedHome && <AdminStatusBadge status="featured" />}
              {activeProject.isFictional && (
                <span className="rounded-full bg-ice px-3 py-1 text-[11px] font-medium text-slate">
                  Concept Case Study
                </span>
              )}
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">{activeProject.name}</h2>
              <p className="mt-2 max-w-3xl text-base leading-[1.65] text-slate">{activeProject.overview}</p>
            </div>

            {!isDetailMarketing && activeProject.liveUrl && (
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={activeProject.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  <span>Live URL ↗</span>
                </a>
              </div>
            )}

            <dl className="grid grid-cols-1 gap-3 border-t border-line/60 pt-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Slug</dt>
                <dd className="mt-1 font-mono text-xs text-navy">/work/{activeProject.slug}</dd>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Client</dt>
                <dd className="mt-1 font-medium text-navy">{activeProject.clientName?.trim() || '—'}</dd>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Industry</dt>
                <dd className="mt-1 font-medium text-navy">{activeProject.industry}</dd>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Services</dt>
                <dd className="mt-1 font-medium text-navy">{activeProject.services}</dd>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Timeline</dt>
                <dd className="mt-1 font-medium text-navy">{activeProject.timeline?.trim() || '—'}</dd>
              </div>
              <div className="rounded-xl bg-ice/60 p-4">
                <dt className="text-[11px] font-semibold text-slate">Sort Order</dt>
                <dd className="mt-1 font-medium text-navy">#{activeProject.sortOrder}</dd>
              </div>
            </dl>
          </div>
        </div>

        {(activeProject.overviewTitle || activeProject.overviewImageUrl) && (
          <section className={`${ADMIN_CARD_CLASS} space-y-4 p-6 sm:p-8`}>
            <div>
              <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                01 / OVERVIEW
              </span>
              {activeProject.overviewTitle && (
                <h3 className="mt-3 font-display text-xl font-bold text-navy">{activeProject.overviewTitle}</h3>
              )}
            </div>
            {activeProject.overviewImageUrl && (
              <div className="rounded-2xl bg-ice/60 p-4">
                <img
                  src={activeProject.overviewImageUrl}
                  alt={`${activeProject.name} overview showcase`}
                  className="aspect-[16/9] max-h-72 w-full rounded-xl object-cover sm:max-w-xl"
                  loading="lazy"
                />
              </div>
            )}
          </section>
        )}

        <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              {isDetailMarketing ? 'Channels & Analytics' : 'Tools & Architecture'}
            </span>
            <h3 className="mt-3 font-display text-lg font-bold text-navy">
              {isDetailMarketing
                ? `Advertising & Analytics Platforms (${activeProject.stackKeys.length})`
                : `Tech / Platform Stack (${activeProject.stackKeys.length})`}
            </h3>
          </div>
          {activeProject.stackKeys.length === 0 ? (
            <p className="rounded-xl bg-ice/60 p-5 text-sm text-slate">No stack selected yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {activeProject.stackKeys.map((stackKey) => (
                <StackLogoBadge key={stackKey} stackKey={stackKey} variant="tile" />
              ))}
            </div>
          )}
        </section>

        <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              Measurable Impact
            </span>
            <h3 className="mt-3 font-display text-lg font-bold text-navy">
              Key Metrics & Outcomes ({activeProject.metrics.length})
            </h3>
          </div>
          {activeProject.metrics.length === 0 ? (
            <p className="rounded-xl bg-ice/60 p-5 text-sm text-slate">No metrics added yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeProject.metrics.map((metric, idx) => (
                <div key={`${metric.label}-${idx}`} className="rounded-2xl bg-ice/60 p-5">
                  <p className="font-display text-2xl font-bold tracking-tight text-blue">{metric.value}</p>
                  <p className="mt-1 text-xs font-semibold tracking-wide text-navy uppercase">{metric.label}</p>
                  {metric.detail && <p className="mt-2 text-xs leading-relaxed text-slate">{metric.detail}</p>}
                </div>
              ))}
            </div>
          )}
        </section>

        {activeProject.galleryImages.length > 0 && (
          <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
            <div>
              <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
                Legacy Showcase
              </span>
              <h3 className="mt-3 font-display text-lg font-bold text-navy">
                Additional Legacy Gallery ({activeProject.galleryImages.length})
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {activeProject.galleryImages.map((img, idx) => (
                <figure key={`${img.url}-${idx}`} className="overflow-hidden rounded-2xl bg-ice/60 p-3">
                  <img
                    src={img.url}
                    alt={img.caption || `${activeProject.name} gallery visual ${idx + 1}`}
                    className="aspect-[16/10] w-full rounded-xl object-cover"
                    loading="lazy"
                  />
                  {img.caption && <figcaption className="mt-2.5 text-xs text-slate">{img.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
          <div>
            <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">
              Workflow &amp; Deliverables
            </span>
            <h3 className="mt-3 font-display text-lg font-bold text-navy">
              Process Stages ({activeSections.length})
            </h3>
          </div>

          {detailLoading ? (
            <div className="h-40 rounded-xl bg-ice/60" aria-busy="true" />
          ) : activeSections.length === 0 ? (
            <p className="rounded-xl bg-ice/60 p-5 text-sm text-slate">No process stages configured for this project.</p>
          ) : (
            <div className="space-y-4">
              {activeSections.map((section, idx) => {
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
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {deliverables.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex rounded-full bg-white px-3 py-1 text-[11px] font-medium text-navy"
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
                            <img
                              src={img.url}
                              alt={img.caption || `${section.heading} visual ${imgIdx + 1}`}
                              className="aspect-[16/10] w-full rounded-lg object-cover"
                              loading="lazy"
                            />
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
      </div>
    )
  }

  // STAGE 3: CREATE / EDIT FORM VIEW
  const isMarketing = form.category === 'Performance Marketing'
  const visibleStackGroups = getAllowedStackGroups(form.category)
  const getFieldInputClass = (key: string, textarea = false) =>
    `${textarea ? ADMIN_TEXTAREA_CLASS : ADMIN_INPUT_CLASS}${
      fieldErrors[key]
        ? ' border-danger bg-danger/5 focus:border-danger focus:shadow-[0_0_0_3px_rgba(220,38,38,0.12)]'
        : ''
    }`

  return (
    <div className="space-y-6">
      <div className={`${ADMIN_CARD_CLASS} flex flex-wrap items-center justify-between gap-3 p-4 sm:px-6`}>
        <button type="button" onClick={handleCancelForm} className={ADMIN_PILL_BTN_SECONDARY}>
          <AdminIcon name="back" />
          <span>{viewMode === 'edit' ? 'Cancel & Back to Detail' : 'Cancel'}</span>
        </button>

        <span className="text-xs font-semibold text-slate">
          {viewMode === 'edit'
            ? `Editing: ${savedDetail?.project.name ?? form.name}`
            : isMarketing
              ? 'Creating New Performance Marketing Project'
              : 'Creating New Web Development Project'}
        </span>
      </div>

      {notice && <AdminNotice type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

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
        noValidate
        onSubmit={handleSave}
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
          <div className="space-y-8">
            <div className="border-b border-line/70 pb-5">
              <h2 className="font-display text-xl font-bold text-navy sm:text-2xl">
                {form.id ? `Edit: ${form.name || 'Project'}` : 'Create New Project'}
              </h2>
              <p className="mt-1 text-xs text-slate">
                Structured in exact order of the public case study layout: Hero, Info Bar, Overview, Process, and Outcomes.
              </p>
            </div>

            {/* Section 1 — Identity & Publish Status */}
            <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-navy">Identity & Publish Status</h3>
                  <p className="mt-0.5 text-xs text-slate">
                    Workspace category is locked to prevent mixing Web Development and Performance Marketing fields.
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
                        ...(viewMode === 'create' ? { slug: slugifyText(nextName) } : {}),
                      }))
                    }}
                    placeholder={isMarketing ? 'e.g. Q4 Paid Acquisition Funnel' : 'e.g. Northline Operations Portal'}
                    className={getFieldInputClass('name')}
                  />
                  {fieldErrors.name && <p className="text-xs font-medium text-danger">{fieldErrors.name}</p>}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="proj-slug" className="text-xs font-semibold text-navy">
                    URL Slug
                  </label>
                  <input
                    id="proj-slug"
                    disabled
                    value={form.slug}
                    placeholder="auto-generated-from-name"
                    className={`${ADMIN_INPUT_CLASS} cursor-not-allowed bg-ice/80 text-slate`}
                  />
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
            </section>

            {/* Section 2 — Hero Section */}
            <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
              <div>
                <h3 className="font-display text-base font-bold text-navy">Hero Section</h3>
                <p className="mt-0.5 text-xs text-slate">
                  Appears in the dark top banner on the public case study page and work card grid.
                </p>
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
                    onChange={(url) => setForm((p) => ({ ...p, coverImageUrl: url }))}
                  />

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
                    {fieldErrors.overview && (
                      <p className="text-xs font-medium text-danger">{fieldErrors.overview}</p>
                    )}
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
                      {fieldErrors.liveUrl && (
                        <p className="text-xs font-medium text-danger">{fieldErrors.liveUrl}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  <div className="space-y-2.5">
                    <span className="block text-xs font-semibold text-navy">Preview Card</span>
                    <div className="rounded-2xl border border-line/70 bg-white p-4 shadow-sm">
                      <div className={`relative h-44 overflow-hidden rounded-xl ${TONE_BG_CLASS[form.tone]}`}>
                        {form.coverImageUrl ? (
                          <img
                            src={form.coverImageUrl}
                            alt={form.name || 'Project cover preview'}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full flex-col justify-between p-5">
                            <span className="text-[10px] font-semibold tracking-[0.14em] uppercase opacity-75">
                              {form.industry || 'Industry'}
                            </span>
                            <strong className="font-display text-3xl font-extrabold tracking-[-0.04em]">
                              {(form.name || 'Project').split(' ')[0]}
                            </strong>
                            <span className="h-0.5 w-16 bg-blue" />
                          </div>
                        )}
                      </div>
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
                        {form.stackKeys.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {form.stackKeys.slice(0, 3).map((stackKey) => (
                              <StackLogoBadge key={stackKey} stackKey={stackKey} variant="pill" />
                            ))}
                            {form.stackKeys.length > 3 && (
                              <span className="inline-flex items-center rounded-full bg-ice px-2.5 py-1 text-[11px] font-semibold text-slate">
                                +{form.stackKeys.length - 3}
                              </span>
                            )}
                          </div>
                        )}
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

                  <AdminOptionCardGroup
                    label="Fallback Visual Tone"
                    options={TONE_OPTIONS}
                    value={form.tone}
                    onChange={(tone) => setForm((p) => ({ ...p, tone }))}
                    columns={2}
                  />
                </div>
              </div>
            </section>

            {/* Section 3 — Project Info Bar */}
            <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
              <div>
                <h3 className="font-display text-base font-bold text-navy">Project Info Bar</h3>
                <p className="mt-0.5 text-xs text-slate">
                  Four metadata columns (`CLIENT · INDUSTRY · SERVICES · TIMELINE`) rendered directly beneath the Hero banner.
                </p>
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
                  {fieldErrors.industry && (
                    <p className="text-xs font-medium text-danger">{fieldErrors.industry}</p>
                  )}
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
                    placeholder={
                      isMarketing ? 'Meta Ads, Google Ads, Funnel CRO' : 'Strategy, UX, Web Development'
                    }
                    className={getFieldInputClass('services')}
                  />
                  {fieldErrors.services && (
                    <p className="text-xs font-medium text-danger">{fieldErrors.services}</p>
                  )}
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

            {/* Section 4 — Overview Section */}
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

                <div className="space-y-1.5">
                  <AdminImageField
                    id="proj-overview-image"
                    label="Overview Showcase Image (16:9)"
                    value={form.overviewImageUrl ?? null}
                    folder="projects"
                    showUrlInput={false}
                    defaultAspect="16:9"
                    onChange={(url) => setForm((p) => ({ ...p, overviewImageUrl: url }))}
                  />
                  <p className="text-[11px] text-slate">
                    Displayed in the Overview Section. Falls back to Cover Visual if left blank.
                  </p>
                </div>

                <div className="space-y-5 border-t border-line/60 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-display text-sm font-bold text-navy">
                        {isMarketing ? 'Advertising & Analytics Platforms' : 'Tech Stack'}
                      </h4>
                      <p className="text-xs text-slate">
                        {isMarketing
                          ? 'Select up to 8 paid media channels, tracking tools, and analytics platforms used in this campaign.'
                          : 'Select up to 8 languages, frameworks, infrastructure, and design tools used to build this project.'}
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
                                  onClick={() => toggleStackKey(item.key)}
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

            {/* Section 5 — 02 / PROCESS & Stages */}
            <section className="space-y-6 rounded-2xl border border-line/65 bg-ice/25 p-4 sm:p-6 lg:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-bold text-navy">02 / PROCESS &amp; Stages</h3>
                  <p className="mt-0.5 text-xs text-slate">
                    Configure client-friendly stages (`03`–`06`), deliverables pills (Option 2), and 0–4 visuals per stage.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => applyStagePreset(isMarketing ? 'marketing' : 'webdev')}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    {isMarketing ? 'Reset to Marketing Stages' : 'Reset to Web Dev Stages'}
                  </button>
                  <button type="button" onClick={addSection} className={ADMIN_PILL_BTN_SECONDARY}>
                    + Add Stage
                  </button>
                </div>
              </div>

              <div className="space-y-5">
                {sections.map((section, idx) => {
                  const stageNum = String(idx + 3).padStart(2, '0')
                  const stageTag = getStageCategoryTag(section.sectionLabel)
                  const stageHeading = section.heading.trim() || `Additional Step ${stageNum}`
                  const stageDeliverables = section.deliverables ?? []
                  const stageImages = section.images ?? []
                  const draftTag = tagDrafts[idx] ?? ''

                  return (
                    <div
                      key={`${section.sectionKey}-${idx}`}
                      className="space-y-4 rounded-2xl border border-line/50 bg-ice/65 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-soft px-2 font-display text-xs font-bold text-blue">
                            {stageNum}
                          </span>
                          <span className="font-display text-sm font-bold text-navy">{stageHeading}</span>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-slate uppercase">
                            {stageTag}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move stage ${stageNum} up`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            disabled={idx === sections.length - 1}
                            aria-label={`Move stage ${stageNum} down`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSection(idx)}
                            className="inline-flex min-h-11 items-center rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger hover:border-danger"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      {/* Short Summary (for 02 / PROCESS card) */}
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`stage-summary-${idx}`} className="text-[11px] font-semibold text-navy">
                          Short Summary (02 / PROCESS Card)
                        </label>
                        <input
                          id={`stage-summary-${idx}`}
                          value={section.shortSummary ?? ''}
                          onChange={(e) => updateSection(idx, { shortSummary: e.target.value || null })}
                          placeholder="e.g. Clean flows & modern layout"
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>

                      {/* Stage Description */}
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={`stage-desc-${idx}`} className="text-[11px] font-semibold text-navy">
                          Stage Description
                        </label>
                        <textarea
                          id={`stage-desc-${idx}`}
                          rows={3}
                          value={section.text}
                          onChange={(e) => updateSection(idx, { text: e.target.value })}
                          placeholder="Client-friendly explanation of this stage..."
                          className={ADMIN_TEXTAREA_CLASS}
                        />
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

                        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                          <input
                            id={`stage-tag-input-${idx}`}
                            disabled={stageDeliverables.length >= MAX_STAGE_DELIVERABLES}
                            value={draftTag}
                            onChange={(e) => setTagDrafts((prev) => ({ ...prev, [idx]: e.target.value }))}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                addDeliverable(idx, draftTag)
                              }
                            }}
                            placeholder={
                              stageDeliverables.length >= MAX_STAGE_DELIVERABLES
                                ? 'Max 3 deliverables reached'
                                : 'Add deliverable tag (e.g. Wireframes) and press Enter'
                            }
                            className={ADMIN_INPUT_CLASS}
                          />
                          <button
                            type="button"
                            disabled={!draftTag.trim() || stageDeliverables.length >= MAX_STAGE_DELIVERABLES}
                            onClick={() => addDeliverable(idx, draftTag)}
                            className={`${ADMIN_PILL_BTN_SECONDARY} shrink-0 disabled:opacity-40`}
                          >
                            Add Tag
                          </button>
                        </div>

                        {stageDeliverables.length > 0 && (
                          <div className="flex flex-wrap gap-2 pt-1">
                            {stageDeliverables.map((tag, tagIdx) => (
                              <span
                                key={`${tag}-${tagIdx}`}
                                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-ice/80 py-1 pr-1.5 pl-3 text-xs font-medium text-navy"
                              >
                                <span>{tag}</span>
                                <button
                                  type="button"
                                  onClick={() => removeDeliverable(idx, tagIdx)}
                                  aria-label={`Remove deliverable ${tag}`}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-slate hover:bg-white hover:text-danger"
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Row 5: Stage Visuals (0–4 Images) */}
                      <div className="space-y-3 rounded-2xl border border-line/60 bg-white p-3.5 sm:p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-navy">
                            Stage Visuals ({stageImages.length} / 4)
                          </span>
                          <button
                            type="button"
                            disabled={stageImages.length >= 4}
                            onClick={() => addStageImage(idx)}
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
                                key={`stage-${idx}-img-${imgIdx}`}
                                className={`space-y-3 rounded-xl border p-4 ${
                                  hasImgErr ? 'border-danger bg-danger/5' : 'border-line/60 bg-ice/50'
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="inline-flex h-7 items-center rounded-full bg-soft px-3 font-display text-xs font-bold text-blue">
                                    Visual {String(imgIdx + 1).padStart(2, '0')}
                                  </span>
                                  <div className="flex flex-wrap gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => moveStageImage(idx, imgIdx, -1)}
                                      disabled={imgIdx === 0}
                                      aria-label={`Move stage ${idx + 1} visual ${imgIdx + 1} up`}
                                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                                    >
                                      ↑
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => moveStageImage(idx, imgIdx, 1)}
                                      disabled={imgIdx === stageImages.length - 1}
                                      aria-label={`Move stage ${idx + 1} visual ${imgIdx + 1} down`}
                                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                                    >
                                      ↓
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        clearFieldError(imgErrKey)
                                        removeStageImage(idx, imgIdx)
                                      }}
                                      className="inline-flex min-h-11 items-center rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger hover:border-danger"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>

                                <AdminImageField
                                  id={`proj-stage-${idx}-img-${imgIdx}`}
                                  label="Stage Screenshot / Creative"
                                  value={img.url || null}
                                  folder="projects"
                                  showUrlInput={false}
                                  defaultAspect="4:3"
                                  onChange={(url) => {
                                    clearFieldError(imgErrKey)
                                    updateStageImage(idx, imgIdx, { url: url ?? '' })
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
                                    onChange={(e) => updateStageImage(idx, imgIdx, { caption: e.target.value })}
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
                          onChange={(e) => updateSection(idx, { isNotice: e.target.checked })}
                          className="h-4 w-4 accent-blue"
                        />
                        Highlight as callout / notice box (`bg-soft`)
                      </label>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Section 6 — Measured Impact (Key Outcomes) */}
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
                      onClick={() =>
                        applyMetricPreset(isMarketing ? MARKETING_METRIC_PRESET : WEB_DEV_METRIC_PRESET)
                      }
                      className={ADMIN_PILL_BTN_SECONDARY}
                    >
                      {isMarketing ? 'Load Marketing Preset' : 'Load Web Dev Preset'}
                    </button>
                  )}
                  <button type="button" onClick={addMetric} className={ADMIN_PILL_BTN_SECONDARY}>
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
                      key={`metric-${idx}`}
                      className="space-y-3 rounded-2xl border border-line/50 bg-white p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex h-7 items-center rounded-full bg-soft px-3 font-display text-xs font-bold text-blue">
                          Metric {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveMetric(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move metric ${idx + 1} up`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => moveMetric(idx, 1)}
                            disabled={idx === form.metrics.length - 1}
                            aria-label={`Move metric ${idx + 1} down`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => removeMetric(idx)}
                            className="inline-flex min-h-11 items-center rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger hover:border-danger"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="flex flex-col gap-1">
                          <input
                            aria-label={`Metric ${idx + 1} Label`}
                            aria-invalid={Boolean(fieldErrors[`metric-label-${idx}`])}
                            value={metric.label}
                            onChange={(e) => {
                              clearFieldError(`metric-label-${idx}`)
                              updateMetric(idx, { label: e.target.value })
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
                              updateMetric(idx, { value: e.target.value })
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
                            onChange={(e) => updateMetric(idx, { detail: e.target.value })}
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

            {/* Additional Legacy Gallery (Optional — shown when legacy gallery images exist or expanded) */}
            {form.galleryImages.length > 0 && (
              <div className="space-y-4 border-t border-line/70 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-navy">
                      Additional Legacy Gallery (Optional)
                    </h3>
                    <p className="text-xs text-slate">
                      Fallback flat gallery shown on older projects that have no per-stage visuals.
                    </p>
                  </div>
                  <button type="button" onClick={addGalleryImage} className={ADMIN_PILL_BTN_SECONDARY}>
                    + Add Legacy Image
                  </button>
                </div>

                <div className="space-y-4">
                  {form.galleryImages.map((img, idx) => (
                    <div
                      key={`gallery-${idx}`}
                      className="space-y-4 rounded-2xl border border-line/50 bg-ice/60 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex h-7 items-center rounded-full bg-soft px-3 font-display text-xs font-bold text-blue">
                          Legacy Image {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveGalleryImage(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move legacy image ${idx + 1} up`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => moveGalleryImage(idx, 1)}
                            disabled={idx === form.galleryImages.length - 1}
                            aria-label={`Move legacy image ${idx + 1} down`}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-line bg-white text-xs font-semibold text-navy hover:border-navy disabled:opacity-40"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => removeGalleryImage(idx)}
                            className="inline-flex min-h-11 items-center rounded-full border border-danger/35 bg-white px-4 text-xs font-semibold text-danger hover:border-danger"
                          >
                            Remove
                          </button>
                        </div>
                      </div>

                      <AdminImageField
                        id={`proj-gallery-${idx}`}
                        label="Legacy Gallery Screenshot / Creative"
                        value={img.url || null}
                        folder="projects"
                        showUrlInput={false}
                        onChange={(url) => {
                          clearFieldError(`gallery-${idx}`)
                          updateGalleryImage(idx, { url: url ?? '' })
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
                          onChange={(e) => updateGalleryImage(idx, { caption: e.target.value })}
                          placeholder="Brief caption describing what this screen or creative shows"
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-6">
              <button type="button" onClick={handleCancelForm} className={ADMIN_PILL_BTN_SECONDARY}>
                Cancel
              </button>

              <button type="submit" disabled={saving} className={`${ADMIN_PILL_BTN_PRIMARY} min-h-12 px-8`}>
                <span>{saving ? 'Saving Project...' : 'Save Project'}</span>
                <ArrowIcon />
              </button>
            </div>
          </div>
        )}
      </form>

      <AdminUnsavedChangesDialog
        open={unsavedGuard.isDialogOpen}
        onKeepEditing={unsavedGuard.keepEditing}
        onDiscard={unsavedGuard.discardChanges}
      />

      {pendingSave && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/45 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget && !saving) setPendingSave(null)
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
                onClick={() => setPendingSave(null)}
                className={ADMIN_PILL_BTN_SECONDARY}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void executeConfirmedSave()}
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
