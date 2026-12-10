import { SITE_SETTINGS } from '@/data/site'
import { hasSupabase, supabase } from '@/lib/supabase'
import type {
  AdminCaseStudySectionInput,
  AdminHeaderNotificationData,
  AdminInsight,
  AdminInsightInput,
  AdminLead,
  AdminOverviewStats,
  AdminPageContentRecord,
  AdminProject,
  AdminProjectInput,
  ContentBlock,
  LeadStatus,
  NavItem,
  PageContentSlug,
  PublishStatus,
  SiteSettings,
  SocialLink,
} from '@/types'
import { DEFAULT_MOCKUP_FIT, sanitizeBackdropMeta, sanitizeBackdropText, sanitizeMockupFit } from '@/utils/homography'
import { normalizeSocialLinks, normalizeWhatsappNumberValue } from '@/utils/contentNormalization'
import type { Database, Json } from '@/types/database'
import { parseDeliverables, parseGalleryImages, parseMetrics, parseStackKeys } from '@/utils/projectParsers'
import { normalizeWhatsAppNumber } from '@/utils/whatsapp'

type LeadRow = Database['public']['Tables']['leads']['Row']
type ProjectRow = Database['public']['Tables']['projects']['Row']
type SectionRow = Database['public']['Tables']['case_study_sections']['Row']
type InsightRow = Database['public']['Tables']['insights']['Row']
type PageRow = Database['public']['Tables']['page_contents']['Row']

function getClient() {
  if (!hasSupabase() || !supabase) {
    throw new Error('Supabase is not configured.')
  }
  return supabase
}

function mapLead(row: LeadRow): AdminLead {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? null,
    company: row.company,
    website: row.website,
    service: row.service,
    budget: row.budget,
    details: row.details,
    status: row.status,
    adminNotes: row.admin_notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function mapProject(row: ProjectRow): AdminProject {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    industry: row.industry,
    category: row.category,
    services: row.services,
    overview: row.overview,
    tone: row.tone,
    mockupStyle: row.mockup_style ?? 'none',
    mockupFit: sanitizeMockupFit(row.mockup_fit),
    backdropText: row.mockup_backdrop_text ? sanitizeBackdropText(row.mockup_backdrop_text) : null,
    backdropMetaLeft: row.mockup_backdrop_left ? sanitizeBackdropMeta(row.mockup_backdrop_left) : null,
    backdropMetaRight: row.mockup_backdrop_right ? sanitizeBackdropMeta(row.mockup_backdrop_right) : null,
    coverImageUrl: row.cover_image_url,
    scopeLabel: row.scope_label,
    overviewTitle: row.overview_title,
    overviewImageUrl: row.overview_image_url,
    clientName: row.client_name,
    timeline: row.timeline,
    liveUrl: row.live_url,
    repoUrl: row.repo_url,
    stackKeys: parseStackKeys(row.stack_keys),
    galleryImages: parseGalleryImages(row.gallery_images),
    metrics: parseMetrics(row.metrics),
    isFictional: row.is_fictional,
    isFeaturedHome: row.is_featured_home,
    status: row.status,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function mapInsight(row: InsightRow): AdminInsight {
  return {
    id: row.id,
    slug: row.slug,
    category: row.category,
    publishedDate: row.published_date,
    title: row.title,
    excerpt: row.excerpt,
    coverImageUrl: row.cover_image_url,
    authorName: row.author_name || 'Dexs Editorial Team',
    authorRole: row.author_role || 'Strategy & Growth Team',
    readTime: row.read_time || '4 min read',
    bodyBlocks: Array.isArray(row.body_blocks) ? (row.body_blocks as unknown as ContentBlock[]) : [],
    status: row.status,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function asArray<T>(value: unknown, fallback: T[]): T[] {
  return Array.isArray(value) ? (value as T[]) : fallback
}

function dispatchLeadsUpdatedEvent() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('dexs-admin-leads-updated'))
  }
}

export async function getAdminHeaderNotifications(): Promise<AdminHeaderNotificationData> {
  const client = getClient()
  const [newRes, recentRes] = await Promise.all([
    client.from('leads').select('id', { count: 'exact', head: true }).eq('status', 'new'),
    client.from('leads').select('*').order('created_at', { ascending: false }).limit(5),
  ])

  if (newRes.error) throw new Error(newRes.error.message)
  if (recentRes.error) throw new Error(recentRes.error.message)

  return {
    newCount: newRes.count ?? 0,
    recentLeads: (recentRes.data ?? []).map(mapLead),
  }
}

// 1. Overview
export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  const client = getClient()

  const [leadStatusesRes, projectsRes, insightsRes, recentLeadsRes] = await Promise.all([
    client.from('leads').select('status'),
    client.from('projects').select('id, name, status, updated_at'),
    client.from('insights').select('id, title, status, updated_at'),
    client.from('leads').select('*').order('created_at', { ascending: false }).limit(5),
  ])

  if (leadStatusesRes.error) throw new Error(leadStatusesRes.error.message)
  if (projectsRes.error) throw new Error(projectsRes.error.message)
  if (insightsRes.error) throw new Error(insightsRes.error.message)
  if (recentLeadsRes.error) throw new Error(recentLeadsRes.error.message)

  const leadPipeline: Record<LeadStatus, number> = {
    new: 0,
    contacted: 0,
    qualified: 0,
    archived: 0,
  }
  const leadStatuses = leadStatusesRes.data ?? []
  for (const row of leadStatuses) {
    if (row.status in leadPipeline) {
      leadPipeline[row.status as LeadStatus] += 1
    }
  }

  const projects = projectsRes.data ?? []
  const insights = insightsRes.data ?? []

  const draftItems = [
    ...projects
      .filter((p) => p.status === 'draft')
      .map((p) => ({ type: 'project' as const, id: p.id, title: p.name, updatedAt: p.updated_at })),
    ...insights
      .filter((i) => i.status === 'draft')
      .map((i) => ({ type: 'insight' as const, id: i.id, title: i.title, updatedAt: i.updated_at })),
  ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  return {
    totalLeads: leadStatuses.length,
    newLeads: leadPipeline.new,
    publishedProjects: projects.filter((p) => p.status === 'published').length,
    draftProjects: projects.filter((p) => p.status === 'draft').length,
    publishedInsights: insights.filter((i) => i.status === 'published').length,
    draftInsights: insights.filter((i) => i.status === 'draft').length,
    recentLeads: (recentLeadsRes.data ?? []).map(mapLead),
    leadPipeline,
    draftItems,
  }
}

// 2. Leads CRUD
export async function listLeads(statusFilter?: LeadStatus | 'all'): Promise<AdminLead[]> {
  const client = getClient()
  let query = client.from('leads').select('*').order('created_at', { ascending: false })
  if (statusFilter && statusFilter !== 'all') {
    query = query.eq('status', statusFilter)
  }
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapLead)
}

export async function updateLead(
  id: string,
  patch: { status: LeadStatus; adminNotes: string | null },
): Promise<AdminLead> {
  const client = getClient()
  const { data, error } = await client
    .from('leads')
    .update({ status: patch.status, admin_notes: patch.adminNotes })
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  dispatchLeadsUpdatedEvent()
  return mapLead(data)
}

export async function deleteLead(id: string): Promise<void> {
  const client = getClient()
  const { error } = await client.from('leads').delete().eq('id', id)
  if (error) throw new Error(error.message)
  dispatchLeadsUpdatedEvent()
}

// 3. Projects + Case Study Sections CRUD
export async function listAllProjects(): Promise<AdminProject[]> {
  const client = getClient()
  const { data, error } = await client
    .from('projects')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapProject)
}

export async function getAdminProjectDetail(id: string): Promise<{
  project: AdminProject
  sections: AdminCaseStudySectionInput[]
}> {
  const client = getClient()
  const [{ data: projectRow, error: projErr }, { data: sectionRows, error: secErr }] = await Promise.all([
    client.from('projects').select('*').eq('id', id).single(),
    client.from('case_study_sections').select('*').eq('project_id', id).order('sort_order', { ascending: true }),
  ])

  if (projErr) throw new Error(projErr.message)
  if (secErr) throw new Error(secErr.message)

  return {
    project: mapProject(projectRow),
    sections: (sectionRows ?? []).map((row: SectionRow) => ({
      id: row.id,
      sectionKey: row.section_key,
      sectionLabel: row.section_label,
      heading: row.heading,
      shortSummary: row.short_summary,
      text: row.text,
      deliverables: parseDeliverables(row.deliverables),
      images: parseGalleryImages(row.images),
      isNotice: row.is_notice,
    })),
  }
}

export async function saveProject(
  input: AdminProjectInput,
  sections: AdminCaseStudySectionInput[],
): Promise<AdminProject> {
  const client = getClient()

  const normalizedKeys = new Set<string>()
  for (const s of sections) {
    const key = s.sectionKey.trim()
    if (!key) {
      throw new Error('Every case study section must have a Section Key.')
    }
    if (normalizedKeys.has(key)) {
      throw new Error(`Duplicate Section Key "${key}". Section keys must be unique per project.`)
    }
    normalizedKeys.add(key)
  }

  const cleanBackdropText = sanitizeBackdropText(input.backdropText)
  const cleanMetaLeft = sanitizeBackdropMeta(input.backdropMetaLeft)
  const cleanMetaRight = sanitizeBackdropMeta(input.backdropMetaRight)
  const cleanFit = sanitizeMockupFit(input.mockupFit)

  const payload = {
    slug: input.slug.trim(),
    name: input.name.trim(),
    industry: input.industry.trim(),
    category: input.category,
    services: input.services.trim(),
    overview: input.overview.trim(),
    tone: input.tone,
    mockup_style: input.mockupStyle ?? 'none',
    mockup_fit: input.mockupStyle && input.mockupStyle !== 'none' && cleanFit !== DEFAULT_MOCKUP_FIT ? cleanFit : null,
    mockup_backdrop_text: input.mockupStyle === 'volcanic-laptop' && cleanBackdropText ? cleanBackdropText : null,
    mockup_backdrop_left: input.mockupStyle === 'volcanic-laptop' && cleanMetaLeft ? cleanMetaLeft : null,
    mockup_backdrop_right: input.mockupStyle === 'volcanic-laptop' && cleanMetaRight ? cleanMetaRight : null,
    cover_image_url: input.coverImageUrl?.trim() || null,
    scope_label: input.scopeLabel?.trim() || null,
    overview_title: input.overviewTitle?.trim() || null,
    overview_image_url: input.overviewImageUrl?.trim() || null,
    client_name: input.clientName?.trim() || null,
    timeline: input.timeline?.trim() || null,
    live_url: input.liveUrl?.trim() || null,
    repo_url: input.repoUrl?.trim() || null,
    stack_keys: input.stackKeys as unknown as Json,
    gallery_images: input.galleryImages as unknown as Json,
    metrics: input.metrics as unknown as Json,
    is_fictional: input.isFictional,
    is_featured_home: input.isFeaturedHome,
    status: input.status,
    sort_order: input.sortOrder,
  }

  const persistProjectRow = async (record: typeof payload) => {
    if (input.id) {
      return client.from('projects').update(record).eq('id', input.id).select('*').single()
    }
    return client.from('projects').insert(record).select('*').single()
  }

  let { data: savedRowData, error: saveError } = await persistProjectRow(payload)
  if (saveError && /mockup_backdrop_|mockup_fit/i.test(saveError.message)) {
    const {
      mockup_backdrop_text: _omittedText,
      mockup_backdrop_left: _omittedLeft,
      mockup_backdrop_right: _omittedRight,
      mockup_fit: _omittedFit,
      ...fallbackPayload
    } = payload
    const retryResult = await persistProjectRow(fallbackPayload as typeof payload)
    savedRowData = retryResult.data
    saveError = retryResult.error
  }
  if (saveError || !savedRowData) {
    throw new Error(saveError?.message ?? 'Failed to save project.')
  }
  const savedRow = savedRowData

  const { error: delSecErr } = await client.from('case_study_sections').delete().eq('project_id', savedRow.id)
  if (delSecErr) throw new Error(delSecErr.message)

  if (sections.length > 0) {
    const rowsToInsert = sections.map((s, idx) => ({
      project_id: savedRow.id,
      section_key: s.sectionKey.trim(),
      section_label: s.sectionLabel.trim(),
      heading: s.heading.trim(),
      short_summary: s.shortSummary?.trim() || null,
      text: s.text.trim(),
      deliverables: parseDeliverables(s.deliverables ?? []) as unknown as Json,
      images: parseGalleryImages(s.images ?? []) as unknown as Json,
      is_notice: s.isNotice,
      sort_order: idx + 1,
    }))
    const { error: insSecErr } = await client.from('case_study_sections').insert(rowsToInsert)
    if (insSecErr) throw new Error(insSecErr.message)
  }

  return mapProject(savedRow)
}

export async function deleteProject(id: string): Promise<void> {
  const client = getClient()
  const { error } = await client.from('projects').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function updateProjectStatus(id: string, status: PublishStatus): Promise<AdminProject> {
  const client = getClient()
  const { data, error } = await client.from('projects').update({ status }).eq('id', id).select('*').single()
  if (error) throw new Error(error.message)
  return mapProject(data)
}

export async function duplicateProject(id: string): Promise<AdminProject> {
  const { project, sections } = await getAdminProjectDetail(id)
  const suffix = Date.now().toString().slice(-4)
  return saveProject(
    {
      slug: `${project.slug}-copy-${suffix}`,
      name: `${project.name} (Copy)`,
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
      stackKeys: [...project.stackKeys],
      galleryImages: project.galleryImages.map((g) => ({ ...g })),
      metrics: project.metrics.map((m) => ({ ...m })),
      isFictional: project.isFictional,
      isFeaturedHome: false,
      status: 'draft',
      sortOrder: project.sortOrder + 1,
    },
    sections.map((section) => ({
      sectionKey: section.sectionKey,
      sectionLabel: section.sectionLabel,
      heading: section.heading,
      shortSummary: section.shortSummary ?? null,
      text: section.text,
      deliverables: section.deliverables ? [...section.deliverables] : [],
      images: section.images ? section.images.map((img) => ({ ...img })) : [],
      isNotice: section.isNotice,
    })),
  )
}

// 4. Insights CRUD
export async function listAllInsights(): Promise<AdminInsight[]> {
  const client = getClient()
  const { data, error } = await client
    .from('insights')
    .select('*')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map(mapInsight)
}

export async function saveInsight(input: AdminInsightInput): Promise<AdminInsight> {
  const client = getClient()
  const payload = {
    slug: input.slug.trim(),
    category: input.category.trim(),
    published_date: input.publishedDate.trim(),
    title: input.title.trim(),
    excerpt: input.excerpt.trim(),
    cover_image_url: input.coverImageUrl?.trim() || null,
    author_name: input.authorName?.trim() || 'Dexs Editorial Team',
    author_role: input.authorRole?.trim() || 'Strategy & Growth Team',
    read_time: input.readTime?.trim() || '4 min read',
    body_blocks: input.bodyBlocks as unknown as Json,
    status: input.status,
    sort_order: input.sortOrder,
  }

  if (input.id) {
    const { data, error } = await client.from('insights').update(payload).eq('id', input.id).select('*').single()
    if (error) throw new Error(error.message)
    return mapInsight(data)
  }

  const { data, error } = await client.from('insights').insert(payload).select('*').single()
  if (error) throw new Error(error.message)
  return mapInsight(data)
}

export async function deleteInsight(id: string): Promise<void> {
  const client = getClient()
  const { error } = await client.from('insights').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function updateInsightStatus(id: string, status: PublishStatus): Promise<AdminInsight> {
  const client = getClient()
  const { data, error } = await client.from('insights').update({ status }).eq('id', id).select('*').single()
  if (error) throw new Error(error.message)
  return mapInsight(data)
}

export async function duplicateInsight(id: string): Promise<AdminInsight> {
  const client = getClient()
  const { data, error } = await client.from('insights').select('*').eq('id', id).single()
  if (error) throw new Error(error.message)

  const original = mapInsight(data)
  const suffix = Date.now().toString().slice(-4)

  return saveInsight({
    slug: `${original.slug}-copy-${suffix}`,
    category: original.category,
    publishedDate: original.publishedDate,
    title: `${original.title} (Copy)`,
    excerpt: original.excerpt,
    coverImageUrl: original.coverImageUrl,
    authorName: original.authorName,
    authorRole: original.authorRole,
    readTime: original.readTime,
    bodyBlocks: original.bodyBlocks.map((b) => ({ ...b })),
    status: 'draft',
    sortOrder: original.sortOrder + 1,
  })
}

// 5. Page Contents CRUD
export async function listPageContents(): Promise<AdminPageContentRecord[]> {
  const client = getClient()
  const { data, error } = await client.from('page_contents').select('*')
  if (error) throw new Error(error.message)

  return (data ?? []).map((row: PageRow) => ({
    slug: row.slug as PageContentSlug,
    data: (row.data && typeof row.data === 'object' ? row.data : {}) as Record<string, unknown>,
    updatedAt: row.updated_at,
  }))
}

export async function savePageContent(slug: PageContentSlug, data: Record<string, unknown>): Promise<AdminPageContentRecord> {
  const client = getClient()
  const { data: saved, error } = await client
    .from('page_contents')
    .upsert({ slug, data: data as Json }, { onConflict: 'slug' })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return {
    slug: saved.slug as PageContentSlug,
    data: (saved.data && typeof saved.data === 'object' ? saved.data : {}) as Record<string, unknown>,
    updatedAt: saved.updated_at,
  }
}

// 6. Site Settings
export async function getAdminSiteSettings(): Promise<SiteSettings> {
  const client = getClient()
  const { data, error } = await client.from('site_settings').select('*').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) {
    return {
      ...SITE_SETTINGS,
      workDisclaimer: 'All work shown is fictional concept work created to demonstrate our approach.',
      robotsIndex: false,
    }
  }

  return {
    siteName: data.site_name || SITE_SETTINGS.siteName,
    tagline: data.tagline || SITE_SETTINGS.tagline,
    officeAddress:
      ((data as Record<string, unknown>).office_address as string | undefined) ||
      SITE_SETTINGS.officeAddress,
    contactEmail: data.contact_email || SITE_SETTINGS.contactEmail,
    whatsappNumber: normalizeWhatsappNumberValue(data.whatsapp_number),
    whatsappMessage: data.whatsapp_message ?? SITE_SETTINGS.whatsappMessage ?? '',
    responseTimeText: data.response_time_text || SITE_SETTINGS.responseTimeText,
    copyrightStartYear: data.copyright_start_year ?? SITE_SETTINGS.copyrightStartYear,
    workDisclaimer: data.work_disclaimer,
    robotsIndex: data.robots_index,
    navLinks: asArray<NavItem>(data.nav_links, SITE_SETTINGS.navLinks),
    footerServices: asArray<NavItem>(data.footer_services, SITE_SETTINGS.footerServices),
    footerCompany: asArray<NavItem>(data.footer_company, SITE_SETTINGS.footerCompany),
    socialLinks: normalizeSocialLinks(asArray<SocialLink>(data.social_links, SITE_SETTINGS.socialLinks)),
    legalLinks: asArray<SocialLink>(data.legal_links, SITE_SETTINGS.legalLinks),
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<SiteSettings> {
  const client = getClient()
  const payload = {
    id: 1,
    site_name: settings.siteName.trim(),
    tagline: settings.tagline.trim(),
    contact_email: settings.contactEmail.trim(),
    whatsapp_number: normalizeWhatsAppNumber(settings.whatsappNumber),
    whatsapp_message: (settings.whatsappMessage ?? '').trim(),
    response_time_text: settings.responseTimeText.trim(),
    copyright_start_year: settings.copyrightStartYear,
    work_disclaimer: (settings.workDisclaimer ?? '').trim(),
    robots_index: Boolean(settings.robotsIndex),
    nav_links: settings.navLinks as unknown as Json,
    footer_services: settings.footerServices as unknown as Json,
    footer_company: settings.footerCompany as unknown as Json,
    social_links: settings.socialLinks as unknown as Json,
    legal_links: settings.legalLinks as unknown as Json,
  }

  const { error } = await client.from('site_settings').upsert(payload, { onConflict: 'id' })
  if (error) throw new Error(error.message)
  return getAdminSiteSettings()
}
