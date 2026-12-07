import slateMacbookBg from '@/assets/mockups/slate-macbook.webp'
import type { ProjectMockupStyle } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'

export interface ProjectMockupFrameProps {
  imageUrl: string
  alt: string
  style?: ProjectMockupStyle
  projectName: string
  variant?: 'overview' | 'hero' | 'card'
  className?: string
}

export function ProjectMockupFrame({
  imageUrl,
  alt,
  style = 'none',
  projectName,
  variant = 'overview',
  className = '',
}: ProjectMockupFrameProps) {
  const resolvedImageUrl = resolveMediaUrl(imageUrl)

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

  if (style === 'slate-macbook') {
    return (
      <div
        className={`relative h-full w-full overflow-hidden bg-[#070b18] ${className}`.trim()}
        style={{ containerType: 'size' }}
      >
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            width: 'max(100cqw, calc(100cqh * 1376 / 768))',
            height: 'max(100cqh, calc(100cqw * 768 / 1376))',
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
            className="absolute overflow-hidden bg-[#0b132b]"
            style={{
              left: '31.25%',
              top: '18.49%',
              width: '37.35%',
              height: '43.49%',
              borderRadius: '3px 3px 1px 1px',
            }}
          >
            <img
              src={resolvedImageUrl}
              alt={alt}
              className="block h-full w-full object-cover object-top"
              loading="lazy"
            />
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
              className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 rounded-b-[4px] bg-[#0a0c10]"
              style={{ width: '12%', height: '4.4%' }}
            />
          </div>
        </div>
      </div>
    )
  }

  const paddingClass = variant === 'card' ? 'p-3 sm:p-4' : 'p-4 sm:p-7'
  const cardWidthClass = variant === 'card' ? 'w-[86%]' : 'w-[84%] sm:w-[78%]'

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${paddingClass} ${className}`.trim()}
      style={{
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
        className={`relative z-10 ${cardWidthClass} rounded-2xl border border-white/20 bg-white/10 p-1.5 backdrop-blur-md shadow-[0_26px_60px_-14px_rgba(0,0,0,0.72)] sm:p-2`}
      >
        <div className="mb-1.5 flex items-center justify-between px-1.5 sm:mb-2">
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-white/35 sm:h-2 sm:w-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/25 sm:h-2 sm:w-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/20 sm:h-2 sm:w-2" />
          </div>
          <span
            aria-hidden="true"
            className="text-[9px] font-semibold tracking-widest text-white/55 uppercase sm:text-[10px]"
          >
            DEXS DIGITAL
          </span>
        </div>

        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#0b132b]">
          <img
            src={resolvedImageUrl}
            alt={alt}
            className="cover-zoom-img block h-full w-full object-cover object-top"
            loading="lazy"
          />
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
  )
}
