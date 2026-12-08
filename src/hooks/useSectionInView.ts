import { useEffect, useRef, useState, type RefObject } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

export interface UseSectionInViewOptions {
  threshold?: number
  rootMargin?: string
  once?: boolean
}

export function useSectionInView<T extends HTMLElement = HTMLElement>(
  options: UseSectionInViewOptions = {},
): { ref: RefObject<T | null>; inView: boolean } {
  const { threshold = 0.12, rootMargin = '0px 0px -4% 0px', once = true } = options
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState<boolean>(
    () => reducedMotion || typeof window === 'undefined' || typeof IntersectionObserver === 'undefined',
  )

  useEffect(() => {
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const node = ref.current
    if (!node) return

    // Synchronous check prevents any stuck opacity:0 when reloading mid-page
    const rect = node.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
      setInView(true)
      if (once) return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight * 0.95) {
            setInView(true)
            if (once) {
              observer.disconnect()
            }
          } else if (!once) {
            setInView(false)
          }
        }
      },
      { threshold, rootMargin },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [once, reducedMotion, rootMargin, threshold])

  return { ref, inView: reducedMotion ? true : inView }
}
