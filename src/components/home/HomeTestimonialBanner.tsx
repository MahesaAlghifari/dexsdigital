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
      className="surface-dark relative scroll-mt-20 overflow-hidden bg-blue pt-12 pb-0 text-white sm:pt-16 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-between lg:pt-16 lg:pb-0 lg:snap-start"
    >
      <div className="shell lg:flex lg:flex-1 lg:flex-col lg:justify-between">
        <div className="grid grid-cols-1 items-end gap-6 lg:flex-1 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-4 pb-4 lg:col-span-7 lg:my-auto lg:py-8">
            <p className="font-display text-xs font-medium tracking-[0.18em] text-eyebrow-light uppercase">
              {active.eyebrow}
            </p>

            <h2 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-white uppercase sm:text-5xl lg:text-6xl">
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

            {slides.length > 1 && (
              <div
                className="flex items-center gap-1 pt-2"
                role="group"
                aria-label="Testimonial slides"
              >
                {slides.map((slide, idx) => {
                  const isSelected = idx === safeIndex
                  return (
                    <button
                      key={`${slide.author}-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show slide ${idx + 1}: ${slide.heading}`}
                      aria-pressed={isSelected}
                      className="inline-flex min-h-9 min-w-9 items-center justify-center p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span
                        aria-hidden="true"
                        className={`block h-3 w-3 rounded-full transition-colors ${
                          isSelected ? 'bg-navy' : 'bg-white/45 hover:bg-white'
                        }`}
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="flex justify-center self-end lg:col-span-5 lg:justify-end">
            <img
              src={resolveMediaUrl('/media/studio/partner-portrait.webp')}
              alt={`${active.author} — ${active.role}`}
              className="block max-h-[260px] w-auto object-contain object-bottom drop-shadow-[0_18px_28px_rgba(17,24,39,0.28)] sm:max-h-[340px] lg:h-[460px] lg:max-h-none xl:h-[540px]"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
