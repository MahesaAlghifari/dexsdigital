import { useCallback, useEffect, useRef, useState } from 'react'
import { useLanguage } from '@/i18n'
import type { ProjectGalleryImage } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'
import { ProjectMockupFrame } from './ProjectMockupFrame'

export function ProjectGallery({
  images,
  projectName,
  isMarketing,
}: {
  images: ProjectGalleryImage[]
  projectName: string
  isMarketing: boolean
}) {
  const { t } = useLanguage()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([])
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const lastOpenedIndexRef = useRef<number | null>(null)

  const closeModal = useCallback(() => {
    const returnIdx = lastOpenedIndexRef.current
    setActiveIndex(null)
    if (returnIdx !== null) {
      window.requestAnimationFrame(() => {
        triggerRefs.current[returnIdx]?.focus()
      })
    }
  }, [])

  useEffect(() => {
    if (activeIndex === null) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus()
    })

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeModal()
      } else if (event.key === 'ArrowLeft' && images.length > 1) {
        event.preventDefault()
        setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + images.length) % images.length))
      } else if (event.key === 'ArrowRight' && images.length > 1) {
        event.preventDefault()
        setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % images.length))
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeIndex, images.length, closeModal])

  if (images.length === 0) {
    return null
  }

  const isOdd = images.length % 2 === 1
  const activeImage = activeIndex !== null ? images[activeIndex] ?? null : null

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {images.map((img, i) => {
          const spanFull = isOdd && i === 0
          return (
            <button
              key={`${img.url}-${i}`}
              ref={(el) => {
                triggerRefs.current[i] = el
              }}
              type="button"
              onClick={() => {
                lastOpenedIndexRef.current = i
                setActiveIndex(i)
              }}
              aria-label={`${t.caseStudy.enlargePrefix} ${projectName} ${t.caseStudy.imageWord} ${i + 1}${img.caption ? `: ${img.caption}` : ''}`}
              className={`group block min-h-11 text-left ${spanFull ? 'md:col-span-full' : ''}`}
            >
              <div
                className={`relative w-full overflow-hidden border border-line ${
                  isMarketing ? 'bg-navy/5' : 'bg-ice'
                } ${spanFull ? 'aspect-[16/9]' : 'aspect-[16/10]'}`}
              >
                {img.mockupStyle && img.mockupStyle !== 'none' ? (
                  <ProjectMockupFrame
                    imageUrl={img.url}
                    alt={img.caption || `${projectName} gallery view ${i + 1}`}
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
                    alt={img.caption || `${projectName} gallery view ${i + 1}`}
                    className="cover-zoom-img h-full w-full object-cover"
                    loading="lazy"
                  />
                )}
                <span
                  aria-hidden="true"
                  className="absolute top-4 left-4 z-20 inline-flex rounded-none bg-white/95 px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.1em] text-navy shadow-xs"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              {img.caption && <p className="mt-3 text-xs leading-relaxed text-slate">{img.caption}</p>}
            </button>
          )
        })}
      </div>

      {activeIndex !== null && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectName} ${t.caseStudy.imagePreviewSuffix}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal()
          }}
          className="surface-dark fixed inset-0 z-50 flex flex-col justify-between bg-navy/95 p-4 text-white sm:p-8"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex min-h-11 items-center rounded-none border border-white/25 px-4 text-xs font-semibold tracking-[0.1em] text-white/90">
              {activeIndex + 1} / {images.length}
            </span>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={closeModal}
              aria-label={t.caseStudy.closeImagePreviewAria}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-none bg-white px-5 text-xs font-semibold text-navy transition hover:bg-soft"
            >
              {t.caseStudy.lightboxClose}
            </button>
          </div>

          <div
            className="my-auto flex items-center justify-center py-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal()
            }}
          >
            <img
              src={resolveMediaUrl(activeImage.url)}
              alt={activeImage.caption || `${projectName} ${t.caseStudy.imagePreviewSuffix} ${activeIndex + 1}`}
              className="max-h-[76vh] max-w-full object-contain"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-4">
            <p className="max-w-2xl text-xs leading-relaxed text-white/90 sm:text-sm">
              {activeImage.caption || `${projectName} — ${t.caseStudy.screenWord} ${String(activeIndex + 1).padStart(2, '0')}`}
            </p>

            {images.length > 1 && (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + images.length) % images.length))}
                  aria-label={t.caseStudy.lightboxPrev}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-none border border-white/40 bg-white/10 px-5 text-xs font-semibold text-white transition hover:bg-white hover:text-navy"
                >
                  ← {t.caseStudy.lightboxPrev}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % images.length))}
                  aria-label={t.caseStudy.lightboxNext}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-none border border-white/40 bg-white/10 px-5 text-xs font-semibold text-white transition hover:bg-white hover:text-navy"
                >
                  {t.caseStudy.lightboxNext} →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
