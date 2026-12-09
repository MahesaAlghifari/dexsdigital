export type ImageAspectPreset = 'free' | '16:10' | '16:9' | '4:3' | '1:1'

export interface ImageTransformOptions {
  aspectRatio: number | null
  zoom: number
  panX: number
  panY: number
  rotationDeg: number
}

export interface ProcessedImageStats {
  originalBytes: number
  compressedBytes: number
  width: number
  height: number
  mimeType: string
}

const RAW_ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
export const MAX_RAW_FILE_BYTES = 15 * 1024 * 1024
const TARGET_MAX_BYTES = 600 * 1024
const HARD_MAX_UPLOAD_BYTES = 5 * 1024 * 1024
const MAX_LONGEST_EDGE_PX = 1920

export function validateRawImageFile(file: File): string | null {
  if (!RAW_ALLOWED_MIME_TYPES.has(file.type)) {
    return 'Only JPEG, PNG, WebP, or AVIF images are allowed.'
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    return 'Raw image size must not exceed 15 MB before compression.'
  }
  return null
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB'
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function getPresetAspectNumber(preset: ImageAspectPreset): number | null {
  switch (preset) {
    case '16:10':
      return 16 / 10
    case '16:9':
      return 16 / 9
    case '4:3':
      return 4 / 3
    case '1:1':
      return 1
    case 'free':
    default:
      return null
  }
}

export function loadImageElement(
  file: File,
): Promise<{ img: HTMLImageElement; width: number; height: number; revoke: () => void }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({
        img,
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        revoke: () => URL.revokeObjectURL(objectUrl),
      })
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Could not decode selected image file.'))
    }
    img.src = objectUrl
  })
}

export function computeCropGeometry(
  sourceWidth: number,
  sourceHeight: number,
  transform: ImageTransformOptions,
) {
  const rad = (transform.rotationDeg * Math.PI) / 180
  const absCos = Math.abs(Math.cos(rad))
  const absSin = Math.abs(Math.sin(rad))
  const rotW = Math.max(1, sourceWidth * absCos + sourceHeight * absSin)
  const rotH = Math.max(1, sourceWidth * absSin + sourceHeight * absCos)

  const targetAspect = transform.aspectRatio ?? rotW / rotH
  const isRightAngle = absSin < 1e-4 || absCos < 1e-4

  let baseCropW: number
  let baseCropH: number
  if (isRightAngle) {
    const rotAspect = rotW / rotH
    if (targetAspect > rotAspect) {
      baseCropW = rotW
      baseCropH = rotW / targetAspect
    } else {
      baseCropH = rotH
      baseCropW = rotH * targetAspect
    }
  } else {
    // Inscribe crop rectangle strictly inside the rotated source so fine tilt never exposes black corner triangles
    const maxHByWidth = sourceWidth / (targetAspect * absCos + absSin)
    const maxHByHeight = sourceHeight / (targetAspect * absSin + absCos)
    baseCropH = Math.max(1, Math.min(maxHByWidth, maxHByHeight))
    baseCropW = baseCropH * targetAspect
  }

  const safeZoom = Math.max(1, Math.min(3, transform.zoom))
  const cropW = baseCropW / safeZoom
  const cropH = baseCropH / safeZoom

  const maxOffsetX = isRightAngle ? Math.max(0, (rotW - cropW) / 2) : Math.max(0, (baseCropW - cropW) / 2)
  const maxOffsetY = isRightAngle ? Math.max(0, (rotH - cropH) / 2) : Math.max(0, (baseCropH - cropH) / 2)
  const clampPanX = Math.max(-1, Math.min(1, transform.panX))
  const clampPanY = Math.max(-1, Math.min(1, transform.panY))

  const centerX = rotW / 2 + clampPanX * maxOffsetX
  const centerY = rotH / 2 + clampPanY * maxOffsetY

  return {
    rad,
    rotW,
    rotH,
    cropW,
    cropH,
    cropX: centerX - cropW / 2,
    cropY: centerY - cropH / 2,
  }
}

export function renderTransformedCanvas(
  img: HTMLImageElement,
  sourceWidth: number,
  sourceHeight: number,
  transform: ImageTransformOptions,
  maxEdgePx: number = MAX_LONGEST_EDGE_PX,
): HTMLCanvasElement {
  const geom = computeCropGeometry(sourceWidth, sourceHeight, transform)

  const scale = Math.min(1, maxEdgePx / Math.max(geom.cropW, geom.cropH))
  const outW = Math.max(1, Math.round(geom.cropW * scale))
  const outH = Math.max(1, Math.round(geom.cropH * scale))

  // Render rotated source first onto an offscreen canvas, then draw exact cropped window
  const rotCanvas = document.createElement('canvas')
  rotCanvas.width = Math.max(1, Math.round(geom.rotW))
  rotCanvas.height = Math.max(1, Math.round(geom.rotH))
  const rotCtx = rotCanvas.getContext('2d')
  if (!rotCtx) {
    throw new Error('Canvas 2D context is not available.')
  }
  rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2)
  rotCtx.rotate(geom.rad)
  rotCtx.drawImage(img, -sourceWidth / 2, -sourceHeight / 2, sourceWidth, sourceHeight)

  const outCanvas = document.createElement('canvas')
  outCanvas.width = outW
  outCanvas.height = outH
  const outCtx = outCanvas.getContext('2d')
  if (!outCtx) {
    throw new Error('Canvas 2D context is not available.')
  }
  outCtx.imageSmoothingEnabled = true
  outCtx.imageSmoothingQuality = 'high'
  outCtx.drawImage(
    rotCanvas,
    geom.cropX,
    geom.cropY,
    geom.cropW,
    geom.cropH,
    0,
    0,
    outW,
    outH,
  )

  return outCanvas
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality)
  })
}

async function encodeAdaptive(
  canvas: HTMLCanvasElement,
): Promise<{ blob: Blob; mimeType: string }> {
  const qualities = [0.84, 0.74, 0.64]
  let bestBlob: Blob | null = null
  let bestMime = 'image/webp'

  for (const q of qualities) {
    const candidate = await canvasToBlob(canvas, 'image/webp', q)
    if (!candidate || candidate.type !== 'image/webp') {
      bestBlob = null
      break
    }
    bestBlob = candidate
    if (candidate.size <= TARGET_MAX_BYTES) {
      return { blob: candidate, mimeType: 'image/webp' }
    }
  }

  if (bestBlob && bestBlob.size <= HARD_MAX_UPLOAD_BYTES) {
    return { blob: bestBlob, mimeType: bestMime }
  }

  // Fallback to JPEG if WebP is unsupported or oversized
  bestMime = 'image/jpeg'
  for (const q of qualities) {
    const candidate = await canvasToBlob(canvas, 'image/jpeg', q)
    if (candidate) {
      bestBlob = candidate
      if (candidate.size <= TARGET_MAX_BYTES) {
        return { blob: candidate, mimeType: 'image/jpeg' }
      }
    }
  }

  if (!bestBlob) {
    throw new Error('Could not encode processed image.')
  }
  return { blob: bestBlob, mimeType: bestBlob.type || bestMime }
}

export async function encodeCanvasForUpload(
  canvas: HTMLCanvasElement,
  originalName: string,
  originalBytes: number,
): Promise<{ file: File; stats: ProcessedImageStats }> {
  const { blob, mimeType } = await encodeAdaptive(canvas)
  const dotIndex = originalName.lastIndexOf('.')
  const baseName = dotIndex > 0 ? originalName.slice(0, dotIndex) : originalName
  const ext = mimeType === 'image/webp' ? 'webp' : 'jpg'
  const processedFile = new File([blob], `${baseName}.${ext}`, { type: mimeType })

  return {
    file: processedFile,
    stats: {
      originalBytes,
      compressedBytes: processedFile.size,
      width: canvas.width,
      height: canvas.height,
      mimeType,
    },
  }
}

export async function processImageForUpload(
  file: File,
  transform: ImageTransformOptions,
): Promise<{ file: File; stats: ProcessedImageStats }> {
  const validationError = validateRawImageFile(file)
  if (validationError) {
    throw new Error(validationError)
  }

  const loaded = await loadImageElement(file)
  try {
    const canvas = renderTransformedCanvas(loaded.img, loaded.width, loaded.height, transform, MAX_LONGEST_EDGE_PX)
    return await encodeCanvasForUpload(canvas, file.name, file.size)
  } finally {
    loaded.revoke()
  }
}
