import { Link } from 'react-router'
import { useSectionInView } from '@/hooks/useSectionInView'
import { useLanguage } from '@/i18n'
import type { HomeTestimonialItem } from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { normalizeHomeAboutBanner } from '@/utils/contentNormalization'
import { resolveMediaUrl } from '@/utils/mediaUrl'

export function HomeTestimonialBanner({ testimonials }: { testimonials?: HomeTestimonialItem[] }) {
  const { ref, inView } = useSectionInView<HTMLElement>({ threshold: 0.1 })
  const { t } = useLanguage()
  const active = normalizeHomeAboutBanner(testimonials)

  return (
    <section
      ref={ref}
      aria-label="About Dexs"
      className="surface-dark relative scroll-mt-16 overflow-hidden border-t border-white/10 bg-navy py-10 text-white sm:scroll-mt-20 sm:py-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-20 lg:snap-start"
    >
      {/* Architectural dark grid & electric-blue spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 select-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/2 z-0 h-[460px] w-[460px] -translate-y-1/2 select-none"
        style={{
          background: 'radial-gradient(circle, rgba(36,91,219,0.28) 0%, transparent 70%)',
        }}
      />

      <div className="shell relative z-10">
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-12">
          {/* Left: Editorial About Dexs Narrative */}
          <div className="space-y-4 sm:space-y-5 lg:col-span-7">
            <div className={`dexs-quote-head space-y-3 sm:space-y-5 ${inView ? 'is-inview' : ''}`}>
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="h-2 w-2 rounded-none bg-blue select-none" />
                <p className="font-display text-xs font-bold tracking-[0.18em] text-eyebrow-navy uppercase">
                  {active.eyebrow}
                </p>
              </div>

              <h2 className="font-display text-2xl font-extrabold tracking-[-0.02em] text-white uppercase sm:text-5xl lg:text-[54px]">
                {active.heading}
              </h2>
            </div>

            {/* Hard-offset sharp editorial card matching HomeBriefSection geometry */}
            <div className="relative pt-1">
              <div
                aria-hidden="true"
                className={`dexs-quote-offset pointer-events-none absolute -right-1.5 -bottom-1.5 h-full w-full rounded-none border-2 border-blue/40 bg-blue/15 select-none sm:-right-2 sm:-bottom-2 ${
                  inView ? 'is-inview' : ''
                }`}
              />
              <div
                className={`dexs-quote-card relative rounded-none border-2 border-blue bg-[#162033]/95 p-5 shadow-[6px_6px_0_0_rgba(36,91,219,0.35)] sm:p-8 sm:shadow-[8px_8px_0_0_rgba(36,91,219,0.35)] ${
                  inView ? 'is-inview' : ''
                }`}
              >
                <div className="mb-3 flex items-center justify-between gap-4 sm:mb-4">
                  <span className="inline-flex items-center rounded-none bg-blue px-2.5 py-1 font-display text-[10px] font-extrabold tracking-[0.14em] text-white uppercase sm:px-3 sm:text-[11px] sm:tracking-[0.16em]">
                    {t.home.aboutDexsRibbon}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-white/95 sm:text-lg">{active.quote}</p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-3.5 sm:mt-6 sm:pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block rounded-none bg-blue px-2.5 py-1 font-display text-[11px] font-extrabold tracking-[0.12em] text-white uppercase sm:px-3 sm:text-xs">
                      {active.author}
                    </span>
                    <span className="inline-block rounded-none border border-white/15 bg-navy px-2.5 py-1 text-[11px] font-medium tracking-[0.04em] text-white/85 sm:px-3 sm:text-xs">
                      {active.role}
                    </span>
                  </div>

                  <Link
                    to="/about"
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2.5 rounded-none border-2 border-blue bg-blue px-5 py-2.5 font-display text-xs font-extrabold tracking-[0.14em] text-white uppercase transition-colors hover:border-white hover:bg-white hover:text-navy sm:w-auto"
                  >
                    <span>{t.home.aboutDexsCta}</span>
                    <ArrowIcon />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Framed Studio Visual */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className={`dexs-founder-frame relative w-full max-w-[420px] lg:max-w-[460px] ${inView ? 'is-inview' : ''}`}>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-1.5 -bottom-1.5 h-full w-full rounded-none border-2 border-white/25 bg-blue/20 select-none sm:-right-2.5 sm:-bottom-2.5"
              />
              <div className="relative flex flex-col overflow-hidden rounded-none border-2 border-blue bg-navy">
                <div className="relative z-10 hidden items-center justify-between border-b border-white/20 bg-navy px-4 py-2.5 sm:flex">
                  <span className="font-display text-[10px] font-bold tracking-[0.16em] text-eyebrow-navy uppercase">
                    {t.home.aboutDexsVisualTop}
                  </span>
                  <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-white/80 tabular-nums">
                    01
                  </span>
                </div>

                <div className="relative z-10 aspect-[16/10] max-h-[210px] w-full overflow-hidden bg-navy sm:aspect-[4/3] sm:max-h-none">
                  <img
                    src={resolveMediaUrl(active.imageUrl?.trim() || '/media/studio/studio-workspace.webp')}
                    alt="Dexs Digital studio workspace — Web Development, Creative Content & Performance Marketing"
                    className={`dexs-founder-portrait h-full w-full object-cover object-center select-none ${
                      inView ? 'is-inview' : ''
                    }`}
                    loading="lazy"
                  />
                </div>

                <div className="relative z-10 hidden items-center justify-between border-t border-white/20 bg-navy px-4 py-2.5 sm:flex">
                  <span className="font-display text-[10px] font-extrabold tracking-[0.14em] text-white uppercase">
                    {t.home.aboutDexsVisualBottom}
                  </span>
                  <span aria-hidden="true" className="h-2 w-2 rounded-none bg-blue select-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
