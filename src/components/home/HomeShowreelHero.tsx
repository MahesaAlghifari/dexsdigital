import type { HomeData } from '@/types'
import { resolveMediaUrl } from '@/utils/mediaUrl'

export function HomeShowreelHero({ data }: { data: HomeData['hero'] }) {
  const scrollLabel = data.scrollNote?.trim() || 'SCROLL TO EXPLORE'

  return (
    <section className="surface-dark relative flex min-h-[480px] scroll-mt-20 flex-col justify-between overflow-hidden bg-navy text-white sm:min-h-[540px] lg:min-h-[calc(100svh-80px)] lg:max-h-none lg:snap-start">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={resolveMediaUrl('/media/studio/studio-workspace.webp')}
          alt=""
          className="h-full w-full object-cover object-center opacity-40"
          loading="eager"
          fetchPriority="high"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 78% 30%, rgba(36, 91, 219, 0.28), transparent 70%), linear-gradient(180deg, rgba(17, 24, 39, 0.78) 0%, rgba(17, 24, 39, 0.62) 52%, rgba(17, 24, 39, 0.92) 100%)',
          }}
        />
      </div>

      <div className="shell relative z-10 flex flex-1 flex-col justify-center py-12 sm:py-16 lg:py-20">
        <span className="inline-block w-fit rounded-none bg-blue px-4 py-1.5 font-display text-xs font-extrabold tracking-[0.14em] text-white uppercase">
          {data.tag}
        </span>

        <h1 className="mt-6 max-w-5xl font-display text-[clamp(38px,7vw,84px)] leading-[0.98] font-extrabold tracking-[-0.03em] text-white uppercase">
          <span className="block">{data.titlePrefix}</span>
          <span className="mt-1 block text-eyebrow-navy">{data.titleEmphasis}</span>
        </h1>
      </div>

      <div className="shell relative z-10 pb-8 sm:pb-10">
        <a
          href="#home-statement"
          className="inline-flex min-h-11 items-center gap-3 font-display text-xs font-bold tracking-[0.16em] text-white/80 uppercase transition-colors hover:text-eyebrow-navy"
        >
          <span>{scrollLabel}</span>
          <span aria-hidden="true" className="inline-block h-px w-8 bg-eyebrow-navy" />
        </a>
      </div>

      <div aria-hidden="true" className="relative z-10 h-2 w-full shrink-0 bg-blue" />
    </section>
  )
}
