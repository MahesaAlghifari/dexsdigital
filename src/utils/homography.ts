export type Point2D = [number, number]
export type Quad2D = [Point2D, Point2D, Point2D, Point2D] // [TL, TR, BR, BL]
export type PerspectiveMockupKey = 'volcanic-laptop' | 'neon-tablet' | 'graphite-laptop'

export interface PerspectiveMockupSpec {
  width: number
  height: number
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
    width: 1671,
    height: 941,
    // 8.0px uniform black bezel inside silver rim (~1.5% screen width), 9.5px above bottom hinge
    quad: [
      [557.3, 315.5],
      [1075.3, 186.2],
      [1169.7, 547.3],
      [637.1, 639.6],
    ],
    cornerRadiusPx: 11,
    bottomCornerRadiusPx: 3,
    screenBgColor: '#050608',
    hasNotch: true,
    notchLeftRatio: 0.5187,
    notchWidthRatio: 0.118,
    notchHeightRatio: 0.037,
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
