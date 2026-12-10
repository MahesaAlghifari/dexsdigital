import type { MockupFitMode, ProjectMockupStyle } from '@/types'

export type Point2D = [number, number]
export type Quad2D = [Point2D, Point2D, Point2D, Point2D] // [TL, TR, BR, BL]
export type PerspectiveMockupKey = 'volcanic-laptop' | 'neon-tablet' | 'graphite-laptop'

export interface PerspectiveMockupSpec {
  width: number
  height: number
  srcWidth?: number
  srcHeight?: number
  quad: Quad2D
  cornerRadiusPx: number
  bottomCornerRadiusPx: number
  screenBgColor: string
  hasNotch: boolean
  notchLeftRatio?: number
  notchWidthRatio?: number
  notchHeightRatio?: number
}

export const MOCKUP_SRC_WIDTH = 1000
export const MOCKUP_SRC_HEIGHT = 640

export function getPerspectiveSourceSize(spec: PerspectiveMockupSpec): { width: number; height: number } {
  return {
    width: spec.srcWidth ?? MOCKUP_SRC_WIDTH,
    height: spec.srcHeight ?? MOCKUP_SRC_HEIGHT,
  }
}

export const DEFAULT_MOCKUP_FIT: MockupFitMode = 'fit'

export const MOCKUP_FIT_CHOICES: Array<{ value: MockupFitMode; label: string; description: string }> = [
  { value: 'fill', label: 'Fill', description: 'Penuhi layar 100% penuh' },
  { value: 'fit', label: 'Fit', description: 'Utuh + wrap blur rapi' },
  { value: 'crop', label: 'Crop', description: 'Potong proporsional penuh' },
]

export const MOCKUP_SIZE_GUIDES: Record<
  ProjectMockupStyle,
  { recommended: string; compatible: string; cropRatio: number | null; ratioLabel: string }
> = {
  'volcanic-laptop': {
    recommended: 'Rekomendasi: 1450×1000 px atau 1600×1104 px (rasio 1.45:1)',
    compatible: 'Aman juga 1440×900 (16:10) / 1920×1080 (16:9)',
    cropRatio: 1000 / 690,
    ratioLabel: 'Layar 1.45:1',
  },
  'slate-macbook': {
    recommended: 'Rekomendasi: 1600×1024 px atau 1440×900 px (rasio 16:10)',
    compatible: 'Aman juga 1920×1080 (16:9) / 1600×1200 (4:3)',
    cropRatio: 16 / 10,
    ratioLabel: 'Layar 16:10',
  },
  'studio-glass': {
    recommended: 'Rekomendasi: 1920×1080 px atau 1600×900 px (rasio 16:9)',
    compatible: 'Aman juga 1440×900 (16:10) / gambar landscape apapun',
    cropRatio: 16 / 9,
    ratioLabel: 'Layar 16:9',
  },
  'neon-tablet': {
    recommended: 'Rekomendasi: 1600×1024 px atau 1600×1200 px (rasio 16:10 / 4:3)',
    compatible: 'Aman juga 1920×1080 (16:9) atau portrait pakai Wrap Utuh',
    cropRatio: 1000 / 640,
    ratioLabel: 'Layar 1.56:1',
  },
  'graphite-laptop': {
    recommended: 'Rekomendasi: 1600×1024 px atau 1440×900 px (rasio 16:10)',
    compatible: 'Frame close-up artistik (~18% sisi kanan UI terbingkai)',
    cropRatio: 1000 / 640,
    ratioLabel: 'Layar 1.56:1',
  },
  none: {
    recommended: 'Rekomendasi: 1600×1000 px (Cover 16:10) atau 1920×1080 px (Overview 16:9)',
    compatible: 'Sesuaikan dengan Aspect Ratio preset di bawah',
    cropRatio: null,
    ratioLabel: 'Original',
  },
}

export const SLATE_MACBOOK_SCREEN_RECT = {
  width: 1376,
  height: 768,
  // Covers full physical screen opening inside slate-macbook.webp (x=428..947, y=141..479)
  outerBezelRect: {
    leftPct: 31.1,
    topPct: 18.36,
    widthPct: 37.72,
    heightPct: 44.01,
  },
  // Slim MacBook Pro bezel (~8px = ~1.55% screen width around active 516x333px display)
  leftPct: 31.21,
  topPct: 18.62,
  widthPct: 37.5,
  heightPct: 43.36,
  screenBgColor: '#05070c',
} as const

export const PERSPECTIVE_MOCKUP_SPECS: Record<PerspectiveMockupKey, PerspectiveMockupSpec> = {
  'volcanic-laptop': {
    width: 1670,
    height: 942,
    srcWidth: 1000,
    srcHeight: 690,
    // Sub-pixel fitted inner screen (max_res <= 0.73px, natural ~1.446:1) + 2px outward bleed behind volcanic-laptop-mask.webp
    quad: [
      [549.3, 299.0],
      [1078.8, 169.2],
      [1177.0, 555.2],
      [637.1, 648.1],
    ],
    cornerRadiusPx: 0,
    bottomCornerRadiusPx: 0,
    screenBgColor: '#050608',
    hasNotch: false,
  },
  'neon-tablet': {
    width: 1672,
    height: 941,
    // Sub-pixel fitted inner glass (max residual <= 0.67px) inset cleanly by 3px
    quad: [
      [503.9, 145.6],
      [1319.4, 234.6],
      [1212.5, 743.8],
      [390.9, 616.5],
    ],
    cornerRadiusPx: 14,
    bottomCornerRadiusPx: 14,
    screenBgColor: '#070b14',
    hasNotch: false,
  },
  'graphite-laptop': {
    width: 1672,
    height: 941,
    // 12px slim black bezel inside inner silver rim (~1.2% width), symmetric off-canvas TR/BR around center notch (x=1280)
    quad: [
      [793.4, 157.5],
      [1768.0, -30.9],
      [1883.0, 533.9],
      [913.1, 726.4],
    ],
    cornerRadiusPx: 16,
    bottomCornerRadiusPx: 4,
    screenBgColor: '#05070c',
    hasNotch: true,
    notchLeftRatio: 0.4993,
    notchWidthRatio: 0.1027,
    notchHeightRatio: 0.035,
  },
}

/** Solves an 8x8 linear system with partial pivoting for 2D projective homography. */
export function computeHomography3x3(srcWidth: number, srcHeight: number, dstQuad: Quad2D): number[] {
  const srcQuad: Quad2D = [
    [0, 0],
    [srcWidth, 0],
    [srcWidth, srcHeight],
    [0, srcHeight],
  ]

  const A: number[][] = []
  const b: number[] = []
  for (let i = 0; i < 4; i++) {
    const [x, y] = srcQuad[i]
    const [X, Y] = dstQuad[i]
    A.push([x, y, 1, 0, 0, 0, -X * x, -X * y])
    b.push(X)
    A.push([0, 0, 0, x, y, 1, -Y * x, -Y * y])
    b.push(Y)
  }

  const n = 8
  for (let col = 0; col < n; col++) {
    let pivotRow = col
    let maxVal = Math.abs(A[col][col])
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(A[r][col])
      if (val > maxVal) {
        maxVal = val
        pivotRow = r
      }
    }
    if (pivotRow !== col) {
      ;[A[col], A[pivotRow]] = [A[pivotRow], A[col]]
      ;[b[col], b[pivotRow]] = [b[pivotRow], b[col]]
    }
    const diag = A[col][col] || 1e-12
    for (let r = col + 1; r < n; r++) {
      const factor = A[r][col] / diag
      for (let c = col; c < n; c++) {
        A[r][c] -= factor * A[col][c]
      }
      b[r] -= factor * b[col]
    }
  }

  const h = new Array<number>(n).fill(0)
  for (let r = n - 1; r >= 0; r--) {
    let sum = b[r]
    for (let c = r + 1; c < n; c++) {
      sum -= A[r][c] * h[c]
    }
    h[r] = sum / (A[r][r] || 1e-12)
  }

  return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1]
}

/** Converts a row-major 3x3 homography matrix into a column-major CSS matrix3d() string. */
export function homographyToCssMatrix3d(H: number[]): string {
  const [a, b, c, d, e, f, g, h, i] = H
  return `matrix3d(${a}, ${d}, 0, ${g}, ${b}, ${e}, 0, ${h}, 0, 0, 1, 0, ${c}, ${f}, 0, ${i})`
}

export function computeHomographyMatrix3d(srcWidth: number, srcHeight: number, dstQuad: Quad2D): string {
  return homographyToCssMatrix3d(computeHomography3x3(srcWidth, srcHeight, dstQuad))
}

export const BACKDROP_TEXT_MAX_LENGTH = 12
export const BACKDROP_META_MAX_LENGTH = 32

/** Normalizes optional volcanic-laptop backdrop typography to at most 12 uppercase chars. */
export function sanitizeBackdropText(raw?: string | null): string {
  if (typeof raw !== 'string') return ''
  return raw.trim().toUpperCase().slice(0, BACKDROP_TEXT_MAX_LENGTH)
}

/** Normalizes optional small top-corner backdrop metadata (max 32 chars, preserves casing). */
export function sanitizeBackdropMeta(raw?: string | null): string {
  if (typeof raw !== 'string') return ''
  return raw.trim().slice(0, BACKDROP_META_MAX_LENGTH)
}

/** Validates mockup fit mode with backward compatibility for legacy DB values. */
export function sanitizeMockupFit(raw?: unknown): MockupFitMode {
  if (raw === 'fill') return 'fill'
  if (raw === 'fit' || raw === 'ambient-wrap') return 'fit'
  if (raw === 'crop' || raw === 'cover') return 'crop'
  return DEFAULT_MOCKUP_FIT
}

/** Computes proportional small corner label font size for volcanic-laptop backdrop. */
export function getVolcanicBackdropMetaFontPx(canvasWidth: number): number {
  return Math.max(8, Math.round(canvasWidth * 0.0118))
}

let cachedBackdropMeasureCtx: CanvasRenderingContext2D | null | undefined

/**
 * Computes proportional Manrope display font size in px for a given canvas width
 * so 1..12 uppercase characters always fit cleanly behind the volcanic laptop lid.
 */
export function getVolcanicBackdropFontPx(textLength: number, canvasWidth: number): number {
  const len = Math.max(1, Math.min(BACKDROP_TEXT_MAX_LENGTH, Math.floor(textLength)))
  if (len <= 5) return Math.round(canvasWidth * 0.21)
  if (len === 6) return Math.round(canvasWidth * 0.175)
  const scale = Math.min(0.175, 0.96 / (len * 0.94))
  return Math.round(canvasWidth * scale)
}

/**
 * Measures real glyph width (including tracking-[0.04em]) so wide strings like
 * "MAHESA" or "WWWWWW" never clip horizontally against the 1670px stage edges.
 */
export function measureVolcanicBackdropFontPx(rawText: string, canvasWidth: number): number {
  const clean = sanitizeBackdropText(rawText)
  if (!clean) return 0
  let fontPx = getVolcanicBackdropFontPx(clean.length, canvasWidth)
  const maxWidth = canvasWidth * 0.88

  if (typeof document !== 'undefined') {
    if (cachedBackdropMeasureCtx === undefined) {
      try {
        cachedBackdropMeasureCtx = document.createElement('canvas').getContext('2d')
      } catch {
        cachedBackdropMeasureCtx = null
      }
    }
    const ctx = cachedBackdropMeasureCtx
    if (ctx) {
      ctx.font = `800 ${fontPx}px "Manrope", system-ui, sans-serif`
      const glyphsWidth = ctx.measureText(clean).width
      const trackingWidth = Math.max(0, clean.length - 1) * fontPx * 0.04
      const totalWidth = glyphsWidth + trackingWidth
      if (totalWidth > maxWidth && totalWidth > 0) {
        fontPx = Math.floor(fontPx * (maxWidth / totalWidth))
      }
    }
  }

  return fontPx
}

/** Inverts a row-major 3x3 matrix for backward pixel-level canvas texture mapping. */
export function invert3x3(m: number[]): number[] {
  const [a, b, c, d, e, f, g, h, i] = m
  const A = e * i - f * h
  const B = -(d * i - f * g)
  const C = d * h - e * g
  const D = -(b * i - c * h)
  const E = a * i - c * g
  const F = -(a * h - b * g)
  const G = b * f - c * e
  const H = -(a * f - c * d)
  const I = a * e - b * d
  const det = a * A + b * B + c * C || 1e-12
  return [A / det, D / det, G / det, B / det, E / det, H / det, C / det, F / det, I / det]
}
