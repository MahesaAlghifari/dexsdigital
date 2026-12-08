import { HOME_TESTIMONIALS_DEFAULT } from '@/data/services'
import { useSectionInView } from '@/hooks/useSectionInView'
import type { HomeTestimonialItem } from '@/types'
import { normalizeFounderRole } from '@/utils/contentNormalization'
import { resolveMediaUrl } from '@/utils/mediaUrl'

export function HomeTestimonialBanner({ testimonials }: { testimonials?: HomeTestimonialItem[] }) {
  const { ref, inView } = useSectionInView<HTMLElement>({ threshold: 0.1 })
  const rawActive =
    testimonials && testimonials.length > 0 ? testimonials[0] : HOME_TESTIMONIALS_DEFAULT[0]
  const normalizedEyebrow = rawActive.eyebrow?.trim().toUpperCase()
  const active: HomeTestimonialItem = {
    ...rawActive,
    eyebrow: !normalizedEyebrow || normalizedEyebrow === 'PARTNERS SAY' ? 'FOUNDER SAY' : rawActive.eyebrow,
    author:
      rawActive.author?.trim().toUpperCase() === 'FOUNDER & PRODUCT LEAD'
        ? HOME_TESTIMONIALS_DEFAULT[0].author
        : rawActive.author,
    role: normalizeFounderRole(rawActive.role),
  }

  return (
    <section
      ref={ref}
      aria-label="Founder Say"
      className="surface-dark relative scroll-mt-20 overflow-hidden border-t border-white/10 bg-navy py-14 text-white sm:py-20 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-20 lg:snap-start"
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
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Editorial Quote Stage */}
          <div className="space-y-5 lg:col-span-7">
            <div className={`dexs-quote-head space-y-5 ${inView ? 'is-inview' : ''}`}>
              <div className="flex items-center gap-2.5">
                <span aria-hidden="true" className="h-2 w-2 rounded-none bg-blue select-none" />
                <p className="font-display text-xs font-bold tracking-[0.18em] text-eyebrow-navy uppercase">
                  {active.eyebrow}
                </p>
              </div>

              <h2 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-white uppercase sm:text-5xl lg:text-[54px]">
                {active.heading}
              </h2>
            </div>

            {/* Hard-offset sharp editorial quote card matching HomeBriefSection geometry */}
            <div className="relative pt-1">
              <div
                aria-hidden="true"
                className={`dexs-quote-offset pointer-events-none absolute -right-2 -bottom-2 h-full w-full rounded-none border-2 border-blue/40 bg-blue/15 select-none ${
                  inView ? 'is-inview' : ''
                }`}
              />
              <div
                className={`dexs-quote-card relative rounded-none border-2 border-blue bg-[#162033]/95 p-6 shadow-[8px_8px_0_0_rgba(36,91,219,0.35)] sm:p-8 ${
                  inView ? 'is-inview' : ''
                }`}
              >
                <div className="mb-4 flex items-center justify-between gap-4">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-none bg-blue font-display text-xl leading-none font-extrabold text-white select-none"
                  >
                    “
                  </span>
                </div>

                <blockquote className="text-base leading-relaxed text-white/95 sm:text-lg">
                  {active.quote}
                </blockquote>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-white/15 pt-4">
                  <span className="inline-block rounded-none bg-blue px-3 py-1 font-display text-xs font-extrabold tracking-[0.12em] text-white uppercase">
                    {active.author}
                  </span>
                  <span className="inline-block rounded-none border border-white/15 bg-navy px-3 py-1 text-xs font-medium tracking-[0.04em] text-white/85">
                    {active.role}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Framed Founder Visual */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className={`dexs-founder-frame relative w-full max-w-[380px] lg:max-w-[440px] ${inView ? 'is-inview' : ''}`}>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2.5 -bottom-2.5 h-full w-full rounded-none border-2 border-white/25 bg-blue/20 select-none"
              />
              <div className="relative flex flex-col overflow-hidden rounded-none border-2 border-blue bg-blue">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-0 select-none"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.10) 1px, transparent 1px)',
                    backgroundSize: '36px 36px',
                  }}
                />
                <div className="relative z-10 flex items-center justify-between border-b border-white/20 bg-navy/85 px-4 py-2.5">
                  <span className="font-display text-[10px] font-bold tracking-[0.16em] text-eyebrow-navy uppercase">
                    FOUNDER PERSPECTIVE
                  </span>
                  <span className="font-mono text-[10px] font-bold tracking-[0.12em] text-white/80 tabular-nums">
                    01
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-center overflow-hidden px-4 pt-5">
                  <img
                    src={resolveMediaUrl('/media/studio/partner-portrait.webp')}
                    alt={`${active.author} — ${active.role}`}
                    className={`dexs-founder-portrait block max-h-[290px] w-auto object-contain object-bottom drop-shadow-[0_18px_28px_rgba(17,24,39,0.35)] select-none sm:max-h-[340px] lg:h-[390px] lg:max-h-none ${
                      inView ? 'is-inview' : ''
                    }`}
                    loading="lazy"
                  />
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/20 bg-navy px-4 py-2.5">
                  <span className="font-display text-[10px] font-extrabold tracking-[0.14em] text-white uppercase">
                    DEXS DIGITAL LEADERSHIP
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
