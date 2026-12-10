import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { HomeHeroBumper, type MontageBeatIndex } from '@/components/home/HomeHeroBumper'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { useLanguage } from '@/i18n'

const BEAT_DURATIONS_MS: readonly number[] = [1800, 2200, 2200, 2200, 2100] // Total = 10500ms (10.5s)
const BEAT_LABELS = ['01', '02', '03', '04', '05'] as const

export function HomeShowreelHero() {
  const reducedMotion = usePrefersReducedMotion()
  const { t } = useLanguage()

  const [activeBeat, setActiveBeat] = useState<MontageBeatIndex>(() => (reducedMotion ? 1 : 0))
  const [beatRunId, setBeatRunId] = useState(1)
  const [hasCut, setHasCut] = useState(false)
  const [isUserPaused, setIsUserPaused] = useState(false)
  const [isDocHidden, setIsDocHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  )

  const isPaused = reducedMotion || isUserPaused || isDocHidden

  const elapsedRef = useRef(0)
  const lastStartRef = useRef<number | null>(null)
  const parallaxHostRef = useRef<HTMLDivElement | null>(null)
  const pointerStateRef = useRef({
    curX: 0,
    curY: 0,
    targetX: 0,
    targetY: 0,
    rafId: 0,
    canHover: false,
  })

  useEffect(() => {
    if (reducedMotion) {
      setActiveBeat(1)
    }
  }, [reducedMotion])

  useEffect(() => {
    const onVisibility = () => setIsDocHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const syncPointerCap = () => {
      pointerStateRef.current.canHover = mq.matches
      if (!mq.matches && parallaxHostRef.current) {
        parallaxHostRef.current.style.setProperty('--hero-mx', '0')
        parallaxHostRef.current.style.setProperty('--hero-my', '0')
      }
    }
    syncPointerCap()
    mq.addEventListener('change', syncPointerCap)
    return () => {
      mq.removeEventListener('change', syncPointerCap)
      if (pointerStateRef.current.rafId) {
        cancelAnimationFrame(pointerStateRef.current.rafId)
      }
    }
  }, [])

  const cutToBeat = useCallback((nextBeat: MontageBeatIndex) => {
    elapsedRef.current = 0
    lastStartRef.current = null
    setActiveBeat(nextBeat)
    setBeatRunId((prev) => prev + 1)
    setHasCut(true)
  }, [])

  useEffect(() => {
    if (isPaused) return

    const beatDuration = BEAT_DURATIONS_MS[activeBeat] ?? 2100
    const remaining = Math.max(16, beatDuration - elapsedRef.current)
    lastStartRef.current = performance.now()

    const timer = window.setTimeout(() => {
      const next = ((activeBeat + 1) % 5) as MontageBeatIndex
      cutToBeat(next)
    }, remaining)

    return () => {
      window.clearTimeout(timer)
      if (lastStartRef.current !== null) {
        elapsedRef.current = Math.min(beatDuration, elapsedRef.current + (performance.now() - lastStartRef.current))
        lastStartRef.current = null
      }
    }
  }, [activeBeat, beatRunId, cutToBeat, isPaused])

  const scheduleParallaxFrame = useCallback(() => {
    const state = pointerStateRef.current
    if (state.rafId) return

    const step = () => {
      state.curX += (state.targetX - state.curX) * 0.14
      state.curY += (state.targetY - state.curY) * 0.14

      if (parallaxHostRef.current) {
        parallaxHostRef.current.style.setProperty('--hero-mx', state.curX.toFixed(4))
        parallaxHostRef.current.style.setProperty('--hero-my', state.curY.toFixed(4))
      }

      const settled =
        Math.abs(state.targetX - state.curX) < 0.001 && Math.abs(state.targetY - state.curY) < 0.001

      if (settled) {
        state.curX = state.targetX
        state.curY = state.targetY
        if (parallaxHostRef.current) {
          parallaxHostRef.current.style.setProperty('--hero-mx', state.curX.toFixed(4))
          parallaxHostRef.current.style.setProperty('--hero-my', state.curY.toFixed(4))
        }
        state.rafId = 0
        return
      }

      state.rafId = requestAnimationFrame(step)
    }

    state.rafId = requestAnimationFrame(step)
  }, [])

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (reducedMotion || !pointerStateRef.current.canHover) return
      const rect = event.currentTarget.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1
      pointerStateRef.current.targetX = Math.max(-1, Math.min(1, nx))
      pointerStateRef.current.targetY = Math.max(-1, Math.min(1, ny))
      scheduleParallaxFrame()
    },
    [reducedMotion, scheduleParallaxFrame],
  )

  const handlePointerLeave = useCallback(() => {
    if (!pointerStateRef.current.canHover) return
    pointerStateRef.current.targetX = 0
    pointerStateRef.current.targetY = 0
    scheduleParallaxFrame()
  }, [scheduleParallaxFrame])

  return (
    <section
      aria-label="Dexs Digital Showreel"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="surface-dark relative flex h-[64svh] min-h-[400px] max-h-[520px] scroll-mt-16 flex-col overflow-hidden bg-[#060911] text-white sm:h-[calc(100svh-80px)] sm:min-h-[560px] sm:max-h-[860px] sm:scroll-mt-20 lg:snap-start"
    >
      {/* Row 1: Pure Full-Bleed Montage Stage (Zero Floating Controls Inside) */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <HomeHeroBumper
          activeBeat={activeBeat}
          beatRunId={beatRunId}
          hasCut={hasCut}
          isPaused={isPaused}
          parallaxHostRef={parallaxHostRef}
        />
      </div>

      {/* Row 2: Dedicated Non-Overlapping Control Bar */}
      <div className="relative z-20 shrink-0 border-t border-white/15 bg-[#060911] py-2 sm:py-2.5">
        <div className="shell">
          <div className="flex items-center justify-start gap-2 pr-14 sm:pr-0">
            <div className="pointer-events-auto flex items-center gap-1.5">
              <div
                role="tablist"
                aria-label={t.home.showreelBeatsAria}
                className="inline-flex border border-white/25 bg-[#0b1120]"
              >
                {BEAT_LABELS.map((label, idx) => {
                  const beatIndex = idx as MontageBeatIndex
                  const isSelected = activeBeat === beatIndex
                  const beatMs = BEAT_DURATIONS_MS[beatIndex] ?? 2100
                  return (
                    <button
                      key={label}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-label={`Showreel beat ${label}`}
                      onClick={() => cutToBeat(beatIndex)}
                      className={`relative flex min-h-10 min-w-8 items-center justify-center border-r border-white/15 px-1.5 font-mono text-[10px] font-bold tracking-[0.1em] transition-colors last:border-r-0 sm:min-h-11 sm:min-w-10 sm:px-2.5 sm:text-[11px] sm:tracking-[0.12em] ${
                        isSelected ? 'bg-[#111827] text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span>{label}</span>
                      {isSelected && (
                        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-white/20">
                          {reducedMotion ? (
                            <span className="block h-full w-full bg-blue" />
                          ) : (
                            <span
                              key={`beat-prog-${activeBeat}-${beatRunId}`}
                              className={`dexs-beat-progress block h-full w-full bg-blue ${
                                isPaused ? 'is-paused' : ''
                              }`}
                              style={{ '--beat-ms': `${beatMs}ms` } as CSSProperties}
                            />
                          )}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>

              {!reducedMotion && (
                <button
                  type="button"
                  onClick={() => setIsUserPaused((prev) => !prev)}
                  aria-pressed={isUserPaused}
                  className="inline-flex min-h-10 items-center justify-center rounded-none border border-white/25 bg-[#0b1120] px-2.5 font-mono text-[10px] font-bold tracking-[0.1em] text-white uppercase transition-colors hover:border-blue hover:bg-blue sm:min-h-11 sm:px-3 sm:text-[11px] sm:tracking-[0.12em]"
                >
                  {isUserPaused ? t.home.showreelPlay : t.home.showreelPause}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="relative z-20 h-1.5 w-full shrink-0 bg-blue" />
    </section>
  )
}
