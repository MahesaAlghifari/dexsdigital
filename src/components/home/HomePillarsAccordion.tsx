import { useState } from 'react'
import { Link } from 'react-router'
import dexsHeroImg from '@/assets/dexs-hero-1280.webp'
import logoDexs from '@/assets/logo-dexs.png'
import { HOME_PILLARS_DEFAULT } from '@/data/services'
import { useSectionInView } from '@/hooks/useSectionInView'
import { useLanguage } from '@/i18n'
import type { HomePillarItem } from '@/types'
import { normalizeHomePillars } from '@/utils/contentNormalization'
import { resolveMediaUrl } from '@/utils/mediaUrl'

const PANEL_MEDIA: Array<{ src: string; objectPosition: string; flip?: boolean }> = [
  { src: '/media/studio/studio-workspace.webp', objectPosition: '18% center' },
  { src: dexsHeroImg, objectPosition: 'center center' },
  { src: '/media/studio/studio-workspace.webp', objectPosition: '48% 35%' },
  { src: dexsHeroImg, objectPosition: '70% 40%', flip: true },
  { src: '/media/studio/studio-workspace.webp', objectPosition: '82% center' },
  { src: '/media/studio/studio-workspace.webp', objectPosition: '32% 65%', flip: true },
  { src: dexsHeroImg, objectPosition: '30% 60%' },
]

export function HomePillarsAccordion({ pillars }: { pillars?: HomePillarItem[] }) {
  const { ref, inView } = useSectionInView<HTMLDivElement>({ threshold: 0.08 })
  const { t } = useLanguage()
  const items = normalizeHomePillars(pillars, HOME_PILLARS_DEFAULT)
  const [activeIndex, setActiveIndex] = useState(0)

  return (
    <div
      ref={ref}
      aria-label="Dexs Digital Capabilities"
      className="surface-dark w-full overflow-hidden border-t-4 border-b-4 border-blue bg-navy text-white lg:flex lg:flex-1 lg:flex-col"
    >
      <div className="flex w-full flex-col lg:h-[calc(100svh-156px)] lg:min-h-[520px] lg:flex-1 lg:flex-row">
        {items.map((pillar, index) => {
          const isActive = activeIndex === index
          const panelId = `pillar-content-${pillar.id}-${index}`
          const media = PANEL_MEDIA[index % PANEL_MEDIA.length]
          const showLogo = pillar.id === 'dexs-digital' || pillar.id === 'dexs-studio'
          const imgSrc = media.src.startsWith('/') ? resolveMediaUrl(media.src) : media.src

          return (
            <div
              key={`${pillar.id}-${index}`}
              className={`dexs-pillar-strip relative flex flex-col overflow-hidden border-b-4 border-blue bg-navy last:border-b-0 lg:border-r-4 lg:border-b-0 lg:last:border-r-0 ${
                inView ? 'is-inview' : ''
              } ${isActive ? 'lg:flex-[4.2]' : 'lg:flex-[0.85]'}`}
              style={{ animationDelay: inView ? `${index * 60}ms` : '0ms' }}
            >
              <div
                aria-hidden="true"
                className={`dexs-pillar-photo-settle pointer-events-none absolute inset-0 ${inView ? 'is-inview' : ''}`}
                style={{ transitionDelay: inView ? `${index * 60}ms` : '0ms' }}
              >
                <img
                  src={imgSrc}
                  alt=""
                  className={`h-full w-full object-cover grayscale contrast-115 transition-transform duration-500 ${
                    isActive ? 'scale-100' : 'scale-105'
                  } ${media.flip ? '-scale-x-100' : ''}`}
                  style={{ objectPosition: media.objectPosition }}
                  loading="lazy"
                />
              </div>
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  isActive
                    ? 'bg-gradient-to-t from-navy/95 via-navy/60 to-navy/50'
                    : 'bg-navy/75 hover:bg-navy/60'
                }`}
              />

              <button
                type="button"
                aria-expanded={isActive}
                aria-controls={panelId}
                onClick={() => setActiveIndex(index)}
                className={`relative z-20 flex w-full items-center justify-between px-5 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white sm:px-6 sm:py-5 ${
                  isActive
                    ? 'cursor-default lg:pointer-events-none lg:hidden'
                    : 'lg:absolute lg:inset-0 lg:h-full lg:flex-col lg:items-start lg:justify-end lg:p-6 hover:bg-blue/10'
                }`}
              >
                <span
                  className={`font-display font-extrabold tracking-[0.04em] text-white uppercase ${
                    isActive
                      ? 'text-lg sm:text-2xl lg:hidden'
                      : 'text-lg sm:text-2xl lg:text-2xl xl:text-3xl lg:whitespace-nowrap lg:vertical-pillar-label'
                  }`}
                >
                  {pillar.tabLabel}
                </span>

                {!isActive && (
                  <span
                    aria-hidden="true"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center border border-white/25 bg-white/5 font-display text-sm font-bold text-eyebrow-navy sm:h-8 sm:w-8 sm:text-base lg:hidden"
                  >
                    +
                  </span>
                )}
              </button>

              <div
                id={panelId}
                className={`relative z-20 flex-col justify-end p-5 pt-2 sm:p-10 lg:mt-auto lg:h-full lg:p-12 ${
                  isActive ? 'flex' : 'hidden'
                }`}
              >
                {isActive && (
                  <div key={`active-${activeIndex}`} className="max-w-lg space-y-3 sm:space-y-5">
                    {showLogo ? (
                      <div className="dexs-pillar-badge-in flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center bg-white/95 px-2.5 py-1 shadow-sm sm:px-3 sm:py-1.5">
                          <img src={logoDexs} alt="DEXS Digital" className="h-6 w-auto object-contain sm:h-8" />
                        </span>
                        <span className="inline-block bg-navy/90 px-2.5 py-1 font-display text-[11px] font-extrabold tracking-[0.16em] text-eyebrow-navy uppercase sm:text-xs">
                          01 / {pillar.tabLabel}
                        </span>
                      </div>
                    ) : (
                      <span className="dexs-pillar-badge-in inline-block bg-blue/25 px-3 py-1 font-display text-[11px] font-extrabold tracking-[0.14em] text-eyebrow-navy uppercase sm:text-xs">
                        {String(index + 1).padStart(2, '0')} / {t.home.capabilityBadgeSuffix}
                      </span>
                    )}

                    <h3 className="dexs-pillar-title-in font-display text-2xl font-extrabold tracking-[-0.02em] text-white uppercase sm:text-4xl lg:text-5xl">
                      {pillar.title}
                    </h3>

                    <p className="dexs-pillar-body-in max-w-md text-sm leading-relaxed text-white/90 sm:text-lg">
                      {pillar.description}
                    </p>

                    <div className="dexs-pillar-cta-in pt-1 sm:pt-2">
                      <Link
                        to={pillar.to}
                        className="inline-flex min-h-11 items-center justify-center rounded-none bg-blue px-6 py-3 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-white hover:text-navy"
                      >
                        {pillar.ctaLabel}
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
