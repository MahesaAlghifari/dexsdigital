import graphiteLaptopBg from '@/assets/mockups/graphite-laptop.webp'
import neonTabletHandsMask from '@/assets/mockups/neon-tablet-hands.webp'
import neonTabletBg from '@/assets/mockups/neon-tablet.webp'
import slateMacbookBg from '@/assets/mockups/slate-macbook.webp'
import volcanicLaptopBg from '@/assets/mockups/volcanic-laptop.webp'
import type { ProjectMockupStyle } from '@/types'
import {
  computeHomography3x3,
  invert3x3,
  MOCKUP_SRC_HEIGHT,
  MOCKUP_SRC_WIDTH,
  PERSPECTIVE_MOCKUP_SPECS,
  type PerspectiveMockupKey,
  type Quad2D,
  SLATE_MACBOOK_SCREEN_RECT,
} from './homography'
import {
  encodeCanvasForUpload,
  loadImageElement,
  type ProcessedImageStats,
  renderTransformedCanvas,
  validateRawImageFile,
} from './imageProcessor'

const OUT_WIDTH = 1600
const OUT_HEIGHT = 900

const PERSPECTIVE_BG_ASSETS: Record<PerspectiveMockupKey, { bg: string; mask?: string }> = {
  'volcanic-laptop': { bg: volcanicLaptopBg },
  'neon-tablet': { bg: neonTabletBg, mask: neonTabletHandsMask },
  'graphite-laptop': { bg: graphiteLaptopBg },
}

function loadStaticImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Unable to load mockup template asset: ${src}`))
    img.src = src
  })
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  rTop: number,
  rBottom: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + rTop, y)
  ctx.lineTo(x + w - rTop, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + rTop)
  ctx.lineTo(x + w, y + h - rBottom)
  ctx.quadraticCurveTo(x + w, y + h, x + w - rBottom, y + h)
  ctx.lineTo(x + rBottom, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - rBottom)
  ctx.lineTo(x, y + rTop)
  ctx.quadraticCurveTo(x, y, x + rTop, y)
  ctx.closePath()
}

function drawContainedScreenshot(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  imgW: number,
  imgH: number,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
) {
  const scale = Math.min(boxW / Math.max(1, imgW), boxH / Math.max(1, imgH))
  const drawW = imgW * scale
  const drawH = imgH * scale
  const drawX = boxX + (boxW - drawW) / 2
  const drawY = boxY + (boxH - drawH) / 2
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, drawX, drawY, drawW, drawH)
}

function computeCoverPlacement(srcW: number, srcH: number, dstW: number, dstH: number) {
  const scale = Math.max(dstW / srcW, dstH / srcH)
  const drawW = srcW * scale
  const drawH = srcH * scale
  const offsetX = (dstW - drawW) / 2
  const offsetY = (dstH - drawH) / 2
  return { scale, drawW, drawH, offsetX, offsetY }
}

function buildSourceScreenCanvas(
  shotCanvas: HTMLCanvasElement,
  bgColor: string,
  rTop: number,
  rBottom: number,
  hasNotch: boolean,
  notchLeftRatio = 0.5,
  notchWidthRatio = 0.115,
  notchHeightRatio = 0.036,
): HTMLCanvasElement {
  const srcCanvas = document.createElement('canvas')
  srcCanvas.width = MOCKUP_SRC_WIDTH
  srcCanvas.height = MOCKUP_SRC_HEIGHT
  const ctx = srcCanvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is not available.')

  ctx.save()
  drawRoundedRectPath(ctx, 0, 0, MOCKUP_SRC_WIDTH, MOCKUP_SRC_HEIGHT, rTop, rBottom)
  ctx.clip()

  ctx.fillStyle = bgColor
  ctx.fillRect(0, 0, MOCKUP_SRC_WIDTH, MOCKUP_SRC_HEIGHT)

  drawContainedScreenshot(
    ctx,
    shotCanvas,
    shotCanvas.width,
    shotCanvas.height,
    0,
    0,
    MOCKUP_SRC_WIDTH,
    MOCKUP_SRC_HEIGHT,
  )

  const sheen = ctx.createLinearGradient(0, 0, MOCKUP_SRC_WIDTH * 0.72, MOCKUP_SRC_HEIGHT * 0.55)
  sheen.addColorStop(0, 'rgba(255,255,255,0.11)')
  sheen.addColorStop(0.42, 'rgba(255,255,255,0.025)')
  sheen.addColorStop(0.43, 'rgba(255,255,255,0)')
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, MOCKUP_SRC_WIDTH, MOCKUP_SRC_HEIGHT)

  if (hasNotch) {
    const notchW = MOCKUP_SRC_WIDTH * notchWidthRatio
    const notchH = MOCKUP_SRC_HEIGHT * notchHeightRatio
    const nx = MOCKUP_SRC_WIDTH * notchLeftRatio - notchW / 2
    ctx.fillStyle = '#040507'
    drawRoundedRectPath(ctx, nx, -1, notchW, notchH + 1, 0, 7)
    ctx.fill()
  }

  ctx.restore()
  return srcCanvas
}

function warpSourceOntoCanvas(
  dstCtx: CanvasRenderingContext2D,
  srcCanvas: HTMLCanvasElement,
  dstQuad: Quad2D,
) {
  const srcCtx = srcCanvas.getContext('2d')
  if (!srcCtx) return

  const srcW = srcCanvas.width
  const srcH = srcCanvas.height
  const dstW = dstCtx.canvas.width
  const dstH = dstCtx.canvas.height

  const srcData = srcCtx.getImageData(0, 0, srcW, srcH).data
  const dstImageData = dstCtx.getImageData(0, 0, dstW, dstH)
  const dstData = dstImageData.data

  const H = computeHomography3x3(srcW, srcH, dstQuad)
  const Hinv = invert3x3(H)
  const [m0, m1, m2, m3, m4, m5, m6, m7, m8] = Hinv

  const xs = dstQuad.map((p) => p[0])
  const ys = dstQuad.map((p) => p[1])
  const minX = Math.max(0, Math.floor(Math.min(...xs)) - 1)
  const maxX = Math.min(dstW - 1, Math.ceil(Math.max(...xs)) + 1)
  const minY = Math.max(0, Math.floor(Math.min(...ys)) - 1)
  const maxY = Math.min(dstH - 1, Math.ceil(Math.max(...ys)) + 1)

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const denom = m6 * x + m7 * y + m8
      if (Math.abs(denom) < 1e-8) continue
      const sx = (m0 * x + m1 * y + m2) / denom
      const sy = (m3 * x + m4 * y + m5) / denom
      if (sx < 0 || sx >= srcW - 1 || sy < 0 || sy >= srcH - 1) continue

      const x0 = Math.floor(sx)
      const y0 = Math.floor(sy)
      const fx = sx - x0
      const fy = sy - y0
      const w00 = (1 - fx) * (1 - fy)
      const w10 = fx * (1 - fy)
      const w01 = (1 - fx) * fy
      const w11 = fx * fy

      const i00 = (y0 * srcW + x0) * 4
      const i10 = i00 + 4
      const i01 = i00 + srcW * 4
      const i11 = i01 + 4

      const a = srcData[i00 + 3] * w00 + srcData[i10 + 3] * w10 + srcData[i01 + 3] * w01 + srcData[i11 + 3] * w11
      if (a <= 0.5) continue

      const alpha = a / 255
      const invAlpha = 1 - alpha
      const sr = srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11
      const sg = srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11
      const sb = srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11

      const di = (y * dstW + x) * 4
      dstData[di] = Math.round(sr * alpha + dstData[di] * invAlpha)
      dstData[di + 1] = Math.round(sg * alpha + dstData[di + 1] * invAlpha)
      dstData[di + 2] = Math.round(sb * alpha + dstData[di + 2] * invAlpha)
    }
  }

  dstCtx.putImageData(dstImageData, 0, 0)
}

function drawStudioGlassToCanvas(ctx: CanvasRenderingContext2D, shotCanvas: HTMLCanvasElement) {
  const baseGrad = ctx.createLinearGradient(0, 0, 0, OUT_HEIGHT)
  baseGrad.addColorStop(0, '#060c1d')
  baseGrad.addColorStop(1, '#0f1c3f')
  ctx.fillStyle = baseGrad
  ctx.fillRect(0, 0, OUT_WIDTH, OUT_HEIGHT)

  const spot = ctx.createRadialGradient(
    OUT_WIDTH * 0.52,
    OUT_HEIGHT * 0.62,
    40,
    OUT_WIDTH * 0.52,
    OUT_HEIGHT * 0.62,
    OUT_WIDTH * 0.48,
  )
  spot.addColorStop(0, 'rgba(36, 91, 219, 0.44)')
  spot.addColorStop(1, 'rgba(36, 91, 219, 0)')
  ctx.fillStyle = spot
  ctx.fillRect(0, 0, OUT_WIDTH, OUT_HEIGHT)

  const cardW = OUT_WIDTH * 0.78
  const glassPad = 8
  const bezelPad = 4
  const screenW = cardW - (glassPad + bezelPad) * 2
  const screenH = Math.round((screenW * 9) / 16)
  const headerH = 38
  const cardH = headerH + bezelPad * 2 + screenH + glassPad
  const cardX = (OUT_WIDTH - cardW) / 2
  const cardY = (OUT_HEIGHT - cardH) / 2

  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)'
  ctx.shadowBlur = 46
  ctx.shadowOffsetY = 20
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)'
  ctx.fillRect(cardX, cardY, cardW, cardH)
  ctx.restore()

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)'
  ctx.lineWidth = 2
  ctx.strokeRect(cardX, cardY, cardW, cardH)

  const dotColors = ['rgba(255,255,255,0.45)', 'rgba(255,255,255,0.3)', 'rgba(255,255,255,0.22)']
  dotColors.forEach((c, idx) => {
    ctx.fillStyle = c
    ctx.fillRect(cardX + 20 + idx * 16, cardY + 17, 8, 8)
  })

  ctx.fillStyle = 'rgba(255, 255, 255, 0.58)'
  ctx.font = '600 13px system-ui, sans-serif'
  ctx.textAlign = 'right'
  ctx.fillText('DEXS DIGITAL', cardX + cardW - 22, cardY + 25)

  // Thin dark inner bezel wrapper around screen matching sharp studio-glass frame
  const bx = cardX + glassPad
  const by = cardY + headerH
  const bw = cardW - glassPad * 2
  const bh = screenH + bezelPad * 2
  ctx.fillStyle = '#070d1d'
  ctx.fillRect(bx, by, bw, bh)

  const sx = bx + bezelPad
  const sy = by + bezelPad
  ctx.save()
  ctx.beginPath()
  ctx.rect(sx, sy, screenW, screenH)
  ctx.clip()
  ctx.fillStyle = '#070d1d'
  ctx.fillRect(sx, sy, screenW, screenH)
  drawContainedScreenshot(ctx, shotCanvas, shotCanvas.width, shotCanvas.height, sx, sy, screenW, screenH)
  ctx.restore()
}

/**
 * Renders the uploaded screenshot inside the chosen mockup frame on a 1600x900 canvas
 * and encodes it to an optimized WebP/JPEG File for standalone upload slots.
 */
export async function bakeMockupToFile(
  rawFile: File,
  rotationDeg: number,
  mockupStyle: Exclude<ProjectMockupStyle, 'none'>,
): Promise<{ file: File; stats: ProcessedImageStats }> {
  const validationError = validateRawImageFile(rawFile)
  if (validationError) throw new Error(validationError)

  const loaded = await loadImageElement(rawFile)
  try {
    const shotCanvas = renderTransformedCanvas(
      loaded.img,
      loaded.width,
      loaded.height,
      { aspectRatio: null, zoom: 1, panX: 0, panY: 0, rotationDeg },
      1920,
    )

    const outCanvas = document.createElement('canvas')
    outCanvas.width = OUT_WIDTH
    outCanvas.height = OUT_HEIGHT
    const outCtx = outCanvas.getContext('2d')
    if (!outCtx) throw new Error('Canvas 2D context is not available.')

    if (mockupStyle === 'studio-glass') {
      drawStudioGlassToCanvas(outCtx, shotCanvas)
    } else if (mockupStyle === 'slate-macbook') {
      const bgImg = await loadStaticImage(slateMacbookBg)
      const bgW = bgImg.naturalWidth || SLATE_MACBOOK_SCREEN_RECT.width
      const bgH = bgImg.naturalHeight || SLATE_MACBOOK_SCREEN_RECT.height
      const { drawW, drawH, offsetX, offsetY } = computeCoverPlacement(bgW, bgH, OUT_WIDTH, OUT_HEIGHT)
      outCtx.fillStyle = SLATE_MACBOOK_SCREEN_RECT.screenBgColor
      outCtx.fillRect(0, 0, OUT_WIDTH, OUT_HEIGHT)
      outCtx.drawImage(bgImg, offsetX, offsetY, drawW, drawH)

      const bx = offsetX + drawW * (SLATE_MACBOOK_SCREEN_RECT.outerBezelRect.leftPct / 100)
      const by = offsetY + drawH * (SLATE_MACBOOK_SCREEN_RECT.outerBezelRect.topPct / 100)
      const bw = drawW * (SLATE_MACBOOK_SCREEN_RECT.outerBezelRect.widthPct / 100)
      const bh = drawH * (SLATE_MACBOOK_SCREEN_RECT.outerBezelRect.heightPct / 100)
      outCtx.fillStyle = SLATE_MACBOOK_SCREEN_RECT.screenBgColor
      drawRoundedRectPath(outCtx, bx, by, bw, bh, 8, 3)
      outCtx.fill()

      const sx = offsetX + drawW * (SLATE_MACBOOK_SCREEN_RECT.leftPct / 100)
      const sy = offsetY + drawH * (SLATE_MACBOOK_SCREEN_RECT.topPct / 100)
      const sw = drawW * (SLATE_MACBOOK_SCREEN_RECT.widthPct / 100)
      const sh = drawH * (SLATE_MACBOOK_SCREEN_RECT.heightPct / 100)
      outCtx.save()
      drawRoundedRectPath(outCtx, sx, sy, sw, sh, 5, 2)
      outCtx.clip()
      outCtx.fillStyle = SLATE_MACBOOK_SCREEN_RECT.screenBgColor
      outCtx.fillRect(sx, sy, sw, sh)
      drawContainedScreenshot(outCtx, shotCanvas, shotCanvas.width, shotCanvas.height, sx, sy, sw, sh)
      outCtx.fillStyle = SLATE_MACBOOK_SCREEN_RECT.screenBgColor
      const nw = sw * 0.12
      const nh = sh * 0.042
      drawRoundedRectPath(outCtx, sx + (sw - nw) / 2, sy - 1, nw, nh + 1, 0, 5)
      outCtx.fill()
      outCtx.restore()
    } else {
      const spec = PERSPECTIVE_MOCKUP_SPECS[mockupStyle]
      const assets = PERSPECTIVE_BG_ASSETS[mockupStyle]
      const bgImg = await loadStaticImage(assets.bg)
      const { scale, drawW, drawH, offsetX, offsetY } = computeCoverPlacement(
        spec.width,
        spec.height,
        OUT_WIDTH,
        OUT_HEIGHT,
      )
      outCtx.fillStyle = spec.screenBgColor
      outCtx.fillRect(0, 0, OUT_WIDTH, OUT_HEIGHT)
      outCtx.drawImage(bgImg, offsetX, offsetY, drawW, drawH)

      const scaledQuad = spec.quad.map(([x, y]) => [x * scale + offsetX, y * scale + offsetY]) as Quad2D
      const srcCanvas = buildSourceScreenCanvas(
        shotCanvas,
        spec.screenBgColor,
        spec.cornerRadiusPx,
        spec.bottomCornerRadiusPx,
        spec.hasNotch,
        spec.notchLeftRatio,
        spec.notchWidthRatio,
        spec.notchHeightRatio,
      )
      warpSourceOntoCanvas(outCtx, srcCanvas, scaledQuad)

      if (assets.mask) {
        const maskImg = await loadStaticImage(assets.mask)
        outCtx.drawImage(maskImg, offsetX, offsetY, drawW, drawH)
      }
    }

    return await encodeCanvasForUpload(outCanvas, rawFile.name, rawFile.size)
  } finally {
    loaded.revoke()
  }
}
