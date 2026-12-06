import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

const RADIUS = 22
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function ScrollToTopButton({ hidden = false, stacked = false }: { hidden?: boolean; stacked?: boolean }) {
  const prefersReduced = usePrefersReducedMotion()
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let rafId = 0

    const update = () => {
      rafId = 0
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      setVisible(scrollTop > 400)
      setProgress(Math.min(1, Math.max(0, scrollTop / maxScroll)))
    }

    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const isShown = visible && !hidden

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      aria-hidden={!isShown}
      tabIndex={isShown ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })}
      className={`surface-dark ${
        stacked ? 'relative' : 'fixed right-5 bottom-5 z-40 sm:right-8 sm:bottom-8'
      } inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-navy text-white shadow-[0_12px_30px_rgba(17,24,39,0.22)] transition-[opacity,transform,background-color] duration-300 hover:bg-blue ${
        isShown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
        viewBox="0 0 48 48"
        aria-hidden="true"
      >
        <circle cx="24" cy="24" r={RADIUS} fill="none" stroke="rgba(255, 255, 255, 0.16)" strokeWidth="2" />
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke="#dce7ff"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
        />
      </svg>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8 13V3" />
        <path d="M3.5 7.5 8 3l4.5 4.5" />
      </svg>
    </button>
  )
}
