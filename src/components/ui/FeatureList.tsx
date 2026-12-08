export function FeatureList({ items, dark = false, columns = 1 }: { items: string[]; dark?: boolean; columns?: 1 | 2 }) {
  return (
    <div className={columns === 2 ? 'mt-10 grid grid-cols-1 gap-3.5 md:mt-12 md:grid-cols-2' : 'grid grid-cols-1 gap-3'}>
      {items.map((item, i) => (
        <div
          key={item}
          className={`flex items-center gap-4 rounded-none px-5 py-4 text-[15px] leading-snug ${
            dark ? 'bg-white/10 text-white' : 'bg-ice/75 text-navy'
          }`}
        >
          <span
            className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-none text-xs font-bold ${
              dark ? 'bg-white/15 text-white' : 'bg-soft text-blue'
            }`}
          >
            {String(i + 1).padStart(2, '0')}
          </span>
          <span>{item}</span>
        </div>
      ))}
    </div>
  )
}
