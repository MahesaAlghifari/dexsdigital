import { Link } from 'react-router'
import type { HomeData } from '@/types'

interface HomeStatementBannerProps {
  intro: HomeData['intro']
  primaryCta?: HomeData['hero']['primaryCta']
}

export function HomeStatementBanner({ intro, primaryCta }: HomeStatementBannerProps) {
  const ctaTo = primaryCta?.to || '/contact'

  return (
    <section
      id="home-statement"
      className="surface-dark relative z-10 scroll-mt-20 bg-blue py-12 text-center text-white sm:py-16 lg:flex lg:min-h-[calc(100svh-80px)] lg:flex-col lg:justify-center lg:py-16 lg:snap-start"
    >
      <div className="shell">
        <div className="mx-auto max-w-4xl">
          <h2 className="mx-auto max-w-3xl font-display text-[clamp(28px,4.2vw,52px)] leading-[1.06] font-extrabold tracking-[-0.02em] text-white uppercase">
            {intro.title}
          </h2>

          <div className="mx-auto mt-5 max-w-2xl space-y-3.5 text-base leading-relaxed text-white/90 sm:text-lg">
            <p>{intro.text}</p>
            <p>
              From conversion-engineered web architecture to high-intent paid acquisition, every engagement is built
              around clarity, speed, and measurable revenue outcomes.
            </p>
          </div>

          <div className="mt-7 flex justify-center">
            <Link
              to={ctaTo}
              className="inline-flex min-h-12 items-center justify-center rounded-none bg-navy px-8 py-3.5 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-white hover:text-navy"
            >
              GET IN TOUCH
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
