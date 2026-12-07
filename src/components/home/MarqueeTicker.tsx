interface MarqueeTickerProps {
  leadText: string
  accentText: string
  accentStyle?: 'text' | 'pill'
}

const REPEAT_ITEMS = [0, 1, 2, 3, 4, 5]

function DexsGeometricMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      fill="none"
      className="h-6 w-6 shrink-0 text-eyebrow-navy sm:h-7 sm:w-7"
    >
      <rect x="3" y="3" width="22" height="22" stroke="currentColor" strokeWidth="2.2" />
      <rect x="8.5" y="8.5" width="11" height="11" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="22" cy="6" r="2" fill="currentColor" />
    </svg>
  )
}

function MarqueeChunk({ leadText, accentText, accentStyle }: MarqueeTickerProps) {
  return (
    <div className="flex shrink-0 items-center">
      {REPEAT_ITEMS.map((item) => (
        <div key={item} className="flex shrink-0 items-center gap-5 pr-5 sm:gap-7 sm:pr-7">
          <DexsGeometricMark />
          <span className="font-display text-2xl font-extrabold tracking-[0.04em] whitespace-nowrap text-white uppercase sm:text-3xl lg:text-4xl">
            {leadText}
          </span>
          {accentStyle === 'pill' ? (
            <span className="inline-block rounded-none bg-blue px-3 py-1 font-display text-xl font-extrabold tracking-[0.04em] whitespace-nowrap text-white uppercase sm:text-2xl lg:text-3xl">
              {accentText}
            </span>
          ) : (
            <span className="font-display text-2xl font-extrabold tracking-[0.04em] whitespace-nowrap text-eyebrow-navy uppercase sm:text-3xl lg:text-4xl">
              {accentText}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

export function MarqueeTicker({ leadText, accentText, accentStyle = 'text' }: MarqueeTickerProps) {
  return (
    <div
      role="region"
      aria-label={`${leadText} ${accentText}`}
      className="surface-dark flex h-[88px] w-full items-center overflow-hidden border-y border-white/10 bg-navy text-white select-none sm:h-[112px]"
    >
      <div className="dexs-marquee-track">
        <MarqueeChunk leadText={leadText} accentText={accentText} accentStyle={accentStyle} />
        <div aria-hidden="true" className="flex shrink-0 items-center">
          <MarqueeChunk leadText={leadText} accentText={accentText} accentStyle={accentStyle} />
        </div>
      </div>
    </div>
  )
}
