import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'

type CursorVariant = 'default' | 'interactive' | 'view' | 'text' | 'hidden'

const TEXT_CURSOR_SELECTOR =
  'p, h1, h2, h3, h4, h5, h6, blockquote, li, dd, dt, pre, code, address, figcaption'

/**
 * Geometric animated cursor tailored to DEXS Digital's Swiss-editorial aesthetic.
 * Active only on desktop fine-pointer devices and disabled when reduced motion is preferred.
 */
export function CustomCursor() {
  const prefersReducedMotion = usePrefersReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [visible, setVisible] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [onDark, setOnDark] = useState(false)
  const [variant, setVariant] = useState<CursorVariant>('default')

  const dotRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const targetPos = useRef({ x: -100, y: -100 })
  const smoothPos = useRef({ x: -100, y: -100 })
  const rafId = useRef<number | null>(null)
  const visibleRef = useRef(false)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px)')
    const sync = () => setEnabled(mq.matches && !prefersReducedMotion)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [prefersReducedMotion])

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor')
      return
    }

    document.documentElement.classList.add('has-custom-cursor')

    const resolveState = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return
      const isTextControl = Boolean(
        target.closest('input, textarea, select, [contenteditable="true"]'),
      )
      if (isTextControl) {
        setVariant('hidden')
        return
      }

      const darkSurface = Boolean(target.closest('.surface-dark, footer'))
      setOnDark(darkSurface)

      if (target.closest('[data-cursor="view"], article a')) {
        setVariant('view')
        return
      }

      if (target.closest('a, button, [role="button"], label[for], summary')) {
        setVariant('interactive')
        return
      }

      if (target.closest(TEXT_CURSOR_SELECTOR)) {
        setVariant('text')
        return
      }

      setVariant('default')
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      targetPos.current.x = event.clientX
      targetPos.current.y = event.clientY

      if (!visibleRef.current) {
        smoothPos.current.x = event.clientX
        smoothPos.current.y = event.clientY
        visibleRef.current = true
        setVisible(true)
      }

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`
      }

      resolveState(event.target)
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') {
        visibleRef.current = false
        setVisible(false)
        setPressed(false)
        return
      }
      setPressed(true)
    }
    const onPointerUp = () => setPressed(false)
    const onLeaveWindow = () => {
      visibleRef.current = false
      setVisible(false)
      setPressed(false)
    }

    const tick = () => {
      smoothPos.current.x += (targetPos.current.x - smoothPos.current.x) * 0.2
      smoothPos.current.y += (targetPos.current.y - smoothPos.current.y) * 0.2

      if (frameRef.current) {
        frameRef.current.style.transform = `translate3d(${smoothPos.current.x}px, ${smoothPos.current.y}px, 0)`
      }

      rafId.current = window.requestAnimationFrame(tick)
    }

    rafId.current = window.requestAnimationFrame(tick)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })
    window.addEventListener('pointerup', onPointerUp, { passive: true })
    document.addEventListener('mouseleave', onLeaveWindow)
    window.addEventListener('blur', onLeaveWindow)

    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      if (rafId.current !== null) window.cancelAnimationFrame(rafId.current)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      document.removeEventListener('mouseleave', onLeaveWindow)
      window.removeEventListener('blur', onLeaveWindow)
    }
  }, [enabled])

  if (!enabled) return null

  const hideFrame = !visible || variant === 'hidden' || variant === 'text'
  const hiddenClass = hideFrame ? 'opacity-0 scale-50' : 'opacity-100'

  const frameStyle =
    variant === 'view'
      ? 'h-20 w-20 rotate-0 bg-blue text-white border-blue shadow-[0_12px_32px_rgba(36,91,219,0.35)]'
      : variant === 'interactive'
        ? `h-14 w-14 rotate-45 ${
            onDark ? 'border-white/90 bg-white/15' : 'border-blue bg-blue/10'
          }`
        : `h-10 w-10 rotate-0 ${
            onDark ? 'border-eyebrow-navy/85 bg-transparent' : 'border-blue/75 bg-transparent'
          }`

  const pressScale = pressed ? 'scale-75' : 'scale-100'
  const isTextVariant = variant === 'text'

  return (
    <div aria-hidden="true" className="dexs-cursor-layer pointer-events-none fixed inset-0 z-[9999]">
      <div
        ref={frameRef}
        className={`fixed top-0 left-0 will-change-transform transition-opacity duration-150 ${hiddenClass}`}
      >
        <div
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-none border-2 transition-[width,height,transform,background-color,border-color] duration-200 ease-out ${frameStyle} ${pressScale}`}
        >
          {variant === 'view' && (
            <span className="font-display text-[11px] font-extrabold tracking-[0.16em] uppercase">
              VIEW
            </span>
          )}
        </div>
      </div>

      <div
        ref={dotRef}
        className={`fixed top-0 left-0 will-change-transform transition-opacity duration-150 ${
          !visible || variant === 'hidden' || variant === 'view' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {isTextVariant ? (
          <div className="relative flex h-6 w-2.5 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-between">
            <span className={`h-[2px] w-2.5 rounded-none ${onDark ? 'bg-white' : 'bg-navy'}`} />
            <span className={`w-[2px] flex-1 rounded-none ${onDark ? 'bg-white' : 'bg-navy'}`} />
            <span className={`h-[2px] w-2.5 rounded-none ${onDark ? 'bg-white' : 'bg-navy'}`} />
          </div>
        ) : (
          <div
            className={`h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-none transition-transform duration-150 ${
              pressed ? 'scale-125' : 'scale-100'
            } ${onDark ? 'bg-white' : 'bg-blue'}`}
          />
        )}
      </div>
    </div>
  )
}
