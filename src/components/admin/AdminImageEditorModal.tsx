import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react'
import type { ProjectMockupStyle } from '@/types'
import { ProjectMockupFrame } from '@/components/work/ProjectMockupFrame'
import {
  formatFileSize,
  getPresetAspectNumber,
  type ImageAspectPreset,
  loadImageElement,
  type ProcessedImageStats,
  processImageForUpload,
  renderTransformedCanvas,
  validateRawImageFile,
} from '@/utils/imageProcessor'
import { bakeMockupToFile } from '@/utils/mockupCanvas'
import { ADMIN_CARD_CLASS, ADMIN_PILL_BTN_PRIMARY, ADMIN_PILL_BTN_SECONDARY, AdminNotice } from './AdminUi'

export const MOCKUP_STYLE_CHOICES: Array<{ value: ProjectMockupStyle; label: string; description: string }> = [
  { value: 'slate-macbook', label: 'Slate MacBook', description: 'Laptop 16:10 · Rasio utuh' },
  { value: 'studio-glass', label: 'Studio Glass', description: 'Glass Float · Rasio utuh' },
  { value: 'volcanic-laptop', label: 'Volcanic Laptop', description: 'Warm 3D · Rasio utuh' },
  { value: 'neon-tablet', label: 'Neon Tablet', description: 'Tablet + Hand · Rasio utuh' },
  { value: 'graphite-laptop', label: 'Graphite Laptop', description: 'Close-Up Kanan' },
  { value: 'none', label: 'Tanpa Mockup', description: 'Banner · Aspect Ratio' },
]

export function getMockupChoiceLabel(style?: ProjectMockupStyle): string {
  return MOCKUP_STYLE_CHOICES.find((item) => item.value === (style ?? 'none'))?.label ?? 'Tanpa Mockup'
}

const ASPECT_OPTIONS: Array<{ value: ImageAspectPreset; label: string }> = [
  { value: 'free', label: 'Original' },
  { value: '16:10', label: '16:10' },
  { value: '16:9', label: '16:9' },
  { value: '4:3', label: '4:3' },
  { value: '1:1', label: '1:1' },
]

export function AdminImageEditorModal({
  file,
  defaultAspect = 'free',
  enableMockupPicker = true,
  mockupStyle,
  onMockupStyleChange,
  onCancel,
  onConfirm,
}: {
  file: File | null
  defaultAspect?: ImageAspectPreset
  enableMockupPicker?: boolean
  mockupStyle?: ProjectMockupStyle
  onMockupStyleChange?: (next: ProjectMockupStyle) => void
  onCancel: () => void
  onConfirm: (processedFile: File, stats: ProcessedImageStats) => Promise<void> | void
}) {
  const resolvedInitialMockup: ProjectMockupStyle = enableMockupPicker
    ? (mockupStyle ?? (onMockupStyleChange ? 'slate-macbook' : 'none'))
    : 'none'
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const loadedRef = useRef<{ img: HTMLImageElement; width: number; height: number; revoke: () => void } | null>(null)
  const dragStateRef = useRef<{ pointerId: number; startX: number; startY: number; startPanX: number; startPanY: number } | null>(null)
  const initialConfigRef = useRef({ defaultAspect, enableMockupPicker, mockupStyle: resolvedInitialMockup })
  initialConfigRef.current = { defaultAspect, enableMockupPicker, mockupStyle: resolvedInitialMockup }

  const [localMockupStyle, setLocalMockupStyle] = useState<ProjectMockupStyle>(resolvedInitialMockup)
  const [aspectPreset, setAspectPreset] = useState<ImageAspectPreset>(
    enableMockupPicker && resolvedInitialMockup !== 'none' ? 'free' : defaultAspect,
  )
  const [zoom, setZoom] = useState(1)
  const [panX, setPanX] = useState(0)
  const [panY, setPanY] = useState(0)
  const [rotationDeg, setRotationDeg] = useState(0)
  const [naturalSize, setNaturalSize] = useState<{ width: number; height: number } | null>(null)
  const [rawObjectUrl, setRawObjectUrl] = useState<string | null>(null)
  const [rotatedPreviewDataUrl, setRotatedPreviewDataUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const isUsingMockup = enableMockupPicker && localMockupStyle !== 'none'

  useEffect(() => {
    if (!file) {
      setRawObjectUrl(null)
      setRotatedPreviewDataUrl(null)
      return
    }

    const cfg = initialConfigRef.current
    const initialMockup: ProjectMockupStyle = cfg.enableMockupPicker ? cfg.mockupStyle : 'none'
    const initialUsingMockup = cfg.enableMockupPicker && initialMockup !== 'none'
    setLocalMockupStyle(initialMockup)
    setAspectPreset(initialUsingMockup ? 'free' : cfg.defaultAspect)
    setZoom(1)
    setPanX(0)
    setPanY(0)
    setRotationDeg(0)
    setRotatedPreviewDataUrl(null)
    setError(null)

    const validationError = validateRawImageFile(file)
    if (validationError) {
      setRawObjectUrl(null)
      setError(validationError)
      return
    }

    const nextObjectUrl = URL.createObjectURL(file)
    setRawObjectUrl(nextObjectUrl)

    let cancelled = false
    loadImageElement(file)
      .then((loaded) => {
        if (cancelled) {
          loaded.revoke()
          return
        }
        loadedRef.current?.revoke()
        loadedRef.current = loaded
        setNaturalSize({ width: loaded.width, height: loaded.height })
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to preview image.')
        }
      })

    return () => {
      cancelled = true
      URL.revokeObjectURL(nextObjectUrl)
      loadedRef.current?.revoke()
      loadedRef.current = null
      setNaturalSize(null)
      setRawObjectUrl(null)
    }
  }, [file])

  useEffect(() => {
    if (!file) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) {
        onCancel()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [file, busy, onCancel])

  useEffect(() => {
    const loaded = loadedRef.current
    if (!loaded || !naturalSize) return

    if (isUsingMockup) {
      if (rotationDeg === 0) {
        setRotatedPreviewDataUrl(null)
        return
      }
      const rendered = renderTransformedCanvas(
        loaded.img,
        loaded.width,
        loaded.height,
        {
          aspectRatio: null,
          zoom: 1,
          panX: 0,
          panY: 0,
          rotationDeg,
        },
        1080,
      )
      setRotatedPreviewDataUrl(rendered.toDataURL('image/webp', 0.85))
      return
    }

    const canvas = previewCanvasRef.current
    if (!canvas) return

    const rendered = renderTransformedCanvas(
      loaded.img,
      loaded.width,
      loaded.height,
      {
        aspectRatio: getPresetAspectNumber(aspectPreset),
        zoom,
        panX,
        panY,
        rotationDeg,
      },
      720,
    )

    canvas.width = rendered.width
    canvas.height = rendered.height
    const ctx = canvas.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(rendered, 0, 0)
    }
  }, [aspectPreset, zoom, panX, panY, rotationDeg, naturalSize, isUsingMockup])

  if (!file) return null

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (busy || !naturalSize) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: panX,
      startPanY: panY,
    }
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    const rect = event.currentTarget.getBoundingClientRect()
    const dx = (event.clientX - drag.startX) / Math.max(80, rect.width / 2)
    const dy = (event.clientY - drag.startY) / Math.max(80, rect.height / 2)
    setPanX(Math.max(-1, Math.min(1, drag.startPanX - dx)))
    setPanY(Math.max(-1, Math.min(1, drag.startPanY - dy)))
  }

  function handlePointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current
    if (drag && drag.pointerId === event.pointerId) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
      dragStateRef.current = null
    }
  }

  function handleSelectMockupStyle(next: ProjectMockupStyle) {
    if (busy) return
    setLocalMockupStyle(next)
    if (next === 'none') {
      setAspectPreset(defaultAspect)
      setPanX(0)
      setPanY(0)
    } else {
      setAspectPreset('free')
      setZoom(1)
      setPanX(0)
      setPanY(0)
    }
  }

  function resetAll() {
    setAspectPreset(isUsingMockup ? 'free' : defaultAspect)
    setZoom(1)
    setPanX(0)
    setPanY(0)
    setRotationDeg(0)
  }

  const shouldBakeMockup = isUsingMockup && !onMockupStyleChange

  async function handleConfirm() {
    if (!file || busy) return
    setBusy(true)
    setError(null)
    try {
      const { file: processedFile, stats } = shouldBakeMockup
        ? await bakeMockupToFile(file, rotationDeg, localMockupStyle as Exclude<ProjectMockupStyle, 'none'>)
        : await processImageForUpload(
            file,
            isUsingMockup
              ? {
                  aspectRatio: null,
                  zoom: 1,
                  panX: 0,
                  panY: 0,
                  rotationDeg,
                }
              : {
                  aspectRatio: getPresetAspectNumber(aspectPreset),
                  zoom,
                  panX,
                  panY,
                  rotationDeg,
                },
          )
      await onConfirm(processedFile, stats)
      if (enableMockupPicker && onMockupStyleChange) {
        onMockupStyleChange(localMockupStyle)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress and upload image.')
    } finally {
      setBusy(false)
    }
  }

  const mockupPreviewSrc = rotationDeg === 0 ? rawObjectUrl : rotatedPreviewDataUrl ?? rawObjectUrl

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-navy/55 p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="image-editor-title"
        className={`${ADMIN_CARD_CLASS} flex max-h-[92vh] w-full max-w-2xl flex-col overflow-y-auto shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line/70 px-4 py-4 sm:px-6">
          <div>
            <h2 id="image-editor-title" className="font-display text-lg font-bold text-navy">
              {enableMockupPicker ? 'Prepare Visual, Mockup & Upload' : 'Crop, Position & Compress Image'}
            </h2>
            <p className="mt-0.5 text-xs text-slate">
              {isUsingMockup
                ? 'Gambar dipertahankan 100% sesuai rasio asli agar tidak terpotong di dalam frame mockup.'
                : 'Drag inside the frame to adjust position, set aspect ratio, then upload as lightweight WebP.'}
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            aria-label="Close image editor"
            onClick={onCancel}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-line bg-white text-sm font-semibold text-navy hover:border-navy disabled:opacity-40"
          >
            ✕
          </button>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          {error && <AdminNotice type="error" message={error} onDismiss={() => setError(null)} />}

          {enableMockupPicker && (
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-navy">Mockup Style</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Mockup style selector">
                {MOCKUP_STYLE_CHOICES.map((opt) => {
                  const active = localMockupStyle === opt.value
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={busy}
                      aria-pressed={active}
                      onClick={() => handleSelectMockupStyle(opt.value)}
                      className={`flex min-h-11 flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? 'border-blue bg-soft/45 text-navy ring-2 ring-blue/20'
                          : 'border-line/75 bg-ice/40 text-slate hover:border-blue/50 hover:text-navy'
                      }`}
                    >
                      <span className="text-xs font-bold text-navy">{opt.label}</span>
                      <span className="mt-0.5 text-[10px] leading-snug text-slate">{opt.description}</span>
                    </button>
                  )
                })}
              </div>
              <p className="text-[11px] text-slate">
                {shouldBakeMockup
                  ? 'Mode Baked Canvas: bingkai mockup dirender langsung menjadi gambar WebP 1600×900 siap pakai.'
                  : localMockupStyle === 'graphite-laptop'
                    ? 'Graphite Laptop merupakan frame close-up (~18% tepi kanan UI terpotong bingkai secara artistik).'
                    : 'Screenshot disimpan penuh tanpa crop; bingkai mockup dirender dinamis dan dapat diganti kapan saja.'}
              </p>
            </div>
          )}

          {/* Preview Viewport: Live Mockup Frame OR Dark Crop Canvas */}
          <div className="flex flex-col items-center justify-center rounded-2xl bg-navy p-4 sm:p-5">
            {isUsingMockup && mockupPreviewSrc ? (
              <div className="aspect-[16/9] w-full max-w-xl overflow-hidden rounded-xl border border-white/15 bg-[#060c1d]">
                <ProjectMockupFrame
                  imageUrl={mockupPreviewSrc}
                  alt="Live mockup preview"
                  style={localMockupStyle}
                  projectName="Live Preview"
                  variant="overview"
                />
              </div>
            ) : (
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                title="Drag to reposition crop"
                className="relative flex max-h-[42vh] max-w-full cursor-grab items-center justify-center overflow-hidden rounded-xl border border-white/25 bg-black/30 select-none active:cursor-grabbing touch-none"
              >
                <canvas
                  ref={previewCanvasRef}
                  className="block max-h-[42vh] max-w-full object-contain"
                />
                {/* Subtle rule-of-thirds guides */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
                >
                  <span className="border-r border-b border-white/15" />
                  <span className="border-r border-b border-white/15" />
                  <span className="border-b border-white/15" />
                  <span className="border-r border-b border-white/15" />
                  <span className="border-r border-b border-white/15" />
                  <span className="border-b border-white/15" />
                  <span className="border-r border-white/15" />
                  <span className="border-r border-white/15" />
                  <span />
                </div>
              </div>
            )}
            <p className="mt-2.5 text-[11px] text-white/75">
              Original: {formatFileSize(file.size)}
              {naturalSize ? ` (${naturalSize.width}×${naturalSize.height})` : ''} · Target: WebP Auto-Compress
            </p>
          </div>

          {isUsingMockup ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line/65 bg-ice/45 p-4">
              <span className="inline-flex items-center rounded-full bg-soft px-3 py-1 text-xs font-semibold text-blue">
                Original Ratio Active · Gambar utuh tanpa pemotongan
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setRotationDeg((deg) => (deg - 90 + 360) % 360)}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  -90°
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setRotationDeg((deg) => (deg + 90) % 360)}
                  className={ADMIN_PILL_BTN_SECONDARY}
                >
                  +90°
                </button>
                {rotationDeg !== 0 && (
                  <button type="button" disabled={busy} onClick={resetAll} className={ADMIN_PILL_BTN_SECONDARY}>
                    Reset
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Aspect Ratio Presets */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-navy">Aspect Ratio</span>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Crop aspect ratio presets">
                  {ASPECT_OPTIONS.map((opt) => {
                    const active = aspectPreset === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        disabled={busy}
                        aria-pressed={active}
                        onClick={() => {
                          setAspectPreset(opt.value)
                          setPanX(0)
                          setPanY(0)
                        }}
                        className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold transition ${
                          active ? 'bg-blue text-white shadow-xs' : 'bg-ice text-slate hover:bg-soft/60 hover:text-navy'
                        }`}
                      >
                        {opt.label}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Zoom & Rotate Controls */}
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-line/65 bg-ice/45 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-navy">
                    <label htmlFor="editor-zoom">Zoom</label>
                    <span className="text-blue">{zoom.toFixed(2)}x</span>
                  </div>
                  <input
                    id="editor-zoom"
                    type="range"
                    min={1}
                    max={3}
                    step={0.05}
                    disabled={busy}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer accent-blue"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setRotationDeg((deg) => (deg - 90 + 360) % 360)}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    -90°
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setRotationDeg((deg) => (deg + 90) % 360)}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    +90°
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setPanX(0)
                      setPanY(0)
                    }}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    Center
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={resetAll}
                    className={ADMIN_PILL_BTN_SECONDARY}
                  >
                    Reset
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 px-4 py-4 sm:px-6">
          <button type="button" disabled={busy} onClick={onCancel} className={ADMIN_PILL_BTN_SECONDARY}>
            Cancel
          </button>
          <button
            type="button"
            disabled={busy || !naturalSize}
            onClick={() => void handleConfirm()}
            className={ADMIN_PILL_BTN_PRIMARY}
          >
            {busy ? 'Compressing & Uploading...' : 'Compress & Upload'}
          </button>
        </div>
      </div>
    </div>
  )
}
