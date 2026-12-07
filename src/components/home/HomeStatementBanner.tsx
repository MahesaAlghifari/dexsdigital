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
      className="surface-dark relative z-10 scroll-mt-20 bg-blue py-16 text-center text-white sm:py-24 lg:py-28"
    >
      <div className="shell">
        <div className="mx-auto max-w-4xl">
          <h2 className="font-display text-[clamp(30px,4.5vw,56px)] leading-[1.06] font-extrabold tracking-[-0.02em] text-white uppercase">
            {intro.title}
          </h2>

          <div className="mx-auto mt-6 max-w-2xl space-y-4 text-base leading-relaxed text-white/90 sm:text-lg">
            <p>{intro.text}</p>
            <p>
              From conversion-engineered web architecture to high-intent paid acquisition, every engagement is built
              around clarity, speed, and measurable revenue outcomes.
            </p>
          </div>

          <div className="mt-9 flex justify-center">
            <Link
              to={ctaTo}
              className="inline-flex min-h-12 items-center justify-center rounded-none bg-navy px-8 py-4 font-display text-xs font-bold tracking-[0.14em] text-white uppercase transition-colors hover:bg-white hover:text-navy"
            >
              GET IN TOUCH
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
