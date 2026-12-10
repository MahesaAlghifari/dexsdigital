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
      className="h-4 w-4 shrink-0 text-eyebrow-navy sm:h-6 sm:w-6"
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
        <div key={item} className="flex shrink-0 items-center gap-3 pr-3 sm:gap-6 sm:pr-6">
          <DexsGeometricMark />
          <span className="font-display text-base font-extrabold tracking-[0.04em] whitespace-nowrap text-white uppercase sm:text-2xl lg:text-3xl">
            {leadText}
          </span>
          {accentStyle === 'pill' ? (
            <span className="inline-block rounded-none bg-blue px-2.5 py-0.5 font-display text-sm font-extrabold tracking-[0.04em] whitespace-nowrap text-white uppercase sm:px-3 sm:text-xl lg:text-2xl">
              {accentText}
            </span>
          ) : (
            <span className="font-display text-base font-extrabold tracking-[0.04em] whitespace-nowrap text-eyebrow-navy uppercase sm:text-2xl lg:text-3xl">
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
      className="surface-dark flex h-[48px] w-full items-center overflow-hidden border-y border-white/10 bg-navy text-white sm:h-[76px]"
    >
      <div className="dexs-marquee-track">
        <MarqueeChunk leadText={leadText} accentText={accentText} accentStyle={accentStyle} />
        <div aria-hidden="true" className="flex shrink-0 items-center select-none">
          <MarqueeChunk leadText={leadText} accentText={accentText} accentStyle={accentStyle} />
        </div>
      </div>
    </div>
  )
}
