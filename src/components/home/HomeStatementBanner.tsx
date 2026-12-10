import { Link } from 'react-router'
import { useSectionInView } from '@/hooks/useSectionInView'
import { useLanguage } from '@/i18n'
import type { HomeData } from '@/types'

interface HomeStatementBannerProps {
  hero?: HomeData['hero']
  intro: HomeData['intro']
  primaryCta?: HomeData['hero']['primaryCta']
}

export function HomeStatementBanner({ hero, intro, primaryCta }: HomeStatementBannerProps) {
  const { ref, inView } = useSectionInView<HTMLElement>({ threshold: 0.12 })
  const { t } = useLanguage()
  const ctaTo = primaryCta?.to || '/contact'
  const ctaLabel = primaryCta?.label?.trim() || t.home.statementTouchCta
  const badgeText = hero?.tag?.trim() || intro.index || '01 / STRATEGY & EXECUTION'
  const revealClass = `dexs-stmt-reveal ${inView ? 'is-inview' : ''}`

  return (
    <section
      ref={ref}
      id="home-statement"
      className="surface-dark relative z-10 scroll-mt-16 overflow-hidden border-y border-white/15 bg-blue py-10 text-center text-white sm:scroll-mt-20 sm:py-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-20 lg:snap-start"
    >
      {/* Layer 1: Swiss-editorial architectural hairline grid + subtle vignette */}
      <div
        aria-hidden="true"
        className="dexs-stmt-ambient-grid pointer-events-none absolute -inset-6 z-0 select-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.09) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 select-none"
        style={{
          background:
            'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(255,255,255,0.12) 0%, rgba(17,24,39,0.24) 100%)',
        }}
      />

      {/* Layer 2: Low-opacity background structural typography watermark */}
      <span
        aria-hidden="true"
        className="dexs-stmt-watermark pointer-events-none absolute top-1/2 left-1/2 z-0 font-display text-[clamp(48px,14vw,190px)] leading-none font-extrabold tracking-[-0.05em] whitespace-nowrap text-white/[0.045] uppercase select-none"
      >
        DEXS DIGITAL
      </span>

      <div className="shell relative z-10">
        <div
          className={`dexs-stmt-frame relative mx-auto max-w-4xl border border-white/20 bg-blue/45 px-4 py-7 backdrop-blur-[2px] sm:px-12 sm:py-14 ${
            inView ? 'is-inview' : ''
          }`}
        >
          {/* Sharp corner brackets + hairline crosshairs */}
          <span aria-hidden="true" className="pointer-events-none absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2 border-white select-none sm:h-5 sm:w-5" />
          <span aria-hidden="true" className="pointer-events-none absolute -top-px -right-px h-4 w-4 border-t-2 border-r-2 border-white select-none sm:h-5 sm:w-5" />
          <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -left-px h-4 w-4 border-b-2 border-l-2 border-white select-none sm:h-5 sm:w-5" />
          <span aria-hidden="true" className="pointer-events-none absolute -right-px -bottom-px h-4 w-4 border-r-2 border-b-2 border-white select-none sm:h-5 sm:w-5" />

          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-4 hidden font-mono text-xs text-white/55 select-none sm:block"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 left-4 hidden font-mono text-xs text-white/55 select-none sm:block"
          >
            +
          </span>

          <div className="mb-3.5 flex items-center justify-center gap-3 sm:mb-5">
            <span
              aria-hidden="true"
              className={`dexs-stmt-line hidden h-px w-10 origin-right bg-white/35 select-none sm:block ${
                inView ? 'is-inview' : ''
              }`}
            />
            <span
              className={`inline-block rounded-none bg-navy px-2.5 py-1 font-display text-[10px] font-bold tracking-[0.14em] text-eyebrow-navy uppercase sm:px-3 sm:text-[11px] sm:tracking-[0.16em] ${revealClass}`}
              style={{ transitionDelay: inView ? '40ms' : '0ms' }}
            >
              {badgeText}
            </span>
            <span
              aria-hidden="true"
              className={`dexs-stmt-line hidden h-px w-10 origin-left bg-white/35 select-none sm:block ${
                inView ? 'is-inview' : ''
              }`}
            />
          </div>

          <h1
            className={`mx-auto max-w-4xl font-display text-[clamp(26px,6.5vw,62px)] leading-[1.06] font-extrabold tracking-[-0.03em] text-white uppercase sm:leading-[1.03] ${revealClass}`}
            style={{ transitionDelay: inView ? '110ms' : '0ms' }}
          >
            {hero?.titlePrefix ? (
              <>
                <span className="block">{hero.titlePrefix}</span>{' '}
                <span className="mt-1 block text-eyebrow-light">{hero.titleEmphasis}</span>
              </>
            ) : (
              intro.title
            )}
          </h1>

          {hero?.titlePrefix && intro.title && (
            <p
              className={`mx-auto mt-3.5 max-w-2xl font-display text-base font-bold tracking-[-0.01em] text-white sm:mt-5 sm:text-xl ${revealClass}`}
              style={{ transitionDelay: inView ? '170ms' : '0ms' }}
            >
              {intro.title}
            </p>
          )}

          <div
            className={`mx-auto mt-3 max-w-2xl space-y-2.5 text-sm leading-relaxed text-white/95 sm:mt-4 sm:space-y-3 sm:text-lg ${revealClass}`}
            style={{ transitionDelay: inView ? '220ms' : '0ms' }}
          >
            <p>{intro.text}</p>
            {hero?.description && <p className="text-white/90">{hero.description}</p>}
          </div>

          <div
            className={`mt-6 flex flex-wrap justify-center gap-3 sm:mt-8 ${revealClass}`}
            style={{ transitionDelay: inView ? '280ms' : '0ms' }}
          >
            <Link
              to={ctaTo}
              className="inline-flex min-h-12 items-center justify-center rounded-none bg-navy px-8 py-3.5 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-white hover:text-navy"
            >
              {ctaLabel === 'Start a Project' ? t.home.statementTouchCta : ctaLabel}
            </Link>
            {hero?.secondaryCta?.to && (
              <Link
                to={hero.secondaryCta.to}
                className="inline-flex min-h-12 items-center justify-center rounded-none border border-white/40 bg-transparent px-7 py-3.5 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-navy"
              >
                {hero.secondaryCta.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
