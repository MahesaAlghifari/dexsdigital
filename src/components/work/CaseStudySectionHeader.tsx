import type { ReactNode } from 'react'

export function CaseStudySectionHeader({
  eyebrow,
  title,
  description,
  noticeText,
  rightSlot,
  titleId,
  dark = false,
}: {
  eyebrow: string
  title: string
  description?: string
  noticeText?: string
  rightSlot?: ReactNode
  titleId?: string
  dark?: boolean
}) {
  return (
    <div
      className={`flex flex-col gap-4 border-b pb-6 text-left lg:flex-row lg:items-end lg:justify-between ${
        dark ? 'border-white/15' : 'border-line/60'
      }`}
    >
      <div className="max-w-xl space-y-2.5 text-left">
        <p
          className={`inline-flex items-center gap-2 font-sans text-xs font-semibold tracking-[0.16em] uppercase tabular-nums ${
            dark ? 'text-eyebrow-navy' : 'text-blue'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-none ${dark ? 'bg-eyebrow-navy' : 'bg-blue'}`}
            aria-hidden="true"
          />
          <span>{eyebrow}</span>
        </p>
        <h2
          id={titleId}
          className={`font-display text-2xl leading-[1.2] font-bold tracking-[-0.025em] sm:text-[32px] ${
            dark ? 'text-white' : 'text-navy'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p className={`text-base leading-[1.7] font-normal ${dark ? 'text-white/75' : 'text-slate'}`}>
            {description}
          </p>
        )}
        {noticeText && (
          <div className="rounded-none bg-soft p-5 text-sm font-medium leading-relaxed text-navy">{noticeText}</div>
        )}
      </div>

      {rightSlot && <div className="min-w-0 max-w-full text-left lg:shrink-0 lg:text-right">{rightSlot}</div>}
    </div>
  )
}
