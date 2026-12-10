import { resolveMediaUrl } from '@/utils/mediaUrl'

type HeroPattern = 'services' | 'work' | 'about' | 'insights' | 'contact'

function HeroPatternGraphic({ pattern }: { pattern: HeroPattern }) {
  if (pattern === 'services') {
    return (
      <svg
        viewBox="0 0 1200 560"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-[0.16]"
        aria-hidden="true"
      >
        <defs>
          <pattern id="hero-grid-services" width="48" height="48" patternUnits="userSpaceOnUse">
            <path d="M48 0H0V48" stroke="white" strokeOpacity="0.28" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1200" height="560" fill="url(#hero-grid-services)" />
        <rect x="110" y="120" width="210" height="128" rx="20" stroke="white" strokeWidth="1.5" />
        <rect x="880" y="280" width="220" height="132" rx="20" stroke="white" strokeWidth="1.5" />
        <path
          d="M320 184H490C520 184 540 204 540 234V316C540 338 558 346 580 346H880"
          stroke="white"
          strokeOpacity="0.6"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <circle cx="320" cy="184" r="6" fill="white" />
        <circle cx="540" cy="276" r="5" fill="#9cc0ff" />
        <circle cx="880" cy="346" r="6" fill="white" />
      </svg>
    )
  }

  if (pattern === 'work') {
    return (
      <svg
        viewBox="0 0 1200 560"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-[0.16]"
        aria-hidden="true"
      >
        <rect x="70" y="74" width="270" height="190" rx="24" stroke="white" strokeWidth="1.5" />
        <rect x="96" y="100" width="218" height="138" rx="16" stroke="white" strokeOpacity="0.55" strokeWidth="1.2" />
        <rect x="860" y="256" width="270" height="196" rx="24" stroke="white" strokeWidth="1.5" />
        <rect x="886" y="282" width="218" height="144" rx="16" stroke="white" strokeOpacity="0.55" strokeWidth="1.2" />
        <line x1="0" y1="430" x2="1200" y2="110" stroke="white" strokeOpacity="0.24" strokeWidth="1.2" />
        <line x1="190" y1="0" x2="190" y2="560" stroke="white" strokeOpacity="0.16" strokeDasharray="4 8" />
        <line x1="1010" y1="0" x2="1010" y2="560" stroke="white" strokeOpacity="0.16" strokeDasharray="4 8" />
      </svg>
    )
  }

  if (pattern === 'about') {
    return (
      <svg
        viewBox="0 0 1200 560"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-[0.17]"
        aria-hidden="true"
      >
        <circle cx="220" cy="280" r="145" stroke="white" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="220" cy="280" r="220" stroke="white" strokeOpacity="0.28" strokeDasharray="6 8" strokeWidth="1.2" />
        <circle cx="980" cy="280" r="135" stroke="white" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="980" cy="280" r="210" stroke="white" strokeOpacity="0.28" strokeDasharray="6 8" strokeWidth="1.2" />
        <path d="M120 460C340 330 860 220 1080 90" stroke="white" strokeOpacity="0.35" strokeWidth="1.4" />
        <circle cx="352" cy="222" r="5" fill="white" />
        <circle cx="868" cy="346" r="5" fill="#9cc0ff" />
      </svg>
    )
  }

  if (pattern === 'contact') {
    return (
      <svg
        viewBox="0 0 1200 560"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-[0.17]"
        aria-hidden="true"
      >
        <path
          d="M80 390C240 240 420 420 600 280C780 140 960 310 1120 170"
          stroke="white"
          strokeOpacity="0.55"
          strokeWidth="1.6"
        />
        <path
          d="M80 430C270 300 450 460 630 325C820 190 990 350 1140 220"
          stroke="white"
          strokeOpacity="0.3"
          strokeDasharray="6 8"
          strokeWidth="1.4"
        />
        <circle cx="265" cy="316" r="7" fill="white" />
        <circle cx="600" cy="280" r="9" stroke="white" strokeOpacity="0.8" strokeWidth="1.5" />
        <circle cx="600" cy="280" r="4" fill="#9cc0ff" />
        <circle cx="935" cy="236" r="7" fill="white" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 1200 560"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full opacity-[0.17]"
      aria-hidden="true"
    >
      <path
        d="M0 390C180 310 320 420 520 330C700 248 860 340 1200 200"
        stroke="white"
        strokeOpacity="0.65"
        strokeWidth="1.6"
      />
      <path
        d="M0 440C220 360 390 460 600 375C810 290 960 385 1200 270"
        stroke="white"
        strokeOpacity="0.35"
        strokeWidth="1.4"
      />
      <line x1="120" y1="110" x2="1080" y2="110" stroke="white" strokeOpacity="0.16" strokeDasharray="4 8" />
      <line x1="120" y1="450" x2="1080" y2="450" stroke="white" strokeOpacity="0.16" strokeDasharray="4 8" />
      <circle cx="520" cy="330" r="5.5" fill="white" />
      <circle cx="885" cy="278" r="5.5" fill="#9cc0ff" />
    </svg>
  )
}

function formatHeroTitleLines(title: string): string[] {
  const parts = title
    .split(/\n+|(?<=\.)\s+/)
    .map((part) => part.trim().replace(/(?<!\.\.)\.+$/, ''))
    .filter(Boolean)
  return parts.length > 0 ? parts : [title.trim().replace(/(?<!\.\.)\.+$/, '')]
}

export function SubpageHero({
  pattern,
  eyebrow,
  title,
  text,
  backgroundImageUrl,
  showBottomNotch = true,
}: {
  pattern: HeroPattern
  eyebrow: string
  title: string
  text: string
  backgroundImageUrl?: string | null
  showBottomNotch?: boolean
}) {
  const titleLines = formatHeroTitleLines(title)
  const resolvedBg = backgroundImageUrl?.trim() ? resolveMediaUrl(backgroundImageUrl) : ''

  return (
    <div className="relative">
      <section className="surface-dark relative flex min-h-[360px] items-center overflow-hidden bg-navy pt-16 pb-20 text-white sm:min-h-[440px] sm:py-20 lg:min-h-[calc(100svh-80px)] lg:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {resolvedBg && (
            <>
              <img
                src={resolvedBg}
                alt=""
                className="h-full w-full object-cover object-center"
                loading="eager"
                fetchPriority="high"
              />
              <div className="absolute inset-0 bg-navy/75" />
            </>
          )}
          <div className="absolute -top-24 -right-24 h-80 w-80 rounded-none bg-[#245bdb]/24 blur-[120px]" />
          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-none bg-[#7b61ff]/16 blur-[110px]" />
          <HeroPatternGraphic pattern={pattern} />
        </div>

        <div className="shell relative z-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-none bg-blue px-4 py-1.5 font-display text-xs font-bold tracking-[0.16em] text-white uppercase">
            <svg
              aria-hidden="true"
              viewBox="0 0 12 12"
              fill="none"
              className="h-3 w-3 shrink-0"
            >
              <rect x="1" y="1" width="10" height="10" stroke="currentColor" strokeWidth="1.8" />
              <rect x="4" y="4" width="4" height="4" fill="currentColor" />
            </svg>
            <span>{eyebrow}</span>
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl font-display text-[clamp(32px,5vw,60px)] leading-[1.04] font-extrabold tracking-[-0.03em] text-white uppercase">
            {titleLines.map((line, i) => (
              <span key={`${line}-${i}`} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/80 sm:text-lg">{text}</p>
        </div>

        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-20 h-2.5 bg-blue" />
      </section>

      {showBottomNotch && (
        <div aria-hidden="true" className="shell pointer-events-none relative z-30 h-0">
          <div
            className="h-4 w-10 bg-blue sm:h-5 sm:w-12"
            style={{ clipPath: 'polygon(0 0, 100% 0, 22% 100%)' }}
          />
        </div>
      )}
    </div>
  )
}
