import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import graphiteLaptopBg from '@/assets/mockups/graphite-laptop.webp'
import neonTabletHandsMask from '@/assets/mockups/neon-tablet-hands.webp'
import neonTabletBg from '@/assets/mockups/neon-tablet.webp'
import slateMacbookBg from '@/assets/mockups/slate-macbook.webp'
import volcanicLaptopBg from '@/assets/mockups/volcanic-laptop.webp'
import volcanicLaptopFg from '@/assets/mockups/volcanic-laptop-fg.webp'
import type { MockupFitMode, ProjectMockupStyle } from '@/types'
import {
  computeHomographyMatrix3d,
  getPerspectiveSourceSize,
  getVolcanicBackdropMetaFontPx,
  measureVolcanicBackdropFontPx,
  PERSPECTIVE_MOCKUP_SPECS,
  type PerspectiveMockupKey,
  type Quad2D,
  sanitizeBackdropMeta,
  sanitizeBackdropText,
  sanitizeMockupFit,
  SLATE_MACBOOK_SCREEN_RECT,
} from '@/utils/homography'
import { resolveMediaUrl } from '@/utils/mediaUrl'

export interface ProjectMockupFrameProps {
  imageUrl: string
  alt: string
  style?: ProjectMockupStyle
  projectName: string
  mockupFit?: MockupFitMode | null
  backdropText?: string | null
  backdropMetaLeft?: string | null
  backdropMetaRight?: string | null
  variant?: 'overview' | 'hero' | 'card'
  className?: string
}

const PERSPECTIVE_MEDIA: Record<PerspectiveMockupKey, { bg: string; mask?: string }> = {
  'volcanic-laptop': { bg: volcanicLaptopBg, mask: volcanicLaptopFg },
  'neon-tablet': { bg: neonTabletBg, mask: neonTabletHandsMask },
  'graphite-laptop': { bg: graphiteLaptopBg },
}

function MockupScreenContent({
  src,
  alt,
  mockupFit,
  loading,
}: {
  src: string
  alt: string
  mockupFit: MockupFitMode
  loading?: 'lazy' | 'eager'
}) {
  if (mockupFit === 'fit') {
    return (
      <>
        <img
          src={src}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover object-center blur-[18px] brightness-[0.72] saturate-110 select-none"
          decoding="async"
          loading={loading}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#050608]/16" />
        <img
          src={src}
          alt={alt}
          className="relative z-[1] block h-full w-full object-contain object-center p-4 drop-shadow-[0_18px_36px_rgba(0,0,0,0.45)] sm:p-5"
          decoding="async"
          loading={loading}
        />
      </>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={mockupFit === 'fill' ? 'block h-full w-full object-fill' : 'block h-full w-full object-cover object-top'}
      decoding="async"
      loading={loading}
    />
  )
}

function PerspectiveMockupStage({
  mockupKey,
  resolvedImageUrl,
  alt,
  mockupFit,
  backdropText,
  backdropMetaLeft,
  backdropMetaRight,
  className,
}: {
  mockupKey: PerspectiveMockupKey
  resolvedImageUrl: string
  alt: string
  mockupFit: MockupFitMode
  backdropText?: string | null
  backdropMetaLeft?: string | null
  backdropMetaRight?: string | null
  className: string
}) {
  const spec = PERSPECTIVE_MOCKUP_SPECS[mockupKey]
  const media = PERSPECTIVE_MEDIA[mockupKey]
  const { width: srcWidth, height: srcHeight } = getPerspectiveSourceSize(spec)
  const stageRef = useRef<HTMLDivElement>(null)
  const [stageLayout, setStageLayout] = useState<{ scale: number; visibleWidth: number }>({
    scale: 0,
    visibleWidth: spec.width,
  })
  const stageScale = stageLayout.scale
  const [fontReadyTick, setFontReadyTick] = useState(0)

  useEffect(() => {
    let active = true
    document.fonts?.ready
      .then(() => {
        if (active) setFontReadyTick((n) => n + 1)
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [])

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return

    const updateScale = (measuredW?: number, measuredH?: number) => {
      const w = measuredW && measuredW > 0 ? measuredW : el.clientWidth
      const h = measuredH && measuredH > 0 ? measuredH : el.clientHeight
      if (w > 0 && h > 0) {
        const nextScale = Math.max(w / spec.width, h / spec.height)
        const visibleW = Math.min(spec.width, w / nextScale)
        setStageLayout({ scale: nextScale, visibleWidth: visibleW })
      }
    }
    updateScale()

    let observer: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect
        if (rect) updateScale(rect.width, rect.height)
      })
      observer.observe(el)
    }
    const onResize = () => updateScale()
    window.addEventListener('resize', onResize)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [spec.height, spec.width])

  const matrix3d = useMemo(() => {
    const safeScale = stageScale > 0 ? stageScale : 0.001
    const scaledQuad = spec.quad.map(([x, y]) => [x * safeScale, y * safeScale]) as Quad2D
    return computeHomographyMatrix3d(srcWidth, srcHeight, scaledQuad)
  }, [spec.quad, srcHeight, srcWidth, stageScale])

  const notchLeftPct = (spec.notchLeftRatio ?? 0.5) * 100
  const notchWidthPct = (spec.notchWidthRatio ?? 0.115) * 100
  const notchHeightPct = (spec.notchHeightRatio ?? 0.036) * 100
  const isVolcanic = mockupKey === 'volcanic-laptop'
  const cleanBackdropText = isVolcanic ? sanitizeBackdropText(backdropText) : ''
  const cleanMetaLeft = isVolcanic ? sanitizeBackdropMeta(backdropMetaLeft) : ''
  const cleanMetaRight = isVolcanic ? sanitizeBackdropMeta(backdropMetaRight) : ''
  const backdropFontPx = useMemo(() => {
    if (!cleanBackdropText || stageScale <= 0) return 0
    void fontReadyTick
    const fitWidth = Math.max(240, stageLayout.visibleWidth)
    return Math.max(12, Math.floor(measureVolcanicBackdropFontPx(cleanBackdropText, fitWidth) * stageScale))
  }, [cleanBackdropText, stageLayout.visibleWidth, stageScale, fontReadyTick])
  const metaFontPx = Math.max(7, Math.round(getVolcanicBackdropMetaFontPx(spec.width) * stageScale))
  const coverW = stageScale > 0 ? spec.width * stageScale : undefined
  const coverH = stageScale > 0 ? spec.height * stageScale : undefined

  return (
    <div ref={stageRef} className={`relative h-full w-full overflow-clip bg-[#05070c] ${className}`.trim()}>
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-clip"
        style={
          coverW && coverH
            ? { width: `${coverW}px`, height: `${coverH}px` }
            : { width: '100%', height: '100%' }
        }
      >
        <img
          src={media.bg}
          alt=""
          aria-hidden="true"
          className="block h-full w-full select-none object-cover"
        />

        {stageScale > 0 && isVolcanic && (cleanMetaLeft || cleanMetaRight) && (
          <>
            {cleanMetaLeft && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute z-[1] max-w-[40%] truncate select-none font-sans font-medium tracking-[0.01em] text-white/80"
                style={{
                  top: '3.6%',
                  left: '7.8%',
                  fontSize: `${metaFontPx}px`,
                  lineHeight: 1.2,
                }}
              >
                {cleanMetaLeft}
              </span>
            )}
            {cleanMetaRight && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute z-[1] max-w-[40%] truncate text-right select-none font-sans font-medium tracking-[0.01em] text-white/80"
                style={{
                  top: '3.6%',
                  right: '7.8%',
                  fontSize: `${metaFontPx}px`,
                  lineHeight: 1.2,
                }}
              >
                {cleanMetaRight}
              </span>
            )}
          </>
        )}

        {stageScale > 0 && cleanBackdropText && backdropFontPx > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 z-[1] -translate-x-1/2 select-none whitespace-nowrap text-center font-display font-extrabold leading-[0.92] tracking-[0.04em] uppercase"
            style={{
              top: '7.0%',
              fontSize: `${backdropFontPx}px`,
              backgroundImage:
                'linear-gradient(180deg, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0.20) 58%, rgba(255,255,255,0.03) 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {cleanBackdropText}
          </div>
        )}

        {stageScale > 0 && (
          <div
            className="pointer-events-none absolute top-0 left-0 z-[2] origin-top-left overflow-clip"
            style={{
              width: `${srcWidth}px`,
              height: `${srcHeight}px`,
              transform: matrix3d,
              backgroundColor: spec.screenBgColor,
              borderRadius: `${spec.cornerRadiusPx}px ${spec.cornerRadiusPx}px ${spec.bottomCornerRadiusPx}px ${spec.bottomCornerRadiusPx}px`,
            }}
          >
            <MockupScreenContent src={resolvedImageUrl} alt={alt} mockupFit={mockupFit} />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(116deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.025) 42%, transparent 43%)',
              }}
            />
            {spec.hasNotch && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-px -translate-x-1/2 rounded-b-[7px] bg-[#040507]"
                style={{
                  left: `${notchLeftPct}%`,
                  width: `${notchWidthPct}%`,
                  height: `${notchHeightPct}%`,
                }}
              />
            )}
          </div>
        )}

        {media.mask && (
          <img
            src={media.mask}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 block h-full w-full select-none object-cover"
          />
        )}
      </div>
    </div>
  )
}

export function ProjectMockupFrame({
  imageUrl,
  alt,
  style = 'none',
  projectName,
  mockupFit,
  backdropText,
  backdropMetaLeft,
  backdropMetaRight,
  variant = 'overview',
  className = '',
}: ProjectMockupFrameProps) {
  const resolvedImageUrl = resolveMediaUrl(imageUrl)
  const cleanFit = sanitizeMockupFit(mockupFit)

  if (!style || style === 'none') {
    return (
      <img
        src={resolvedImageUrl}
        alt={alt}
        className={`cover-zoom-img h-full w-full object-cover ${className}`.trim()}
        loading="lazy"
      />
    )
  }

  if (style === 'volcanic-laptop' || style === 'neon-tablet' || style === 'graphite-laptop') {
    return (
      <PerspectiveMockupStage
        mockupKey={style}
        resolvedImageUrl={resolvedImageUrl}
        alt={alt}
        mockupFit={cleanFit}
        backdropText={backdropText}
        backdropMetaLeft={backdropMetaLeft}
        backdropMetaRight={backdropMetaRight}
        className={className}
      />
    )
  }

  if (style === 'slate-macbook') {
    return (
      <div
        className={`relative h-full w-full overflow-clip bg-[#05070c] ${className}`.trim()}
        style={{ containerType: 'size' }}
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            width: `max(100cqw, calc(100cqh * ${SLATE_MACBOOK_SCREEN_RECT.width} / ${SLATE_MACBOOK_SCREEN_RECT.height}))`,
            height: `max(100cqh, calc(100cqw * ${SLATE_MACBOOK_SCREEN_RECT.height} / ${SLATE_MACBOOK_SCREEN_RECT.width}))`,
          }}
        >
          <img
            src={slateMacbookBg}
            alt=""
            aria-hidden="true"
            className="block h-full w-full select-none object-cover"
            loading="lazy"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              left: `${SLATE_MACBOOK_SCREEN_RECT.outerBezelRect.leftPct}%`,
              top: `${SLATE_MACBOOK_SCREEN_RECT.outerBezelRect.topPct}%`,
              width: `${SLATE_MACBOOK_SCREEN_RECT.outerBezelRect.widthPct}%`,
              height: `${SLATE_MACBOOK_SCREEN_RECT.outerBezelRect.heightPct}%`,
              backgroundColor: SLATE_MACBOOK_SCREEN_RECT.screenBgColor,
              borderRadius: '8px 8px 3px 3px',
            }}
          />
          <div
            className="absolute overflow-hidden"
            style={{
              left: `${SLATE_MACBOOK_SCREEN_RECT.leftPct}%`,
              top: `${SLATE_MACBOOK_SCREEN_RECT.topPct}%`,
              width: `${SLATE_MACBOOK_SCREEN_RECT.widthPct}%`,
              height: `${SLATE_MACBOOK_SCREEN_RECT.heightPct}%`,
              backgroundColor: SLATE_MACBOOK_SCREEN_RECT.screenBgColor,
              borderRadius: '4px 4px 1px 1px',
            }}
          >
            <MockupScreenContent src={resolvedImageUrl} alt={alt} mockupFit={cleanFit} loading="lazy" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(115deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.03) 42%, transparent 43%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-px left-1/2 -translate-x-1/2 rounded-b-[4px] bg-[#05070c]"
              style={{ width: '12%', height: '4.2%' }}
            />
          </div>
        </div>
      </div>
    )
  }

  const paddingClass = variant === 'card' ? 'p-2.5 sm:p-3.5' : 'p-3 sm:p-5'
  const cardWidthExpr =
    variant === 'card'
      ? 'min(86%, calc((100cqh - 42px) * 16 / 9))'
      : 'min(80%, calc((100cqh - 52px) * 16 / 9))'

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${paddingClass} ${className}`.trim()}
      style={{
        containerType: 'size',
        background:
          'radial-gradient(ellipse 65% 55% at 52% 62%, rgba(36, 91, 219, 0.44), transparent 72%), linear-gradient(125deg, rgba(96, 165, 250, 0.16) 0%, transparent 46%), linear-gradient(180deg, #060c1d 0%, #0f1c3f 100%)',
      }}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-3 inset-x-0 truncate px-4 text-center font-display font-extrabold tracking-[0.14em] text-white/[0.08] uppercase select-none ${
          variant === 'card' ? 'text-xl sm:text-2xl' : 'text-3xl sm:text-5xl lg:text-6xl'
        }`}
      >
        {projectName}
      </span>

      <div
        className="relative z-10 rounded-none border border-white/20 bg-white/10 p-1.5 backdrop-blur-md shadow-[0_26px_60px_-14px_rgba(0,0,0,0.72)] sm:p-2"
        style={{ width: cardWidthExpr }}
      >
        <div className="mb-1.5 flex items-center justify-between px-1.5 sm:mb-2">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-none bg-white/35 sm:h-2 sm:w-2" />
            <span className="h-1.5 w-1.5 rounded-none bg-white/25 sm:h-2 sm:w-2" />
            <span className="h-1.5 w-1.5 rounded-none bg-white/20 sm:h-2 sm:w-2" />
          </div>
          <span
            aria-hidden="true"
            className="whitespace-nowrap text-[8px] font-semibold tracking-widest text-white/55 uppercase sm:text-[10px]"
          >
            DEXS DIGITAL
          </span>
        </div>

        <div className="rounded-none bg-[#070d1d] p-[3px] sm:p-1">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-none bg-[#070d1d]">
            <MockupScreenContent src={resolvedImageUrl} alt={alt} mockupFit={cleanFit} loading="lazy" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(118deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 40%, transparent 41%)',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
