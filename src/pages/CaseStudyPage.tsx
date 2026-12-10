import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { usePageMeta } from '@/hooks/usePageMeta'
import { localizeProjectDetail, useLanguage } from '@/i18n'
import type { CaseStudySection, ProjectDetail, ProjectGalleryImage } from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { CtaSection } from '@/components/ui/CtaSection'
import { ReadingProgressBar } from '@/components/ui/ReadingProgressBar'
import { CaseStudySectionHeader } from '@/components/work/CaseStudySectionHeader'
import { ProjectCard } from '@/components/work/ProjectCard'
import { ProjectGallery } from '@/components/work/ProjectGallery'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import { ProjectVisual } from '@/components/work/ProjectVisual'
import { StackLogoBadge } from '@/components/work/StackLogoRegistry'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import NotFoundPage from './NotFoundPage'

const LEGACY_SECTION_KEYS = new Set(['overview', 'challenge', 'strategy', 'execution', 'results', 'learnings'])
const NEW_PROCESS_KEYS = new Set([
  'design',
  'development',
  'testing-deploy',
  'documentation',
  'research-strategy',
  'creatives-landing',
  'launch-optimization',
  'reports-playbook',
])

interface LightboxPhoto {
  id: string
  tag: string
  title: string
  url: string
  caption?: string
}

function safeExternalHttpUrl(raw?: string | null): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  return /^https?:\/\//i.test(trimmed) ? trimmed : null
}

function StageImageGrid({
  images,
  sectionTitle,
  sectionLabel,
  projectName,
  onSelect,
}: {
  images: ProjectGalleryImage[]
  sectionTitle: string
  sectionLabel: string
  projectName: string
  onSelect: (imageId: string) => void
}) {
  const { t } = useLanguage()
  const count = Math.min(4, images.length)
  if (count === 0) return null

  const visible = images.slice(0, 4)

  const gridClass = count === 1 ? 'grid grid-cols-1 gap-4' : count === 4 ? 'grid grid-cols-1 gap-4 sm:grid-cols-2' : 'grid grid-cols-1 gap-4 md:grid-cols-2'

  return (
    <div className={gridClass}>
      {visible.map((img, idx) => {
        const isWide = count === 1 || (count === 3 && idx === 0)
        const frameId = `${sectionLabel}-${idx}`
        return (
          <button
            key={`${img.url}-${idx}`}
            type="button"
            onClick={() => onSelect(frameId)}
            aria-label={`${t.caseStudy.enlargePrefix} ${sectionTitle} ${t.caseStudy.imageWord} ${idx + 1}${img.caption ? `: ${img.caption}` : ''}`}
            className={`group flex w-full flex-col overflow-hidden rounded-none bg-ice text-left transition hover:-translate-y-0.5 ${
              isWide
                ? `min-h-[230px] sm:aspect-[16/9] sm:min-h-0 ${count === 3 ? 'md:col-span-2' : ''}`
                : 'min-h-[220px] sm:aspect-[4/3] sm:min-h-0'
            }`}
          >
            <div className="relative flex-1 overflow-hidden">
              {img.mockupStyle && img.mockupStyle !== 'none' ? (
                <ProjectMockupFrame
                  imageUrl={img.url}
                  alt={img.caption || `${sectionTitle} visual ${idx + 1}`}
                  style={img.mockupStyle}
                  projectName={projectName}
                  mockupFit={img.mockupFit}
                  backdropText={img.backdropText}
                  backdropMetaLeft={img.backdropMetaLeft}
                  backdropMetaRight={img.backdropMetaRight}
                  variant="hero"
                />
              ) : (
                <img
                  src={resolveMediaUrl(img.url)}
                  alt={img.caption || `${sectionTitle} visual ${idx + 1}`}
                  className="cover-zoom-img h-full w-full object-cover"
                  loading="lazy"
                />
              )}
              <span
                aria-hidden="true"
                className="absolute top-3.5 right-3.5 z-20 inline-flex rounded-none bg-white/95 px-3 py-1 text-[11px] font-semibold text-navy shadow-xs"
              >
                {t.caseStudy.clickToEnlarge}
              </span>
            </div>
            {img.caption && (
              <p className="border-t border-line/50 bg-ice px-4 py-3 text-xs leading-relaxed text-slate">
                {img.caption}
              </p>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default function CaseStudyPage() {
  const rawProject = useLoaderData() as ProjectDetail | null
  const { lang, t } = useLanguage()
  const project = useMemo(() => (rawProject ? localizeProjectDetail(rawProject, lang) : null), [rawProject, lang])
  usePageMeta(
    project ? `${project.name} | Dexs Digital` : t.meta.notFound.title,
    project?.overview,
    { ogImage: project?.coverImageUrl || project?.overviewImageUrl },
  )

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const lastTriggerRef = useRef<HTMLElement | null>(null)

  const isMarketing = project?.category === 'Performance Marketing'

  const displaySections = useMemo<CaseStudySection[]>(() => {
    if (!project) return []
    const hasNewStage = project.sections.some(
      (s) => (s.deliverables && s.deliverables.length > 0) || NEW_PROCESS_KEYS.has(s.sectionKey),
    )
    return hasNewStage
      ? project.sections.filter((s) => !LEGACY_SECTION_KEYS.has(s.sectionKey))
      : project.sections
  }, [project])

  const lightboxPhotos = useMemo<LightboxPhoto[]>(() => {
    if (!project) return []
    const list: LightboxPhoto[] = []

    const overviewVisualUrl = project.overviewImageUrl?.trim() || project.coverImageUrl?.trim() || ''
    if (overviewVisualUrl) {
      list.push({
        id: 'overview-hero',
        tag: t.caseStudy.overviewEyebrow,
        title: project.overviewTitle?.trim() || project.name,
        url: overviewVisualUrl,
        caption: project.overview,
      })
    }

    for (const sec of displaySections) {
      const stageImgs = (sec.images ?? []).slice(0, 4)
      stageImgs.forEach((img, idx) => {
        list.push({
          id: `${sec.sectionLabel}-${idx}`,
          tag: sec.sectionLabel,
          title: sec.heading,
          url: img.url,
          caption: img.caption,
        })
      })
    }
    return list
  }, [project, displaySections, t.caseStudy.overviewEyebrow])

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null)
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus()
    })
  }, [])

  useEffect(() => {
    if (lightboxIndex === null) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus()
    })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeLightbox()
      } else if (event.key === 'ArrowLeft' && lightboxPhotos.length > 1) {
        event.preventDefault()
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + lightboxPhotos.length) % lightboxPhotos.length,
        )
      } else if (event.key === 'ArrowRight' && lightboxPhotos.length > 1) {
        event.preventDefault()
        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % lightboxPhotos.length))
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxIndex, lightboxPhotos.length, closeLightbox])

  if (!project) {
    return <NotFoundPage />
  }

  const liveUrl = safeExternalHttpUrl(project.liveUrl)
  const repoUrl = safeExternalHttpUrl(project.repoUrl)
  const hasTimeline = Boolean(project.timeline && project.timeline.trim())
  const scopePill = project.scopeLabel?.trim() || project.services.split(',')[0]?.trim() || project.category
  const overviewHeading = project.overviewTitle?.trim() || project.name
  const overviewRightText =
    overviewHeading.toLowerCase() === project.overview.trim().toLowerCase()
      ? `${t.caseStudy.builtForPrefix} ${project.industry.toLowerCase()} — ${project.services}.`
      : project.overview

  const overviewVisualUrl = project.overviewImageUrl?.trim() || project.coverImageUrl?.trim() || null
  const hasAnyStageImages = displaySections.some((sec) => (sec.images?.length ?? 0) > 0)

  const splitMetricsBeforeLastStage = displaySections.length >= 4
  const leadingSections = splitMetricsBeforeLastStage ? displaySections.slice(0, -1) : displaySections
  const finalSection = splitMetricsBeforeLastStage ? displaySections[displaySections.length - 1] : null

  const metricsColsClass =
    project.metrics.length >= 4
      ? 'md:grid-cols-2 lg:grid-cols-4'
      : project.metrics.length === 2
        ? 'md:grid-cols-2'
        : 'md:grid-cols-3'

  function openLightboxById(targetId: string) {
    lastTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const idx = lightboxPhotos.findIndex((item) => item.id === targetId)
    if (idx !== -1) {
      setLightboxIndex(idx)
    }
  }

  function renderStageSection(section: CaseStudySection) {
    const deliverables = section.deliverables ?? []
    const stageImages = (section.images ?? []).slice(0, 4)

    return (
      <article key={section.sectionKey} id={`step-${section.sectionKey}`} className="scroll-mt-28 space-y-6">
        <CaseStudySectionHeader
          eyebrow={section.sectionLabel}
          title={section.heading}
          description={section.isNotice ? undefined : section.text}
          noticeText={section.isNotice ? section.text : undefined}
          rightSlot={
            deliverables.length > 0 ? (
              <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 lg:justify-end">
                {deliverables.map((item) => (
                  <span
                    key={item}
                    className="inline-flex shrink-0 items-center whitespace-nowrap rounded-none bg-ice px-3.5 py-1.5 text-xs font-medium text-navy"
                  >
                    {item}
                  </span>
                ))}
              </div>
            ) : undefined
          }
        />

        <StageImageGrid
          images={stageImages}
          sectionTitle={section.heading}
          sectionLabel={section.sectionLabel}
          projectName={project?.name ?? ''}
          onSelect={openLightboxById}
        />
      </article>
    )
  }

  function renderOutcomesBlock() {
    if (!project || project.metrics.length === 0) return null
    return (
      <section
        id="outcomes"
        aria-labelledby="outcomes-heading"
        className={`space-y-8 rounded-none p-7 sm:p-10 ${
          isMarketing ? 'surface-dark bg-navy text-white' : 'bg-soft/45 text-navy'
        }`}
      >
        <CaseStudySectionHeader
          eyebrow={t.caseStudy.outcomesEyebrow}
          title={isMarketing ? t.caseStudy.outcomesTitleMarketing : t.caseStudy.outcomesTitleWeb}
          titleId="outcomes-heading"
          dark={Boolean(isMarketing)}
          rightSlot={
            <span
              className={`inline-flex items-center rounded-none px-3.5 py-1.5 text-xs font-semibold ${
                isMarketing ? 'bg-white/10 text-eyebrow-light' : 'bg-white text-blue'
              }`}
            >
              {project.isFictional ? t.caseStudy.sampleBenchmark : t.caseStudy.verifiedOutcomes}
            </span>
          }
        />

        <div className={`grid grid-cols-1 gap-4 ${metricsColsClass}`}>
          {project.metrics.map((metric, idx) => (
            <div
              key={`${metric.label}-${idx}`}
              className={`rounded-none p-6 text-center sm:p-8 ${
                isMarketing ? 'bg-white/10 text-white' : 'bg-ice text-navy'
              }`}
            >
              <p
                className={`font-display text-3xl font-bold tracking-[-0.025em] tabular-nums sm:text-4xl ${
                  isMarketing ? 'text-white' : 'text-blue'
                }`}
              >
                {metric.value}
              </p>
              <p className={`mt-2 text-sm font-medium ${isMarketing ? 'text-white/90' : 'text-navy'}`}>
                {metric.label}
              </p>
              {metric.detail && (
                <p className={`mt-2 text-xs leading-relaxed ${isMarketing ? 'text-white/70' : 'text-slate'}`}>
                  {metric.detail}
                </p>
              )}
            </div>
          ))}
        </div>

        {project.isFictional && (
          <p className={`text-left text-xs ${isMarketing ? 'text-white/65' : 'text-slate'}`}>
            {t.caseStudy.conceptFootnote}
          </p>
        )}
      </section>
    )
  }

  const activeLightbox =
    lightboxIndex !== null && lightboxPhotos[lightboxIndex] ? lightboxPhotos[lightboxIndex] : null

  return (
    <>
      <ReadingProgressBar />

      {/* 1. Dark Split Hero */}
      <section className="surface-dark relative overflow-hidden bg-navy py-16 text-white sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 h-96 w-96 rounded-none opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, #245bdb 0%, transparent 70%)' }}
        />

        <div className="shell relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <Link
              to="/work"
              className="inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-white/75 transition-colors hover:text-white"
            >
              <span aria-hidden="true">←</span>
              <span>{t.caseStudy.backToWork}</span>
            </Link>

            <div>
              <span className="inline-flex rounded-none bg-white/10 px-4 py-1.5 text-xs font-medium tracking-[0.12em] text-eyebrow-light">
                {project.isFictional
                  ? `${(t.work.filterLabels[project.category] ?? project.category).toUpperCase()} / ${t.caseStudy.conceptShowcase}`
                  : (t.work.filterLabels[project.category] ?? project.category).toUpperCase()}
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-[clamp(36px,5vw,60px)] font-bold tracking-[-0.035em] text-white">
                {project.name}
              </h1>
              <div>
                <span className="inline-flex rounded-none bg-blue/25 px-3.5 py-1 text-xs font-medium text-eyebrow-light">
                  {scopePill}
                </span>
              </div>
            </div>

            <p className="text-base leading-[1.7] font-normal text-white/80 sm:text-lg">{project.overview}</p>

            {!isMarketing && (liveUrl || repoUrl) && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {liveUrl && (
                  <a
                    href={liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-lift inline-flex min-h-11 items-center gap-2 rounded-none bg-blue px-6 py-3 text-sm font-medium text-white hover:bg-blue-hover"
                  >
                    <span>{t.caseStudy.visitLiveSite}</span>
                    <ArrowIcon />
                  </a>
                )}
                {repoUrl && (
                  <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-none bg-white/10 px-5 py-3 text-sm font-medium text-white hover:bg-white/20"
                  >
                    <span>{t.caseStudy.viewRepository}</span>
                    <ArrowIcon />
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div
              className={`w-full overflow-hidden rounded-none text-navy shadow-2xl [&_.project-visual]:!h-full [&_.project-visual]:!w-full ${
                project.coverImageUrl ? 'aspect-[16/10]' : 'min-h-[250px] sm:aspect-[16/10] sm:min-h-0'
              }`}
            >
              <ProjectVisual project={project} />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Project Info Bar */}
      <section className="shell pt-10 sm:pt-14">
        <dl
          className={`grid w-full grid-cols-1 divide-y divide-line/60 rounded-none bg-ice xs:grid-cols-2 xs:divide-y-0 md:divide-x ${
            hasTimeline ? 'md:grid-cols-4' : 'md:grid-cols-3'
          }`}
        >
          <div className="flex flex-col items-center justify-center px-5 py-6 text-center md:px-6 md:py-8">
            <dt className="text-[11px] font-medium tracking-[0.12em] text-slate uppercase">{t.caseStudy.clientLabel}</dt>
            <dd className="mt-1.5 font-display text-sm font-semibold text-navy sm:text-base">
              {project.clientName || project.industry}
            </dd>
          </div>
          <div className="flex flex-col items-center justify-center px-5 py-6 text-center md:px-6 md:py-8">
            <dt className="text-[11px] font-medium tracking-[0.12em] text-slate uppercase">{t.caseStudy.industryLabel}</dt>
            <dd className="mt-1.5 font-display text-sm font-semibold text-navy sm:text-base">{project.industry}</dd>
          </div>
          <div className="flex flex-col items-center justify-center px-5 py-6 text-center md:px-6 md:py-8">
            <dt className="text-[11px] font-medium tracking-[0.12em] text-slate uppercase">{t.caseStudy.servicesLabel}</dt>
            <dd className="mt-1.5 font-display text-sm font-semibold text-navy sm:text-base">{project.services}</dd>
          </div>
          {hasTimeline && (
            <div className="flex flex-col items-center justify-center px-5 py-6 text-center md:px-6 md:py-8">
              <dt className="text-[11px] font-medium tracking-[0.12em] text-slate uppercase">{t.caseStudy.timelineLabel}</dt>
              <dd className="mt-1.5 font-display text-sm font-semibold text-navy sm:text-base">{project.timeline}</dd>
            </div>
          )}
        </dl>
      </section>

      {/* 3. 01 / OVERVIEW + Merged Tech Stack */}
      <section id="overview" className="shell space-y-10 py-14 sm:py-20">
        <CaseStudySectionHeader
          eyebrow={t.caseStudy.overviewEyebrow}
          title={overviewHeading}
          rightSlot={
            <p className="max-w-md text-left text-sm leading-[1.65] font-normal text-slate sm:text-base">
              {overviewRightText}
            </p>
          }
        />

        {overviewVisualUrl ? (
          <button
            type="button"
            onClick={() => openLightboxById('overview-hero')}
            aria-label={`${t.caseStudy.enlargePrefix} ${project.name} ${t.caseStudy.overviewVisualSuffix}`}
            className="group relative block aspect-[16/9] w-full overflow-hidden rounded-none bg-ice text-left shadow-[0_20px_50px_-24px_rgba(17,24,39,0.18)]"
          >
            <ProjectMockupFrame
              imageUrl={overviewVisualUrl}
              alt={`${project.name} overview`}
              style={project.mockupStyle ?? 'none'}
              projectName={project.name}
              mockupFit={project.mockupFit}
              backdropText={project.backdropText}
              backdropMetaLeft={project.backdropMetaLeft}
              backdropMetaRight={project.backdropMetaRight}
              variant="overview"
            />
            <span
              aria-hidden="true"
              className="absolute top-4 right-4 z-20 inline-flex rounded-none bg-white/95 px-3.5 py-1.5 text-[11px] font-semibold text-navy shadow-xs"
            >
              {t.caseStudy.clickToEnlarge}
            </span>
          </button>
        ) : (
          <div className="min-h-[260px] w-full overflow-hidden rounded-none text-navy shadow-[0_20px_50px_-24px_rgba(17,24,39,0.18)] sm:aspect-[16/9] sm:min-h-0 [&_.project-visual]:!h-full [&_.project-visual]:!w-full">
            <ProjectVisual project={project} large />
          </div>
        )}

        {project.stackKeys.length > 0 && (
          <div id="stack" className="space-y-8 border-t border-line/60 pt-8 sm:pt-10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.16em] text-navy uppercase">
                <span className="h-1.5 w-1.5 shrink-0 rounded-none bg-blue" aria-hidden="true" />
                <span>{isMarketing ? t.caseStudy.toolsPlatforms : t.caseStudy.techStack}</span>
              </h3>
              <span className="text-xs font-medium text-slate">{project.stackKeys.length} {t.caseStudy.coreToolsSuffix}</span>
            </div>
            <div className="mx-auto grid max-w-4xl grid-cols-2 justify-items-center gap-6 xs:grid-cols-3 sm:grid-cols-[repeat(auto-fit,minmax(120px,1fr))]">
              {project.stackKeys.map((key) => (
                <StackLogoBadge key={key} stackKey={key} variant="minimal" />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4. 02 / PROCESS */}
      {displaySections.length > 0 && (
        <section id="process" className="shell space-y-10 border-t border-line/70 py-14 sm:py-20">
          <CaseStudySectionHeader
            eyebrow={t.caseStudy.processEyebrow}
            title={isMarketing ? t.caseStudy.processTitleMarketing : t.caseStudy.processTitleWeb}
            rightSlot={
              <p className="max-w-md text-left text-sm leading-[1.65] font-normal text-slate sm:text-base">
                {isMarketing ? t.caseStudy.processDescMarketing : t.caseStudy.processDescWeb}
              </p>
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {displaySections.map((section, idx) => {
              const stepNum =
                section.sectionLabel.match(/^\d{2}/)?.[0] ?? String(idx + 3).padStart(2, '0')
              return (
                <a
                  key={section.sectionKey}
                  href={`#step-${section.sectionKey}`}
                  className="group flex flex-col justify-between rounded-none bg-ice p-6 transition hover:-translate-y-0.5 hover:bg-soft/60"
                >
                  <div>
                    <span className="font-sans text-xs font-semibold tracking-[0.14em] text-blue tabular-nums">
                      {stepNum}
                    </span>
                    <h3 className="mt-3 font-display text-lg leading-[1.25] font-semibold tracking-[-0.015em] text-navy group-hover:text-blue">
                      {section.heading}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-[1.6] text-slate">
                      {section.shortSummary?.trim() || section.text}
                    </p>
                  </div>
                </a>
              )
            })}
          </div>
        </section>
      )}

      {/* 5. Process Stages (Option 2 Deliverables) + Measured Impact */}
      {(displaySections.length > 0 || project.metrics.length > 0) && (
        <section className="shell space-y-16 border-t border-line/70 py-14 sm:space-y-20 sm:py-20">
          {leadingSections.map(renderStageSection)}

          {renderOutcomesBlock()}

          {finalSection && renderStageSection(finalSection)}
        </section>
      )}

      {/* 6. Legacy Flat Gallery Fallback (if no per-stage images exist) */}
      {!hasAnyStageImages && project.galleryImages.length > 0 && (
        <section id="gallery" className="shell space-y-8 border-t border-line/70 py-14 sm:py-20">
          <CaseStudySectionHeader
            eyebrow={isMarketing ? t.caseStudy.visualGalleryEyebrowMarketing : t.caseStudy.visualGalleryEyebrowWeb}
            title={isMarketing ? t.caseStudy.visualGalleryTitleMarketing : t.caseStudy.visualGalleryTitleWeb}
          />
          <ProjectGallery
            images={project.galleryImages}
            projectName={project.name}
            isMarketing={Boolean(isMarketing)}
          />
        </section>
      )}

      {/* 7. Related Work (Continue Exploring) */}
      {project.related.length > 0 && (
        <section aria-labelledby="continue-exploring-heading" className="shell space-y-8 border-t border-line/70 py-14 sm:py-20">
          <CaseStudySectionHeader
            eyebrow={t.caseStudy.nextPortfolioEyebrow}
            title={t.caseStudy.continueExploring}
            titleId="continue-exploring-heading"
            rightSlot={
              <Link
                to="/work"
                className="inline-flex min-h-11 items-center gap-2 rounded-none bg-ice px-5 text-xs font-semibold text-navy hover:bg-soft/70 hover:text-blue"
              >
                <span>{t.caseStudy.browseAllWork}</span>
                <span aria-hidden="true">→</span>
              </Link>
            }
          />
          <div className="grid grid-cols-1 gap-x-6 gap-y-[50px] md:grid-cols-2 md:gap-y-[70px]">
            {project.related.map((item) => (
              <ProjectCard key={item.slug} project={item} />
            ))}
          </div>
        </section>
      )}

      <CtaSection title={t.caseStudy.ctaTitle} />

      {/* Lightbox Modal for Stage & Overview Images */}
      {activeLightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-lightbox-title"
          className="surface-dark fixed inset-0 z-50 flex items-center justify-center bg-navy/95 p-4 backdrop-blur-xs sm:p-8"
          onClick={closeLightbox}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl space-y-5 overflow-y-auto rounded-none bg-[#161f33] p-5 text-white shadow-2xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="rounded-none bg-blue/25 px-3 py-1 text-xs font-semibold text-eyebrow-light">
                  {activeLightbox.tag}
                </span>
                <span className="text-xs text-white/65">
                  {(lightboxIndex ?? 0) + 1} / {lightboxPhotos.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {lightboxPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? 0 : (prev - 1 + lightboxPhotos.length) % lightboxPhotos.length,
                        )
                      }
                      aria-label={t.caseStudy.lightboxPrev}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-none bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      {t.caseStudy.lightboxPrev}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % lightboxPhotos.length))
                      }
                      aria-label={t.caseStudy.lightboxNext}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-none bg-white/10 px-4 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      {t.caseStudy.lightboxNext}
                    </button>
                  </>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label={t.caseStudy.lightboxClose}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-none bg-blue px-4 text-xs font-semibold text-white hover:bg-blue-hover"
                >
                  {t.caseStudy.lightboxClose}
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-none bg-navy">
              <img
                src={resolveMediaUrl(activeLightbox.url)}
                alt={activeLightbox.caption || activeLightbox.title}
                className="max-h-[68vh] w-full object-contain"
              />
            </div>

            <div className="space-y-1">
              <h2 id="case-study-lightbox-title" className="font-display text-lg font-bold text-white sm:text-xl">
                {activeLightbox.title}
              </h2>
              {activeLightbox.caption && <p className="text-sm text-white/75">{activeLightbox.caption}</p>}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
