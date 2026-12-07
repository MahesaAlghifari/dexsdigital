import { useState } from 'react'
import { HOME_TESTIMONIALS_DEFAULT } from '@/data/services'
import type { HomeTestimonialItem } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'

export function HomeTestimonialBanner({ testimonials }: { testimonials?: HomeTestimonialItem[] }) {
  const slides =
    testimonials && testimonials.length > 0 ? testimonials : HOME_TESTIMONIALS_DEFAULT
  const [activeIndex, setActiveIndex] = useState(0)
  const safeIndex = activeIndex < slides.length ? activeIndex : 0
  const active = slides[safeIndex]

  return (
    <section
      aria-label="Client and Partner Testimonials"
      className="surface-dark relative overflow-hidden bg-blue pt-16 pb-12 text-white sm:pt-20 sm:pb-16"
    >
      <div className="shell">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <p className="font-display text-xs font-medium tracking-[0.18em] text-eyebrow-light uppercase">
              {active.eyebrow}
            </p>

            <h2 className="font-display text-4xl font-extrabold tracking-[-0.02em] text-white uppercase sm:text-5xl lg:text-6xl">
              {active.heading}
            </h2>

            <blockquote className="max-w-xl text-base leading-relaxed text-white/95 sm:text-lg">
              {active.quote}
            </blockquote>

            <div className="flex flex-col items-start space-y-1.5 pt-1">
              <span className="inline-block rounded-none bg-navy px-3 py-1 font-display text-xs font-extrabold tracking-[0.12em] text-white uppercase">
                {active.author}
              </span>
              <span className="inline-block rounded-none bg-navy px-3 py-1 text-xs font-medium tracking-[0.04em] text-white/90">
                {active.role}
              </span>
            </div>
          </div>

          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <div className="relative aspect-[3/4] w-full max-w-[320px] overflow-hidden rounded-none border-4 border-white bg-navy shadow-2xl">
              <img
                src={resolveMediaUrl('/media/studio/partner-portrait.webp')}
                alt={`${active.author} — ${active.role}`}
                className="h-full w-full object-cover object-top"
                loading="lazy"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/50 via-transparent to-transparent"
              />
              <span className="absolute top-3 left-3 inline-block rounded-none bg-blue px-2.5 py-1 font-display text-[10px] font-extrabold tracking-[0.16em] text-white uppercase">
                DEXS / IMPACT
              </span>
            </div>
          </div>
        </div>

        {slides.length > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2.5" role="group" aria-label="Testimonial slides">
            {slides.map((slide, idx) => {
              const isSelected = idx === safeIndex
              return (
                <button
                  key={`${slide.author}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show slide ${idx + 1}: ${slide.heading}`}
                  aria-pressed={isSelected}
                  className={`h-3 w-3 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    isSelected ? 'bg-navy' : 'bg-white/45 hover:bg-white'
                  }`}
                />
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
