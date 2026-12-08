import { Link } from 'react-router'
import type { HomeData } from '@/types'
import { ArrowIcon } from '@/components/ui/ArrowIcon'
import { HeroPicture } from '@/components/ui/HeroPicture'

export function HomeHero({ data }: { data: HomeData['hero'] }) {
  return (
    <section className="surface-dark flex min-h-[calc(100svh-80px)] flex-col justify-center bg-blue py-14 text-white sm:py-20 lg:py-24">
      <div className="shell grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14">
        <div className="flex flex-col justify-center space-y-6">
          <span className="inline-flex w-fit items-center rounded-none bg-white/15 px-4 py-1.5 text-xs font-semibold tracking-[0.14em] text-white uppercase">
            {data.tag}
          </span>
          <h1 className="max-w-[760px] font-display text-[44px] leading-[1.06] font-extrabold tracking-[-0.03em] sm:text-[clamp(52px,8vw,74px)] lg:text-[clamp(52px,4.8vw,72px)]">
            {data.titlePrefix} <em className="block not-italic text-[#c9d9ff]">{data.titleEmphasis}</em>
          </h1>
          <p className="max-w-[490px] text-base leading-[1.7] text-white/90">{data.description}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to={data.primaryCta.to}
              className="btn-lift inline-flex min-h-[52px] items-center gap-3 rounded-none bg-white px-6 py-3.5 text-sm font-semibold text-blue transition-colors hover:bg-navy hover:text-white active:translate-y-0 active:shadow-none"
            >
              {data.primaryCta.label} <ArrowIcon />
            </Link>
            <Link
              to={data.secondaryCta.to}
              className="inline-flex min-h-[52px] items-center gap-3 rounded-none bg-white/15 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/25"
            >
              {data.secondaryCta.label} <ArrowIcon />
            </Link>
          </div>
        </div>

        <div className="home-hero-visual rounded-none">
          <div className="visual-frame rounded-none">
            <HeroPicture
              alt="Abstract electric-blue glass and polished chrome sculpture"
              sizes="(max-width: 1023px) 100vw, 45vw"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
