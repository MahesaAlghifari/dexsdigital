interface EditorialLabelStackProps {
  kicker: string
  headline: string
  subBadge?: string
  sticky?: boolean
}

export function EditorialLabelStack({
  kicker,
  headline,
  subBadge,
  sticky = false,
}: EditorialLabelStackProps) {
  return (
    <div className={`flex flex-col items-start gap-1.5 ${sticky ? 'lg:sticky lg:top-28' : ''}`}>
      <span className="inline-block rounded-none bg-blue px-3 py-1 font-display text-xs font-medium tracking-[0.14em] text-white uppercase">
        {kicker}
      </span>

      <h2 className="inline-block rounded-none bg-blue px-3.5 py-1 font-display text-3xl font-extrabold tracking-[-0.02em] text-white uppercase sm:text-4xl lg:text-5xl">
        {headline}
      </h2>

      {subBadge && (
        <span className="inline-block rounded-none bg-navy px-3 py-1 font-display text-[11px] font-bold tracking-[0.14em] text-white uppercase">
          {subBadge}
        </span>
      )}
    </div>
  )
}
