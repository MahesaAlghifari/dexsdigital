export function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`arrow-svg w-[18px] fill-none stroke-current stroke-[1.6] transition-transform duration-200 ${className}`}>
      <path d="M4 10h11M11 5l5 5-5 5" />
    </svg>
  )
}
