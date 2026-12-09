import type {
  AdminCaseStudySectionInput,
  AdminProject,
  AdminProjectInput,
  MockupFitMode,
  ProjectCategory,
  ProjectMetric,
  ProjectMockupStyle,
  ProjectTone,
  PublishStatus,
} from '@/types'
import type { StackGroup } from '@/components/work/StackLogoRegistry'
import { preserveObjectKey, slugifyText } from '@/components/admin/AdminUi'
import {
  DEFAULT_MOCKUP_FIT,
  sanitizeBackdropMeta,
  sanitizeBackdropText,
  sanitizeMockupFit,
} from '@/utils/homography'
import { MAX_STACK_SELECTION } from '@/utils/projectParsers'

export type CategoryFilterTab = ProjectCategory
export type ViewMode = 'list' | 'detail' | 'edit' | 'create'
export type NoticeState = { type: 'success' | 'error'; message: string } | null
export type ProjectFormState = AdminProjectInput
export type ProjectFormErrors = Record<string, string>

export interface PendingSaveState {
  payload: AdminProjectInput
  sections: AdminCaseStudySectionInput[]
}

export const STATUS_FILTER_TABS: Array<'all' | PublishStatus> = ['all', 'published', 'draft', 'archived']
export { MAX_STACK_SELECTION }
export const MAX_STAGE_DELIVERABLES = 3

export const CATEGORY_FILTER_TABS: Array<{ value: CategoryFilterTab; label: string }> = [
  { value: 'Web Development', label: 'Web Development' },
  { value: 'Performance Marketing', label: 'Performance Marketing' },
  { value: 'Digital Experience', label: 'Digital Experience' },
]

export const STATUS_OPTIONS: Array<{ value: PublishStatus; title: string; subtitle: string }> = [
  { value: 'published', title: 'Published', subtitle: 'Visible on public Work' },
  { value: 'draft', title: 'Draft', subtitle: 'Admin workspace only' },
  { value: 'archived', title: 'Archived', subtitle: 'Hidden legacy record' },
]

export const TONE_OPTIONS: Array<{ value: ProjectTone; title: string; subtitle: string }> = [
  { value: 'visual-blue', title: 'Electric Blue', subtitle: 'Soft blue backdrop' },
  { value: 'visual-cream', title: 'Warm Cream', subtitle: 'Editorial stone surface' },
  { value: 'visual-navy', title: 'Deep Navy', subtitle: 'High-contrast dark surface' },
  { value: 'visual-violet', title: 'Soft Violet', subtitle: 'Creative studio accent' },
]

export const MOCKUP_OPTIONS: Array<{ value: ProjectMockupStyle; title: string; subtitle: string }> = [
  {
    value: 'slate-macbook',
    title: 'Slate MacBook',
    subtitle: 'Photorealistic dark slate MacBook Pro frame (Original Ratio)',
  },
  {
    value: 'studio-glass',
    title: 'Studio Glass',
    subtitle: 'Floating glass display with studio spotlight (Original Ratio)',
  },
  {
    value: 'volcanic-laptop',
    title: 'Volcanic Laptop',
    subtitle: 'Tilted 3D laptop over volcanic rock in warm glow',
  },
  {
    value: 'neon-tablet',
    title: 'Neon Tablet',
    subtitle: 'Hand-held tablet in neon cyan studio light',
  },
  {
    value: 'graphite-laptop',
    title: 'Graphite Laptop',
    subtitle: 'Dramatic close-up crop on dark graphite laptop',
  },
  {
    value: 'none',
    title: 'Tanpa Mockup',
    subtitle: 'Show uploaded image as-is (for custom cropped banners)',
  },
]

const MOCKUP_BADGE_MAP: Record<ProjectMockupStyle, string | null> = {
  'slate-macbook': 'Mockup: Slate MacBook',
  'studio-glass': 'Mockup: Studio Glass',
  'volcanic-laptop': 'Mockup: Volcanic Laptop',
  'neon-tablet': 'Mockup: Neon Tablet',
  'graphite-laptop': 'Mockup: Graphite Laptop',
  none: null,
}

export function getMockupBadgeLabel(style?: ProjectMockupStyle): string | null {
  return MOCKUP_BADGE_MAP[style ?? 'none'] ?? null
}

export const TONE_BG_CLASS: Record<ProjectTone, string> = {
  'visual-blue': 'bg-soft text-navy',
  'visual-cream': 'bg-[#e8e2d8] text-navy',
  'visual-navy': 'bg-[#14213b] text-white',
  'visual-violet': 'bg-[#e8e3ff] text-navy',
}

export const WEB_DEV_METRIC_PRESET: ProjectMetric[] = [
  { label: 'Lighthouse Score', value: '99/100', detail: 'Core Web Vitals green on mobile & desktop' },
  { label: 'Load Time (LCP)', value: '0.8s', detail: 'Edge-cached assets and streamlined JS payload' },
  { label: 'Conversion Lift', value: '+38%', detail: 'Measured across qualified inquiry flows' },
]

export const MARKETING_METRIC_PRESET: ProjectMetric[] = [
  { label: 'ROAS', value: '4.2x', detail: 'Blended return across search & paid social' },
  { label: 'CPA Reduction', value: '-34%', detail: 'Post creative & landing funnel iteration' },
  { label: 'Qualified Leads', value: '280+', detail: 'Sales-verified inbound pipeline per quarter' },
]

export const WEB_DEV_DEFAULT_SECTIONS: AdminCaseStudySectionInput[] = [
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

export const MARKETING_DEFAULT_SECTIONS: AdminCaseStudySectionInput[] = [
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

export function getAllowedStackGroups(category: ProjectCategory): StackGroup[] {
  return category === 'Performance Marketing'
    ? ['ads', 'analytics']
    : ['language', 'framework', 'backend', 'design']
}

export function categoryToQueryParam(category: ProjectCategory): 'web' | 'marketing' | 'digital' {
  if (category === 'Performance Marketing') return 'marketing'
  if (category === 'Digital Experience') return 'digital'
  return 'web'
}

export function queryParamToCategory(param: string | null): ProjectCategory {
  if (param === 'marketing') return 'Performance Marketing'
  if (param === 'digital') return 'Digital Experience'
  return 'Web Development'
}

export function getCategoryBadgeClass(category: ProjectCategory): string {
  if (category === 'Web Development') return 'bg-soft text-blue'
  if (category === 'Performance Marketing') return 'bg-[#ece8ff] text-violet'
  if (category === 'Digital Experience') return 'bg-emerald-50 text-emerald-800'
  return 'bg-ice text-navy'
}

export function moveArrayItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (target < 0 || target >= items.length) return items
  const copy = [...items]
  const [moved] = copy.splice(index, 1)
  copy.splice(target, 0, moved)
  return copy
}

export function isValidHttpUrl(value: string | null | undefined): boolean {
  const trimmed = value?.trim()
  if (!trimmed) return true
  return /^https?:\/\//i.test(trimmed)
}

export function getStageCategoryTag(sectionLabel: string): string {
  const parts = sectionLabel.split('/')
  const rawTag = parts.length > 1 ? parts.slice(1).join('/').trim() : parts[0]?.trim() || 'STAGE'
  return rawTag.toUpperCase() || 'STAGE'
}

export function normalizeStageLabels(list: AdminCaseStudySectionInput[]): AdminCaseStudySectionInput[] {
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
    return preserveObjectKey(stage, {
      ...stage,
      sectionKey: uniqueKey,
      sectionLabel: `${num} / ${tag}`,
      heading,
    })
  })
}

export function cloneSections(items: AdminCaseStudySectionInput[]): AdminCaseStudySectionInput[] {
  return items.map((s) => ({
    ...s,
    shortSummary: s.shortSummary ?? null,
    deliverables: [...(s.deliverables ?? [])],
    images: (s.images ?? []).map((img) => ({ ...img })),
  }))
}

export function getSectionPreset(preset: 'webdev' | 'marketing'): AdminCaseStudySectionInput[] {
  return normalizeStageLabels(
    cloneSections(preset === 'webdev' ? WEB_DEV_DEFAULT_SECTIONS : MARKETING_DEFAULT_SECTIONS),
  )
}

export function getDefaultSectionsForCategory(category: ProjectCategory): AdminCaseStudySectionInput[] {
  return cloneSections(
    category === 'Performance Marketing' ? MARKETING_DEFAULT_SECTIONS : WEB_DEV_DEFAULT_SECTIONS,
  )
}

export function buildEmptyStage(index: number): AdminCaseStudySectionInput {
  const num = String(index + 3).padStart(2, '0')
  return {
    sectionKey: `additional-step-${num}`,
    sectionLabel: `${num} / STAGE`,
    heading: `Additional Step ${num}`,
    shortSummary: null,
    text: '',
    deliverables: [],
    images: [],
    isNotice: false,
  }
}

export function emptyProjectInput(nextSort: number, category: ProjectCategory = 'Web Development'): AdminProjectInput {
  return {
    slug: '',
    name: '',
    industry: '',
    category,
    services: '',
    overview: '',
    tone: category === 'Performance Marketing' ? 'visual-navy' : 'visual-blue',
    mockupStyle: 'slate-macbook',
    mockupFit: DEFAULT_MOCKUP_FIT,
    backdropText: null,
    backdropMetaLeft: null,
    backdropMetaRight: null,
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
    isFeaturedHome: true,
    status: 'draft',
    sortOrder: nextSort,
  }
}

export const INITIAL_FORM = emptyProjectInput(1, 'Web Development')

export function projectToForm(project: AdminProject): AdminProjectInput {
  return {
    id: project.id,
    slug: project.slug,
    name: project.name,
    industry: project.industry,
    category: project.category,
    services: project.services,
    overview: project.overview,
    tone: project.tone,
    mockupStyle: project.mockupStyle ?? 'none',
    mockupFit: sanitizeMockupFit(project.mockupFit),
    backdropText: project.backdropText ?? null,
    backdropMetaLeft: project.backdropMetaLeft ?? null,
    backdropMetaRight: project.backdropMetaRight ?? null,
    coverImageUrl: project.coverImageUrl,
    scopeLabel: project.scopeLabel ?? null,
    overviewTitle: project.overviewTitle ?? null,
    overviewImageUrl: project.overviewImageUrl ?? null,
    clientName: project.clientName ?? null,
    timeline: project.timeline ?? null,
    liveUrl: project.liveUrl ?? null,
    repoUrl: project.repoUrl ?? null,
    stackKeys: project.stackKeys.slice(0, MAX_STACK_SELECTION),
    galleryImages: project.galleryImages.map((g) => ({ ...g })),
    metrics: project.metrics.map((m) => ({ ...m })),
    isFictional: project.isFictional,
    isFeaturedHome: project.isFeaturedHome,
    status: project.status,
    sortOrder: project.sortOrder,
  }
}

export function validateAndBuildProjectSave(
  form: AdminProjectInput,
  sections: AdminCaseStudySectionInput[],
): { errors: ProjectFormErrors; summary: string[]; pendingSave?: PendingSaveState } {
  const isMarketingCategory = form.category === 'Performance Marketing'
  const resolvedSlug = form.slug.trim() || slugifyText(form.name)

  const errors: ProjectFormErrors = {}
  const summary: string[] = []

  if (!form.name.trim()) {
    errors.name = 'Project Name is required.'
    summary.push('Project Name is required.')
  } else if (!resolvedSlug) {
    errors.name = 'Project Name must contain letters or numbers to generate a valid URL slug.'
    summary.push('Project Name must contain letters or numbers for a valid URL slug.')
  }

  if (!form.overview.trim()) {
    errors.overview = 'Hero Description is required.'
    summary.push('Hero Description is required.')
  }

  if (!isMarketingCategory && !isValidHttpUrl(form.liveUrl)) {
    errors.liveUrl = 'Live Website URL must start with https:// or http://.'
    summary.push('Live Website URL must start with https:// or http://.')
  }

  if (!form.industry.trim()) {
    errors.industry = 'Industry is required.'
    summary.push('Industry is required.')
  }

  if (!form.services.trim()) {
    errors.services = 'Services Summary is required.'
    summary.push('Services Summary is required.')
  }

  form.metrics.forEach((m, idx) => {
    const num = idx + 1
    if (!m.label.trim()) {
      errors[`metric-label-${idx}`] = 'Label is required.'
      summary.push(`Metric #${num} Label is required.`)
    }
    if (!m.value.trim()) {
      errors[`metric-value-${idx}`] = 'Value is required.'
      summary.push(`Metric #${num} Value is required.`)
    }
  })

  sections.forEach((stage, sIdx) => {
    const stageNum = String(sIdx + 3).padStart(2, '0')
    const stageName = stage.heading.trim() || `Stage ${stageNum}`
    if (!stage.heading.trim()) {
      errors[`stage-heading-${sIdx}`] = `Stage ${stageNum} Heading is required.`
      summary.push(`Stage ${stageNum} Heading is required.`)
    }
    if (!stage.text.trim()) {
      errors[`stage-text-${sIdx}`] = `Stage ${stageNum} Description is required.`
      summary.push(`Stage ${stageNum} (${stageName}) Description is required.`)
    }
    ;(stage.images ?? []).forEach((img, imgIdx) => {
      if (!img.url.trim()) {
        errors[`stage-img-${sIdx}-${imgIdx}`] = 'Upload or choose an image, or remove this visual slot.'
        summary.push(`Stage ${stageNum} (${stageName}) Visual ${String(imgIdx + 1).padStart(2, '0')} is empty.`)
      }
    })
  })

  form.galleryImages.forEach((img, gIdx) => {
    if (!img.url.trim()) {
      errors[`gallery-${gIdx}`] = 'Upload or choose an image, or remove this slot.'
      summary.push(`Legacy Gallery Image ${String(gIdx + 1).padStart(2, '0')} is empty.`)
    }
  })

  if (summary.length > 0) {
    return { errors, summary }
  }

  const resolvedFit = sanitizeMockupFit(form.mockupFit)
  const resolvedBackdrop =
    (form.mockupStyle ?? 'none') === 'volcanic-laptop'
      ? sanitizeBackdropText(form.backdropText) || null
      : null
  const resolvedMetaLeft =
    (form.mockupStyle ?? 'none') === 'volcanic-laptop'
      ? sanitizeBackdropMeta(form.backdropMetaLeft) || null
      : null
  const resolvedMetaRight =
    (form.mockupStyle ?? 'none') === 'volcanic-laptop'
      ? sanitizeBackdropMeta(form.backdropMetaRight) || null
      : null

  const payload: AdminProjectInput = {
    ...form,
    slug: resolvedSlug,
    mockupStyle: form.mockupStyle ?? 'none',
    mockupFit: resolvedFit,
    backdropText: resolvedBackdrop,
    backdropMetaLeft: resolvedMetaLeft,
    backdropMetaRight: resolvedMetaRight,
    scopeLabel: form.scopeLabel?.trim() || null,
    overviewTitle: form.overviewTitle?.trim() || null,
    overviewImageUrl: form.overviewImageUrl?.trim() || null,
    clientName: form.clientName?.trim() || null,
    timeline: form.timeline?.trim() || null,
    liveUrl: isMarketingCategory ? null : form.liveUrl?.trim() || null,
    repoUrl: isMarketingCategory || !isValidHttpUrl(form.repoUrl) ? null : form.repoUrl?.trim() || null,
    stackKeys: form.stackKeys.slice(0, MAX_STACK_SELECTION),
    metrics: form.metrics.map((m) => ({
      label: m.label.trim(),
      value: m.value.trim(),
      ...(m.detail?.trim() ? { detail: m.detail.trim() } : {}),
    })),
    galleryImages: form.galleryImages.map((img) => {
      const cleanImgBackdrop =
        img.mockupStyle === 'volcanic-laptop' ? sanitizeBackdropText(img.backdropText) : ''
      const cleanImgMetaLeft =
        img.mockupStyle === 'volcanic-laptop' ? sanitizeBackdropMeta(img.backdropMetaLeft) : ''
      const cleanImgMetaRight =
        img.mockupStyle === 'volcanic-laptop' ? sanitizeBackdropMeta(img.backdropMetaRight) : ''
      const cleanImgFit = sanitizeMockupFit(img.mockupFit)
      return {
        url: img.url.trim(),
        ...(img.caption?.trim() ? { caption: img.caption.trim() } : {}),
        ...(img.mockupStyle && img.mockupStyle !== 'none' ? { mockupStyle: img.mockupStyle } : {}),
        ...(img.mockupStyle && img.mockupStyle !== 'none' && cleanImgFit !== DEFAULT_MOCKUP_FIT
          ? { mockupFit: cleanImgFit }
          : {}),
        ...(cleanImgBackdrop ? { backdropText: cleanImgBackdrop } : {}),
        ...(cleanImgMetaLeft ? { backdropMetaLeft: cleanImgMetaLeft } : {}),
        ...(cleanImgMetaRight ? { backdropMetaRight: cleanImgMetaRight } : {}),
      }
    }),
  }

  const cleanSections = normalizeStageLabels(
    sections.map((s) => ({
      ...s,
      shortSummary: s.shortSummary?.trim() || null,
      deliverables: (s.deliverables ?? [])
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, MAX_STAGE_DELIVERABLES),
      images: (s.images ?? []).slice(0, 4).map((img) => {
        const cleanImgBackdrop =
          img.mockupStyle === 'volcanic-laptop' ? sanitizeBackdropText(img.backdropText) : ''
        const cleanImgMetaLeft =
          img.mockupStyle === 'volcanic-laptop' ? sanitizeBackdropMeta(img.backdropMetaLeft) : ''
        const cleanImgMetaRight =
          img.mockupStyle === 'volcanic-laptop' ? sanitizeBackdropMeta(img.backdropMetaRight) : ''
        const cleanImgFit = sanitizeMockupFit(img.mockupFit)
        return {
          url: img.url.trim(),
          ...(img.caption?.trim() ? { caption: img.caption.trim() } : {}),
          ...(img.mockupStyle && img.mockupStyle !== 'none' ? { mockupStyle: img.mockupStyle } : {}),
          ...(img.mockupStyle && img.mockupStyle !== 'none' && cleanImgFit !== DEFAULT_MOCKUP_FIT
            ? { mockupFit: cleanImgFit }
            : {}),
          ...(cleanImgBackdrop ? { backdropText: cleanImgBackdrop } : {}),
          ...(cleanImgMetaLeft ? { backdropMetaLeft: cleanImgMetaLeft } : {}),
          ...(cleanImgMetaRight ? { backdropMetaRight: cleanImgMetaRight } : {}),
        }
      }),
    })),
  )

  return {
    errors: {},
    summary: [],
    pendingSave: { payload, sections: cleanSections },
  }
}

export interface MockupFieldState {
  mockupStyle?: ProjectMockupStyle
  mockupFit?: MockupFitMode | null
  backdropText?: string | null
  backdropMetaLeft?: string | null
  backdropMetaRight?: string | null
}

export interface MockupFieldPatch {
  mockupStyle?: ProjectMockupStyle
  mockupFit?: MockupFitMode
  backdropText?: string
  backdropMetaLeft?: string
  backdropMetaRight?: string
}

/** Builds standardized mockup props for AdminImageField slots without duplicating handlers. */
export function buildMockupFieldProps(
  source: MockupFieldState,
  onPatch: (patch: MockupFieldPatch) => void,
  fallbackStyle: ProjectMockupStyle = 'slate-macbook',
) {
  return {
    enableMockupPicker: true,
    mockupStyle: source.mockupStyle ?? fallbackStyle,
    onMockupStyleChange: (mockupStyle: ProjectMockupStyle) => onPatch({ mockupStyle }),
    mockupFit: source.mockupFit ?? DEFAULT_MOCKUP_FIT,
    onMockupFitChange: (mockupFit: MockupFitMode) => onPatch({ mockupFit }),
    backdropText: source.backdropText ?? '',
    onBackdropTextChange: (backdropText: string) => onPatch({ backdropText: sanitizeBackdropText(backdropText) }),
    backdropMetaLeft: source.backdropMetaLeft ?? '',
    onBackdropMetaLeftChange: (backdropMetaLeft: string) =>
      onPatch({ backdropMetaLeft: sanitizeBackdropMeta(backdropMetaLeft) }),
    backdropMetaRight: source.backdropMetaRight ?? '',
    onBackdropMetaRightChange: (backdropMetaRight: string) =>
      onPatch({ backdropMetaRight: sanitizeBackdropMeta(backdropMetaRight) }),
  }
}
