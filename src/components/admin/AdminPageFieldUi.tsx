import { type ReactNode, useEffect, useRef, useState } from 'react'
import { ADMIN_CARD_CLASS, ADMIN_INPUT_CLASS, ADMIN_TEXTAREA_CLASS } from '@/components/admin/AdminUi'

export function DetailSectionCard({
  badge,
  title,
  children,
}: {
  badge: string
  title: string
  children: ReactNode
}) {
  return (
    <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
      <div>
        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">{badge}</span>
        <h2 className="mt-3 font-display text-lg font-bold text-navy">{title}</h2>
      </div>
      {children}
    </section>
  )
}

export function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">{label}</p>
      <p className="text-sm leading-relaxed text-navy">{value || '—'}</p>
    </div>
  )
}

export function DetailBadgeList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">{label}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item, idx) => (
          <span key={idx} className="inline-flex rounded-full bg-ice px-3 py-1 text-xs font-medium text-navy">
            {item}
          </span>
        ))}
      </div>
    </div>
  )
}

export function FieldInput({
  id,
  label,
  value,
  onChange,
  multiline = false,
}: {
  id: string
  label: string
  value: string
  onChange: (next: string) => void
  multiline?: boolean
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-semibold text-navy">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={3}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={ADMIN_TEXTAREA_CLASS}
        />
      ) : (
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} className={ADMIN_INPUT_CLASS} />
      )}
    </div>
  )
}

export function StandardHeroCard({
  prefix,
  hero,
  onChange,
}: {
  prefix: string
  hero: { eyebrow: string; title: string; text: string }
  onChange: (next: { eyebrow: string; title: string; text: string }) => void
}) {
  return (
    <section className={`${ADMIN_CARD_CLASS} space-y-5 p-6 sm:p-8`}>
      <div>
        <span className="inline-flex rounded-full bg-soft px-3 py-1 text-[11px] font-semibold text-blue">01 · Hero</span>
        <h2 className="mt-3 font-display text-lg font-bold text-navy">Page Hero</h2>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FieldInput
          id={`${prefix}-hero-eyebrow`}
          label="Eyebrow"
          value={hero.eyebrow}
          onChange={(eyebrow) => onChange({ ...hero, eyebrow })}
        />
        <FieldInput
          id={`${prefix}-hero-title`}
          label="Title"
          value={hero.title}
          onChange={(title) => onChange({ ...hero, title })}
        />
      </div>
      <FieldInput
        id={`${prefix}-hero-text`}
        label="Lead Paragraph"
        value={hero.text}
        onChange={(text) => onChange({ ...hero, text })}
        multiline
      />
    </section>
  )
}

export function LinesEditor({
  id,
  label,
  items,
  onChange,
}: {
  id: string
  label: string
  items: string[]
  onChange: (next: string[]) => void
}) {
  const joined = items.join('\n')
  const [rawText, setRawText] = useState(joined)
  const lastEmittedRef = useRef(joined)

  useEffect(() => {
    if (joined !== lastEmittedRef.current) {
      lastEmittedRef.current = joined
      setRawText(joined)
    }
  }, [joined])

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-xs font-semibold text-navy">
        {label} (satu poin per baris)
      </label>
      <textarea
        id={id}
        rows={Math.max(4, items.length)}
        value={rawText}
        onChange={(e) => {
          const nextText = e.target.value
          setRawText(nextText)
          const cleaned = nextText.split('\n').map((s) => s.trimEnd()).filter(Boolean)
          lastEmittedRef.current = cleaned.join('\n')
          onChange(cleaned)
        }}
        onBlur={() => {
          const cleaned = rawText.split('\n').map((s) => s.trimEnd()).filter(Boolean)
          const normalized = cleaned.join('\n')
          lastEmittedRef.current = normalized
          setRawText(normalized)
        }}
        className={ADMIN_TEXTAREA_CLASS}
      />
    </div>
  )
}
