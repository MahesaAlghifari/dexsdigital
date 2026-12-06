import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

export function useAutoIntroScroll(targetId: string, delayMs = 1500) {
  const prefersReduced = usePrefersReducedMotion()
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (prefersReduced || hash || typeof window === 'undefined') return

    let cancelled = false
    const cancel = () => {
      cancelled = true
    }

    const listenerOpts: AddEventListenerOptions = { once: true, passive: true }
    let attachListenersTimer = 0
    let scrollTimer = 0

    // Defer listener attachment slightly so the click/pointerdown that initiated navigation
    // never cancels the upcoming route's auto-intro scroll, and wait for ScrollRestoration.
    attachListenersTimer = window.setTimeout(() => {
      if (cancelled || window.scrollY >= 40) return
      window.addEventListener('wheel', cancel, listenerOpts)
      window.addEventListener('touchstart', cancel, listenerOpts)
      window.addEventListener('pointerdown', cancel, listenerOpts)
      window.addEventListener('keydown', cancel, listenerOpts)
    }, 120)

    scrollTimer = window.setTimeout(() => {
      if (cancelled || window.scrollY >= 40) return
      const target = document.getElementById(targetId)
      if (!target) return
      const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 88)
      window.scrollTo({ top, behavior: 'smooth' })
    }, delayMs)

    return () => {
      cancelled = true
      window.clearTimeout(attachListenersTimer)
      window.clearTimeout(scrollTimer)
      window.removeEventListener('wheel', cancel)
      window.removeEventListener('touchstart', cancel)
      window.removeEventListener('pointerdown', cancel)
      window.removeEventListener('keydown', cancel)
    }
  }, [targetId, delayMs, prefersReduced, pathname, hash])
}
