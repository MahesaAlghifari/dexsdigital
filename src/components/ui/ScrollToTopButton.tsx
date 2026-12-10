import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLanguage } from '@/i18n'

const SQUARE_SIZE = 40
const PERIMETER = SQUARE_SIZE * 4

export function ScrollToTopButton({ hidden = false, stacked = false }: { hidden?: boolean; stacked?: boolean }) {
  const prefersReduced = usePrefersReducedMotion()
  const { t } = useLanguage()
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
      aria-label={t.chrome.scrollToTopAria}
      aria-hidden={!isShown}
      tabIndex={isShown ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' })}
      className={`surface-dark ${
        stacked ? 'relative' : 'fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6'
      } inline-flex h-11 w-11 items-center justify-center rounded-none border border-white/25 bg-navy text-white shadow-[4px_4px_0_0_#111827] transition-[opacity,transform,background-color] duration-300 hover:bg-blue ${
        isShown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
      }`}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 44 44"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width={SQUARE_SIZE}
          height={SQUARE_SIZE}
          fill="none"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="2"
        />
        <rect
          x="2"
          y="2"
          width={SQUARE_SIZE}
          height={SQUARE_SIZE}
          fill="none"
          stroke="#dce7ff"
          strokeWidth="2"
          strokeDasharray={PERIMETER}
          strokeDashoffset={PERIMETER * (1 - progress)}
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
