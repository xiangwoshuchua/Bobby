import { photoCandidates } from './config'

async function tryLoad(urls: readonly string[]): Promise<HTMLImageElement | null> {
  for (const url of urls) {
    try {
      return await loadImage(url)
    } catch {
      // try next
    }
  }
  return null
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`missing ${src}`))
    img.src = src
  })
}

export type PhotoPack = {
  person: HTMLImageElement | null
  cat: HTMLImageElement | null
}

export async function loadPhotos(): Promise<PhotoPack> {
  const [person, cat] = await Promise.all([
    tryLoad(photoCandidates.person),
    tryLoad(photoCandidates.cat),
  ])
  return { person, cat }
}

type FaceOpts = {
  zoom?: number
  offsetY?: number
  /** Normalized crop center in source image (0–1). */
  focusX?: number
  focusY?: number
}

/** Draw a circular / oval photo clip centered at (cx, cy). */
export function drawPhotoFace(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number,
  options: FaceOpts = {},
) {
  const zoom = options.zoom ?? 1.2
  const offsetY = options.offsetY ?? 0
  const focusX = options.focusX ?? 0.5
  const focusY = options.focusY ?? 0.38
  const size = radius * 2 * zoom
  const sSize = Math.min(img.width, img.height) / zoom
  const sx = Math.max(0, Math.min(img.width - sSize, img.width * focusX - sSize / 2))
  const sy = Math.max(0, Math.min(img.height - sSize, img.height * focusY - sSize / 2))

  ctx.save()
  ctx.beginPath()
  ctx.ellipse(cx, cy + offsetY, radius * 0.92, radius, 0, 0, Math.PI * 2)
  ctx.closePath()
  ctx.clip()
  ctx.drawImage(img, sx, sy, sSize, sSize, cx - size / 2, cy + offsetY - size / 2, size, size)
  ctx.restore()
}
