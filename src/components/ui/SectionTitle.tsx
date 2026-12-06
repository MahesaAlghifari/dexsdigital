export function SectionTitle({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <div>
      {eyebrow && <p className="mb-6 text-xs font-semibold tracking-[0.15em] text-blue">{eyebrow}</p>}
      <h2 className="max-w-[850px] text-[clamp(32px,4.2vw,60px)]">{title}</h2>
      {text && <p className="mt-6 max-w-[680px] text-lg text-slate">{text}</p>}
    </div>
  )
}
