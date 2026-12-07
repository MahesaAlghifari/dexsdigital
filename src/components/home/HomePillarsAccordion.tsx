import { useState } from 'react'
import { Link } from 'react-router'
import { HOME_PILLARS_DEFAULT } from '@/data/services'
import logoDexs from '@/assets/logo-dexs.png'
import type { HomePillarItem } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'

const PANEL_MEDIA: Array<{ src: string; objectPosition: string }> = [
  { src: '/media/studio/studio-workspace.webp', objectPosition: '15% center' },
  { src: '/work/dexs-digital/design-1-home.webp', objectPosition: 'center top' },
  { src: '/work/dexs-digital/design-2-services.webp', objectPosition: 'center top' },
  { src: '/work/dexs-digital/dev-1-interactive-deliver.webp', objectPosition: 'center center' },
  { src: '/media/studio/studio-workspace.webp', objectPosition: '50% center' },
  { src: '/work/dexs-digital/design-3-work.webp', objectPosition: 'center top' },
  { src: '/media/studio/studio-workspace.webp', objectPosition: '85% center' },
]

export function HomePillarsAccordion({ pillars }: { pillars?: HomePillarItem[] }) {
  const items = pillars && pillars.length > 0 ? pillars : HOME_PILLARS_DEFAULT
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <section
      aria-label="Dexs Digital Capabilities"
      className="surface-dark w-full overflow-hidden border-b-4 border-blue bg-navy text-white"
    >
      <div className="flex w-full flex-col lg:h-[620px] lg:flex-row">
        {items.map((pillar, index) => {
          const isActive = activeIndex === index
          const panelId = `pillar-content-${pillar.id}-${index}`
          const media = PANEL_MEDIA[index % PANEL_MEDIA.length]
          const showLogo = pillar.id === 'dexs-studio' || index === 0

          return (
            <div
              key={`${pillar.id}-${index}`}
              className={`relative flex flex-col overflow-hidden border-b-4 border-blue bg-navy transition-[flex-grow] duration-500 ease-out last:border-b-0 lg:border-r-4 lg:border-b-0 lg:last:border-r-0 ${
                isActive ? 'lg:flex-[4.2]' : 'lg:flex-[0.85]'
              }`}
            >
              <img
                src={resolveMediaUrl(media.src)}
                alt=""
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 h-full w-full object-cover grayscale contrast-110 transition-transform duration-500 ${
                  isActive ? 'scale-100' : 'scale-105'
                }`}
                style={{ objectPosition: media.objectPosition }}
                loading="lazy"
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  isActive ? 'bg-navy/50' : 'bg-navy/75 hover:bg-navy/55'
                }`}
              />

              <button
                type="button"
                aria-expanded={isActive}
                aria-controls={panelId}
                onClick={() => setActiveIndex(index)}
                className={`relative z-20 flex w-full items-center justify-between px-6 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white ${
                  isActive
                    ? 'lg:pointer-events-none lg:hidden'
                    : 'lg:absolute lg:inset-0 lg:h-full lg:flex-col lg:items-start lg:justify-end lg:p-6 hover:bg-blue/10'
                }`}
              >
                <span
                  className={`font-display font-extrabold tracking-[0.04em] text-white uppercase ${
                    isActive
                      ? 'text-xl sm:text-2xl lg:hidden'
                      : 'text-xl sm:text-2xl lg:text-2xl xl:text-3xl lg:whitespace-nowrap lg:vertical-pillar-label'
                  }`}
                >
                  {pillar.tabLabel}
                </span>

                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-white/25 bg-white/5 font-display text-base font-bold text-eyebrow-navy lg:hidden"
                >
                  {isActive ? '−' : '+'}
                </span>
              </button>

              <div
                id={panelId}
                className={`relative z-20 flex-col justify-end p-6 pt-2 sm:p-10 lg:mt-auto lg:h-full lg:p-12 ${
                  isActive ? 'flex' : 'hidden'
                }`}
              >
                <div className="max-w-lg space-y-5">
                  {showLogo ? (
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="inline-flex items-center bg-white px-3.5 py-2">
                        <img src={logoDexs} alt="DEXS Digital" className="h-7 w-auto object-contain sm:h-8" />
                      </span>
                      <span className="font-display text-xs font-extrabold tracking-[0.16em] text-eyebrow-navy uppercase">
                        01 / {pillar.tabLabel}
                      </span>
                    </div>
                  ) : (
                    <span className="inline-block bg-blue/25 px-3 py-1 font-display text-xs font-extrabold tracking-[0.14em] text-eyebrow-navy uppercase">
                      {String(index + 1).padStart(2, '0')} / CAPABILITY
                    </span>
                  )}

                  <h3 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-white uppercase sm:text-4xl lg:text-5xl">
                    {pillar.title}
                  </h3>

                  <p className="max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
                    {pillar.description}
                  </p>

                  <div className="pt-2">
                    <Link
                      to={pillar.to}
                      className="inline-flex min-h-11 items-center justify-center rounded-none bg-blue px-6 py-3 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-white hover:text-navy"
                    >
                      {pillar.ctaLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
