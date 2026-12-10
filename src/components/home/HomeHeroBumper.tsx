import type { RefObject } from 'react'
import integratedSystemShowcaseImg from '@/assets/reel/integrated-system-showcase.webp'
import marketingAdsShowcaseImg from '@/assets/reel/marketing-ads-showcase.webp'
import webDevShowcaseImg from '@/assets/reel/web-dev-showcase.webp'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

export type MontageBeatIndex = 0 | 1 | 2 | 3 | 4

interface HomeHeroBumperProps {
  activeBeat: MontageBeatIndex
  beatRunId: number
  hasCut: boolean
  isPaused: boolean
  parallaxHostRef?: RefObject<HTMLDivElement | null>
}

const CODE_STRIP_LINES = [
  "01  const stack = compileEdge({ mode: 'ssr' })",
  "02  const vitals = measureCore({ lcp: '0.7s' })",
  '03  return shipConversionUI({ score: 99 })',
] as const

const ADS_SPLIT_METRICS = [
  { label: 'LEADS / 7D', value: '227', tone: 'bg-blue text-white border-white/30' },
  { label: 'COST / LEAD', value: '-40%', tone: 'bg-[#7b61ff] text-white border-white/30' },
  { label: 'BLENDED', value: '4.2× ROAS', tone: 'bg-[#0b1120]/95 text-eyebrow-navy border-blue/60' },
] as const

const MOCKUP_PANELS = [
  {
    src: webDevShowcaseImg,
    code: '01 // WEB ARCHITECTURE',
    caption: 'HIGH-CONVERTING WEB',
    panClass: 'dexs-mockup-pan-a',
    slamClass: 'dexs-caption-slam-1',
    accent: 'bg-blue',
  },
  {
    src: marketingAdsShowcaseImg,
    code: '02 // PAID ACQUISITION',
    caption: 'DATA-DRIVEN ADS',
    panClass: 'dexs-mockup-pan-b',
    slamClass: 'dexs-caption-slam-2',
    accent: 'bg-[#7b61ff]',
  },
  {
    src: integratedSystemShowcaseImg,
    code: '03 // INTEGRATED SYSTEM',
    caption: 'MEASURABLE ROI',
    panClass: 'dexs-mockup-pan-c',
    slamClass: 'dexs-caption-slam-3',
    accent: 'bg-blue',
  },
] as const

const EXPLOSION_BARS = [
  { h: 'h-[20%]', cls: 'dexs-exp-bar-1', tone: 'bg-blue/35 border-t border-eyebrow-navy/40' },
  { h: 'h-[30%]', cls: 'dexs-exp-bar-2', tone: 'bg-blue/45 border-t border-eyebrow-navy/50' },
  { h: 'h-[42%]', cls: 'dexs-exp-bar-3', tone: 'bg-blue/55 border-t border-eyebrow-navy/60' },
  { h: 'h-[56%]', cls: 'dexs-exp-bar-4', tone: 'bg-[#7b61ff]/65 border-t border-eyebrow-navy/80' },
  { h: 'h-[70%]', cls: 'dexs-exp-bar-5', tone: 'bg-blue/75 border-t border-white/70' },
  { h: 'h-[84%]', cls: 'dexs-exp-bar-6', tone: 'bg-[#7b61ff]/85 border-t-2 border-white/90' },
  { h: 'h-[96%]', cls: 'dexs-exp-bar-7', tone: 'bg-blue border-t-2 border-white' },
] as const

export function HomeHeroBumper({
  activeBeat,
  beatRunId,
  hasCut,
  isPaused,
  parallaxHostRef,
}: HomeHeroBumperProps) {
  const reducedMotion = usePrefersReducedMotion()

  return (
    <div
      ref={parallaxHostRef}
      aria-hidden="true"
      className={`dexs-montage-perspective pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#060911] select-none ${
        isPaused && !reducedMotion ? 'dexs-montage-paused' : ''
      }`}
    >
      <div className={`relative h-full w-full ${reducedMotion ? '' : 'dexs-montage-parallax'}`}>
        {/* ================================================================
            BEAT 01 (0.0s – 1.8s): Full-Bleed Kinetic Smash Intro
            ================================================================ */}
        <div
          className={`absolute inset-0 overflow-hidden bg-blue ${
            activeBeat === 0 ? 'z-10 opacity-100' : 'z-0 opacity-0'
          }`}
        >
          <div
            key={activeBeat === 0 ? `b0-${beatRunId}` : 'b0-idle'}
            className="relative flex h-full w-full flex-col justify-between overflow-hidden"
          >
            <div
              className={`absolute inset-[-48px] opacity-35 ${reducedMotion ? '' : 'dexs-montage-grid-rush'}`}
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />

            <div
              className={`absolute inset-y-0 left-[-15%] w-[52%] bg-[#060911]/90 ${
                reducedMotion ? '' : 'dexs-smash-slash'
              }`}
              style={{ transform: 'skewX(-24deg)' }}
            />
            <div
              className="absolute inset-y-0 right-[-10%] w-[26%] bg-[#7b61ff]/45"
              style={{ transform: 'skewX(-24deg)' }}
            />

            <div className="relative z-10 overflow-hidden border-b border-white/25 bg-[#060911]/90 py-1.5 sm:py-2">
              <div
                className={`flex w-max gap-6 font-display text-[10px] font-extrabold tracking-[0.18em] whitespace-nowrap text-eyebrow-navy uppercase sm:gap-8 sm:text-xs sm:tracking-[0.2em] ${
                  reducedMotion ? '' : 'dexs-kinetic-strip-left'
                }`}
              >
                <span>DEXS DIGITAL // STRATEGY · CREATIVE · ADS</span>
                <span className="text-white">WEB ENGINEERING</span>
                <span>PERFORMANCE MARKETING</span>
                <span>DEXS DIGITAL // STRATEGY · CREATIVE · ADS</span>
                <span className="text-white">WEB ENGINEERING</span>
                <span>PERFORMANCE MARKETING</span>
              </div>
            </div>

            <div className={`shell relative z-10 my-auto ${reducedMotion ? '' : 'dexs-smash-slam'}`}>
              <span className="inline-block rounded-none bg-white px-2.5 py-1 font-display text-[9px] font-extrabold tracking-[0.18em] text-navy uppercase sm:px-3.5 sm:text-[11px] sm:tracking-[0.2em]">
                DEXS DIGITAL // SHOWREEL
              </span>
              <p className="mt-2.5 font-display text-[clamp(28px,8vw,120px)] leading-[0.88] font-extrabold tracking-[-0.045em] text-white uppercase sm:mt-4">
                <span className="block">STRATEGY</span>
                <span className="block text-eyebrow-light">CREATIVE</span>
                <span className="mt-1 inline-block bg-[#060911] px-2 text-white">PERFORMANCE</span>
              </p>
            </div>

            <div className="relative z-10 overflow-hidden border-t border-white/25 bg-[#060911]/90 py-1.5 sm:py-2">
              <div
                className={`flex w-max gap-6 font-mono text-[10px] font-bold tracking-[0.16em] whitespace-nowrap text-white uppercase sm:gap-8 sm:text-xs sm:tracking-[0.18em] ${
                  reducedMotion ? '' : 'dexs-kinetic-strip-right'
                }`}
              >
                <span className="text-eyebrow-navy">0.7S LCP</span>
                <span>99/100 LIGHTHOUSE</span>
                <span className="text-eyebrow-navy">227 LEADS / 7D</span>
                <span>CPL -40%</span>
                <span className="text-eyebrow-navy">ROAS 4.2×</span>
                <span>0.7S LCP</span>
                <span className="text-eyebrow-navy">99/100 LIGHTHOUSE</span>
                <span>227 LEADS / 7D</span>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            BEAT 02 (1.8s – 4.0s): 2-Column Split (Web Dev vs Performance Marketing)
            ================================================================ */}
        <div
          className={`absolute inset-0 overflow-hidden bg-[#060911] ${
            activeBeat === 1 ? 'z-10 opacity-100' : 'z-0 opacity-0'
          }`}
        >
          <div
            key={activeBeat === 1 ? `b1-${beatRunId}` : 'b1-idle'}
            className="grid h-full w-full grid-cols-1 grid-rows-2 gap-1.5 bg-[#060911] p-1.5 md:grid-cols-2 md:grid-rows-1"
          >
            {/* Panel 1: 01 // WEB DEVELOPMENT */}
            <div className="relative flex flex-col justify-between overflow-hidden border border-blue/45 bg-[#070b14]">
              <img
                src={webDevShowcaseImg}
                alt=""
                loading="eager"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-center ${
                  reducedMotion ? '' : 'dexs-split-zoom-punch'
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(6,9,17,0.72) 0%, rgba(6,9,17,0.22) 45%, rgba(6,9,17,0.92) 100%)',
                }}
              />

              {/* Top Overlay Header Code & Speed Strip */}
              <div className="relative z-10 flex items-center justify-between gap-2 border-b border-blue/40 bg-[#060911]/85 px-2.5 py-1.5 sm:px-4 sm:py-2">
                <span className="truncate font-mono text-[10px] font-bold tracking-[0.06em] text-eyebrow-navy sm:text-[11px]">
                  src/core/heroArchitecture.tsx
                </span>
                <div className="flex shrink-0 items-center gap-1.5 font-mono text-[9px] font-bold sm:text-[10px]">
                  <span className="bg-blue px-1.5 py-0.5 text-white sm:px-2">LCP 0.7S</span>
                  <span className="hidden border border-eyebrow-navy/50 bg-[#0b1120] px-2 py-0.5 text-eyebrow-navy sm:inline-block">
                    99/100 LIGHTHOUSE
                  </span>
                </div>
              </div>

              {/* Compact kinetic code strip + bottom Web Development headline */}
              <div className="relative z-10 p-2.5 sm:p-5">
                <div className="mb-2.5 hidden border border-blue/35 bg-[#060911]/85 p-2.5 font-mono text-[11px] leading-relaxed text-eyebrow-navy sm:block">
                  {CODE_STRIP_LINES.map((line) => (
                    <p key={line} className="truncate">
                      {line}
                    </p>
                  ))}
                </div>
                <span className="inline-block bg-blue px-2 py-0.5 font-display text-[9px] font-extrabold tracking-[0.14em] text-white uppercase sm:px-2.5 sm:text-[10px] sm:tracking-[0.16em]">
                  01 // WEB DEVELOPMENT
                </span>
                <p className="mt-1 font-display text-lg leading-[0.95] font-extrabold tracking-[-0.03em] text-white uppercase sm:mt-1.5 sm:text-3xl lg:text-4xl">
                  WEB DEVELOPMENT
                </p>
              </div>
            </div>

            {/* Panel 2: 02 // PERFORMANCE MARKETING */}
            <div className="relative flex flex-col justify-between overflow-hidden border border-[#7b61ff]/45 bg-[#070b14]">
              <img
                src={marketingAdsShowcaseImg}
                alt=""
                loading="eager"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover object-center ${
                  reducedMotion ? '' : 'dexs-mockup-pan-b'
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(6,9,17,0.72) 0%, rgba(6,9,17,0.2) 45%, rgba(6,9,17,0.92) 100%)',
                }}
              />

              {/* Top Overlay Live Signal Strip */}
              <div className="relative z-10 flex items-center justify-between gap-2 border-b border-[#7b61ff]/40 bg-[#060911]/85 px-2.5 py-1.5 sm:px-4 sm:py-2">
                <span className="truncate font-mono text-[10px] font-bold tracking-[0.08em] text-eyebrow-navy uppercase sm:text-[11px]">
                  META + GOOGLE ATTRIBUTION
                </span>
                <span className="shrink-0 bg-[#7b61ff] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white sm:px-2 sm:text-[10px]">
                  ROAS 4.2×
                </span>
              </div>

              {/* Signal Metric Cards + Bar Velocity + Headline */}
              <div className="relative z-10 p-2.5 sm:p-5">
                <div className="mb-1.5 grid grid-cols-3 gap-1 sm:mb-2.5 sm:gap-2">
                  {ADS_SPLIT_METRICS.map((metric) => (
                    <div key={metric.label} className={`border px-1.5 py-1 sm:px-2.5 sm:py-2 ${metric.tone}`}>
                      <p className="truncate font-display text-[8px] font-bold tracking-[0.1em] uppercase opacity-80 sm:text-[9px] sm:tracking-[0.14em]">
                        {metric.label}
                      </p>
                      <p className="mt-0.5 truncate font-display text-[11px] font-extrabold tracking-tight sm:text-base">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Mini Bar Velocity */}
                <div className="mb-2.5 hidden h-8 items-end gap-1.5 border-b border-white/25 pb-1 sm:flex">
                  <div className="h-[35%] flex-1 bg-blue/60" />
                  <div className="h-[52%] flex-1 bg-blue/75" />
                  <div className="h-[68%] flex-1 bg-[#7b61ff]/80" />
                  <div className="h-[84%] flex-1 bg-blue" />
                  <div className="h-[100%] flex-1 bg-white" />
                </div>

                <span className="inline-block bg-[#7b61ff] px-2 py-0.5 font-display text-[9px] font-extrabold tracking-[0.14em] text-white uppercase sm:px-2.5 sm:text-[10px] sm:tracking-[0.16em]">
                  02 // PERFORMANCE MARKETING
                </span>
                <p className="mt-1 font-display text-lg leading-[0.95] font-extrabold tracking-[-0.03em] text-white uppercase sm:mt-1.5 sm:text-3xl lg:text-4xl">
                  PERFORMANCE MARKETING
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            BEAT 03 (4.0s – 6.2s): Full-Bleed Dramatic 3D Code & Speed Stage
            ================================================================ */}
        <div
          className={`absolute inset-0 overflow-hidden bg-[#060911] ${
            activeBeat === 2 ? 'z-10 opacity-100' : 'z-0 opacity-0'
          }`}
        >
          <div
            key={activeBeat === 2 ? `b2-${beatRunId}` : 'b2-idle'}
            className="relative flex h-full w-full items-center justify-center overflow-hidden"
          >
            <img
              src={webDevShowcaseImg}
              alt=""
              loading="eager"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-28"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#060911]/55"
            />
            <div
              className={`absolute inset-[-48px] opacity-35 ${reducedMotion ? '' : 'dexs-montage-grid-rush'}`}
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(36,91,219,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(154,184,255,0.16) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
              }}
            />

            <div className={`shell relative z-10 ${reducedMotion ? '' : 'dexs-stage-3d-push'}`}>
              <div className="grid gap-2 sm:gap-3 lg:grid-cols-12 lg:items-stretch lg:gap-4">
                <div className="relative overflow-hidden border border-blue/60 bg-[#070b14]/95 shadow-[6px_6px_0_0_rgba(36,91,219,0.38)] sm:shadow-[10px_10px_0_0_rgba(36,91,219,0.38)] lg:col-span-8">
                  <div className="flex items-center justify-between border-b border-blue/35 bg-[#0b1120] px-2.5 py-2 sm:px-4 sm:py-3">
                    <span className="truncate font-mono text-[10px] font-bold tracking-[0.06em] text-eyebrow-navy sm:text-xs">
                      src/core/heroArchitecture.tsx
                    </span>
                    <span className="shrink-0 bg-blue px-2 py-0.5 font-display text-[9px] font-extrabold tracking-[0.14em] text-white uppercase sm:px-2.5 sm:text-[10px]">
                      SSR EDGE READY
                    </span>
                  </div>

                  <div className="relative overflow-hidden px-2.5 py-2 font-mono text-[9px] leading-4 text-white/95 sm:px-6 sm:py-5 sm:text-sm sm:leading-8">
                    {!reducedMotion && (
                      <div
                        className="dexs-fast-scan pointer-events-none absolute inset-x-0 top-0 h-8 border-b border-eyebrow-navy/55 sm:h-12"
                        style={{
                          background: 'linear-gradient(180deg, rgba(36,91,219,0) 0%, rgba(36,91,219,0.32) 100%)',
                        }}
                      />
                    )}
                    <div className="relative z-10 space-y-0.5 overflow-hidden break-words">
                      <p className="truncate text-eyebrow-navy">
                        <span className="mr-2 text-white/35 sm:mr-4">01</span>
                        <span className="text-[#7b61ff]">export async function</span>{' '}
                        <span className="font-bold text-white">heroArchitecture</span>() {'{'}
                      </p>
                      <p className={`truncate ${reducedMotion ? '' : 'dexs-fast-line-2'}`}>
                        <span className="mr-2 text-white/35 sm:mr-4">02</span>
                        {'  '}const stack = await compileEdge({"{ mode: 'ssr' }"})
                      </p>
                      <p className={`truncate ${reducedMotion ? '' : 'dexs-fast-line-3'}`}>
                        <span className="mr-2 text-white/35 sm:mr-4">03</span>
                        {'  '}const vitals = measureCore({"{ lcp: '0.7s', cls: 0 }"})
                      </p>
                      <p className={`truncate ${reducedMotion ? '' : 'dexs-fast-line-4'}`}>
                        <span className="mr-2 text-white/35 sm:mr-4">04</span>
                        {'  '}const score = lighthouseAudit(stack){' '}
                        <span className="text-eyebrow-navy">// 99/100</span>
                      </p>
                      <p className={`hidden sm:block ${reducedMotion ? '' : 'dexs-fast-line-5'}`}>
                        <span className="mr-4 text-white/35">05</span>
                        {'  '}return shipConversionUI({'{ vitals, score }'})
                      </p>
                      <p className={`hidden sm:block ${reducedMotion ? '' : 'dexs-fast-line-6'}`}>
                        <span className="mr-4 text-white/35">06</span>
                        {'}'}
                        {!reducedMotion && (
                          <span className="dexs-bumper-cursor ml-1.5 inline-block h-4 w-2.5 bg-eyebrow-navy align-middle" />
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-2.5 lg:col-span-4 lg:grid-cols-1 lg:gap-3">
                  <div className="flex flex-col justify-center border border-eyebrow-navy/50 bg-blue p-2.5 text-white shadow-[4px_4px_0_0_rgba(6,9,17,0.8)] sm:p-5 sm:shadow-[6px_6px_0_0_rgba(6,9,17,0.8)]">
                    <p className="font-display text-[8px] font-bold tracking-[0.14em] text-white/85 uppercase sm:text-[11px] sm:tracking-[0.16em]">
                      LIGHTHOUSE SCORE
                    </p>
                    <p className="mt-0.5 font-display text-xl font-extrabold tracking-tight sm:mt-1 sm:text-5xl">99 / 100</p>
                  </div>
                  <div className="flex flex-col justify-center border border-[#7b61ff]/65 bg-[#0b1120]/95 p-2.5 text-white shadow-[4px_4px_0_0_rgba(123,97,255,0.35)] sm:p-5 sm:shadow-[6px_6px_0_0_rgba(123,97,255,0.35)]">
                    <p className="font-display text-[8px] font-bold tracking-[0.14em] text-eyebrow-navy uppercase sm:text-[11px] sm:tracking-[0.16em]">
                      CORE WEB VITALS
                    </p>
                    <p className="mt-0.5 font-display text-xl font-extrabold tracking-tight sm:mt-1 sm:text-4xl">0.7s LCP</p>
                    <p className="mt-1 hidden font-mono text-xs text-eyebrow-navy sm:block">CLS 0.00 · ZERO BLOAT</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            BEAT 04 (6.2s – 8.4s): 3-Panel Split Client Showcase
            ================================================================ */}
        <div
          className={`absolute inset-0 overflow-hidden bg-[#060911] ${
            activeBeat === 3 ? 'z-10 opacity-100' : 'z-0 opacity-0'
          }`}
        >
          <div
            key={activeBeat === 3 ? `b3-${beatRunId}` : 'b3-idle'}
            className="grid h-full w-full grid-cols-1 grid-rows-3 gap-1.5 bg-[#060911] p-1.5 sm:grid-cols-3 sm:grid-rows-1"
          >
            {MOCKUP_PANELS.map((panel) => (
              <div key={panel.code} className="relative overflow-hidden border border-white/15 bg-[#111827]">
                <img
                  src={panel.src}
                  alt=""
                  loading="eager"
                  decoding="async"
                  className={`h-full w-full object-cover object-center ${reducedMotion ? '' : panel.panClass}`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[56%]"
                  style={{
                    background: 'linear-gradient(180deg, rgba(6,9,17,0) 0%, rgba(6,9,17,0.92) 100%)',
                  }}
                />
                <div
                  className={`absolute inset-x-2.5 bottom-2 z-10 sm:inset-x-5 sm:bottom-7 ${
                    reducedMotion ? '' : panel.slamClass
                  }`}
                >
                  <span
                    className={`hidden px-2.5 py-1 font-display text-[10px] font-extrabold tracking-[0.16em] text-white uppercase sm:inline-block ${panel.accent}`}
                  >
                    {panel.code}
                  </span>
                  <p className="font-display text-sm leading-[0.95] font-extrabold tracking-[-0.03em] text-white uppercase sm:mt-2 sm:text-2xl lg:text-3xl">
                    {panel.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ================================================================
            BEAT 05 (8.4s – 10.5s): Full-Bleed Ads Growth Explosion
            ================================================================ */}
        <div
          className={`absolute inset-0 overflow-hidden bg-[#060911] ${
            activeBeat === 4 ? 'z-10 opacity-100' : 'z-0 opacity-0'
          }`}
        >
          <div
            key={activeBeat === 4 ? `b4-${beatRunId}` : 'b4-idle'}
            className="relative h-full w-full overflow-hidden"
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 75% 65% at 65% 55%, rgba(36,91,219,0.45), transparent 72%), radial-gradient(ellipse 45% 45% at 25% 25%, rgba(123,97,255,0.28), transparent 70%)',
              }}
            />

            <div className="absolute inset-x-3 bottom-0 flex h-[62%] items-end gap-1.5 sm:inset-x-10 sm:h-[78%] sm:gap-4">
              {EXPLOSION_BARS.map((bar, index) => (
                <div key={index} className="flex h-full flex-1 items-end">
                  <div className={`w-full rounded-none ${bar.h} ${bar.tone} ${reducedMotion ? '' : bar.cls}`} />
                </div>
              ))}
            </div>

            <svg
              viewBox="0 0 1200 480"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                d="M 20 430 L 220 375 L 420 315 L 620 250 L 820 175 L 1010 96 L 1180 28"
                fill="none"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="square"
                strokeLinejoin="miter"
                className={reducedMotion ? 'opacity-100' : 'dexs-explosion-curve'}
                style={reducedMotion ? { strokeDashoffset: 0 } : undefined}
              />
            </svg>

            <div className="shell relative z-10 flex h-full flex-col justify-between py-4 sm:py-12">
              <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-3">
                <div className="border border-white/30 bg-[#060911]/90 px-2 py-1.5 shadow-[3px_3px_0_0_rgba(36,91,219,0.5)] sm:px-4 sm:py-2.5 sm:shadow-[5px_5px_0_0_rgba(36,91,219,0.5)]">
                  <p className="truncate font-display text-[8px] font-bold tracking-[0.1em] text-eyebrow-navy uppercase sm:text-[10px] sm:tracking-[0.14em]">
                    PIPELINE
                  </p>
                  <p className="truncate font-display text-xs font-extrabold text-white sm:text-2xl">227 LEADS</p>
                </div>
                <div className="border border-[#7b61ff]/75 bg-[#060911]/90 px-2 py-1.5 shadow-[3px_3px_0_0_rgba(123,97,255,0.45)] sm:px-4 sm:py-2.5 sm:shadow-[5px_5px_0_0_rgba(123,97,255,0.45)]">
                  <p className="truncate font-display text-[8px] font-bold tracking-[0.1em] text-eyebrow-navy uppercase sm:text-[10px] sm:tracking-[0.14em]">
                    EFFICIENCY
                  </p>
                  <p className="truncate font-display text-xs font-extrabold text-white sm:text-2xl">CPL -40%</p>
                </div>
                <div className="border border-white/40 bg-blue px-2 py-1.5 text-white shadow-[3px_3px_0_0_rgba(6,9,17,0.9)] sm:px-4 sm:py-2.5 sm:shadow-[5px_5px_0_0_rgba(6,9,17,0.9)]">
                  <p className="truncate font-display text-[8px] font-bold tracking-[0.1em] text-white/85 uppercase sm:text-[10px] sm:tracking-[0.14em]">
                    RETURN
                  </p>
                  <p className="truncate font-display text-xs font-extrabold text-white sm:text-2xl">ROAS 4.2×</p>
                </div>
              </div>

              <div className="relative my-auto h-[64px] pb-2 sm:h-[160px] sm:pb-0">
                {reducedMotion ? (
                  <p className="font-display text-2xl leading-[0.9] font-extrabold tracking-[-0.04em] text-white uppercase sm:text-6xl lg:text-[clamp(48px,7vw,104px)]">
                    SCALE LEADS &amp; SALES
                  </p>
                ) : (
                  <>
                    <p className="dexs-word-flash-1 absolute inset-x-0 top-0 font-display text-2xl leading-[0.9] font-extrabold tracking-[-0.04em] text-white uppercase sm:text-6xl lg:text-[clamp(48px,7vw,104px)]">
                      BEYOND TRAFFIC
                    </p>
                    <p className="dexs-word-flash-2 absolute inset-x-0 top-0 font-display text-2xl leading-[0.9] font-extrabold tracking-[-0.04em] text-eyebrow-light uppercase sm:text-6xl lg:text-[clamp(48px,7vw,104px)]">
                      SCALE LEADS &amp; SALES
                    </p>
                  </>
                )}
              </div>
              <div />
            </div>
          </div>
        </div>

        {/* ================================================================
            HARD-CUT WHIP SLASH (< 200ms on beat transitions)
            ================================================================ */}
        {!reducedMotion && hasCut && (
          <div
            key={`whip-${activeBeat}-${beatRunId}`}
            className="dexs-montage-whip pointer-events-none absolute inset-y-0 left-0 z-30 w-32 border-r-4 border-white"
            style={{
              background:
                'linear-gradient(90deg, rgba(36,91,219,0) 0%, rgba(36,91,219,0.75) 65%, rgba(255,255,255,0.65) 100%)',
            }}
          />
        )}
      </div>
    </div>
  )
}
