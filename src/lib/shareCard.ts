import { formatDuration, formatTimeRange } from './dates'
import { fileDate } from './share'

export interface ShareCardData {
  title: string
  date: string
  finishedAt: string | null
  /** Photo as a data URL / object URL. */
  photo: string | null
}

/** How the photo sits in the 9:16 picture: zoom ≥ 1 over "cover", x/y 0…1 across the overflow. */
export interface ShareView {
  zoom: number
  x: number
  y: number
}

export const DEFAULT_VIEW: ShareView = { zoom: 1, x: 0.5, y: 0.5 }
export const MAX_ZOOM = 4

export const W = 1080
export const H = 1920
const PAD = 88

const WHITE = '#f5f5f5'
const MUTED = 'rgba(245, 245, 245, 0.72)'
const ACCENT_RGB = '143, 166, 191'

const DISPLAY = '"Barlow Condensed", "Barlow", sans-serif'
const TEXT = '"Barlow", -apple-system, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'

/** The card's fonts, so canvas text never falls back to a system font. */
export function loadShareFonts(): Promise<unknown> {
  return Promise.all(
    [`800 120px ${DISPLAY}`, `500 40px ${TEXT}`, `500 40px ${MONO}`].map((f) =>
      document.fonts.load(f).catch(() => undefined),
    ),
  )
}

export async function loadPhoto(src: string): Promise<HTMLImageElement | null> {
  const img = new Image()
  img.src = src
  try {
    await img.decode()
    return img
  } catch {
    return null
  }
}

/** A photo layer: the photo itself, or its filtered copy. */
export type Layer = HTMLImageElement | HTMLCanvasElement
const sizeOf = (l: Layer) =>
  l instanceof HTMLImageElement ? [l.naturalWidth, l.naturalHeight] : [l.width, l.height]

/** Where the photo lands in the 1080×1920 picture for a view. */
export function photoRect(layer: Layer, view: ShareView) {
  const [nw, nh] = sizeOf(layer)
  const scale = Math.max(W / nw, H / nh) * view.zoom
  const w = nw * scale
  const h = nh * scale
  return { left: (W - w) * view.x, top: (H - h) * view.y, w, h }
}

export function clampView(v: ShareView): ShareView {
  const c = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
  return { zoom: c(v.zoom, 1, MAX_ZOOM), x: c(v.x, 0, 1), y: c(v.y, 0, 1) }
}

/**
 * Gritty black & white: luminance, a hard S-curve with crushed blacks, coarse film grain and
 * a dark vignette. Done on the pixels (Safari has no canvas filter), once per photo – the
 * result is the layer that gets panned around. The grain is seeded, so it never flickers.
 */
export function grittyLayer(img: HTMLImageElement): HTMLCanvasElement {
  const long = Math.max(img.naturalWidth, img.naturalHeight)
  const k = Math.min(1, 2048 / long)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(img.naturalWidth * k)
  canvas.height = Math.round(img.naturalHeight * k)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

  const { width: cw, height: ch } = canvas
  const image = ctx.getImageData(0, 0, cw, ch)
  const px = image.data
  const curve = new Float32Array(256)
  for (let i = 0; i < 256; i++) {
    const t = Math.max(0, i / 255 - 0.06) / 0.94 // crush the blacks a little
    const s = t * t * (3 - 2 * t) // smoothstep S-curve
    curve[i] = 255 * (0.35 * t + 0.65 * s) ** 1.12
  }
  let seed = 0x2f6e2b1
  const rand = () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
  const grain = 34
  const cx = cw / 2
  const cy = ch / 2
  const maxD = Math.hypot(cx, cy)
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const i = (y * cw + x) * 4
      const lum = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]
      const d = Math.hypot(x - cx, y - cy) / maxD
      const vignette = 1 - 0.45 * Math.max(0, d - 0.45) ** 1.4
      const v = curve[lum | 0] * vignette + (rand() + rand() - 1) * grain
      px[i] = px[i + 1] = px[i + 2] = v
    }
  }
  ctx.putImageData(image, 0, 0)
  return canvas
}

/**
 * The workout as a story picture, drawn in 1080×1920 units (scale ctx for smaller canvases):
 * the photo over the whole picture, darkening towards the bottom, and only the workout's
 * name, the day and the time. Fonts must be loaded first (loadShareFonts).
 */
export function drawShareCard(
  ctx: CanvasRenderingContext2D,
  data: ShareCardData,
  layer: Layer | null,
  view: ShareView,
) {
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, W, H)

  if (layer) {
    const r = photoRect(layer, view)
    ctx.drawImage(layer, r.left, r.top, r.w, r.h)
    const shade = ctx.createLinearGradient(0, H * 0.38, 0, H)
    const stops: [number, number][] = [
      [0, 0],
      [0.2, 0.08],
      [0.4, 0.26],
      [0.6, 0.52],
      [0.8, 0.76],
      [1, 0.88],
    ]
    for (const [at, a] of stops) shade.addColorStop(at, `rgba(0,0,0,${a})`)
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, W, H)
  } else {
    // No photo: black with a faint steel glow from below.
    const glow = ctx.createRadialGradient(W * 0.3, H, 0, W * 0.3, H, H * 0.75)
    glow.addColorStop(0, `rgba(${ACCENT_RGB}, 0.22)`)
    glow.addColorStop(1, `rgba(${ACCENT_RGB}, 0)`)
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, W, H)
  }

  // Bottom up: time line, day line, then the name (up to two lines).
  let y = H - 150
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = MUTED
  ctx.font = `500 40px ${MONO}`
  const end = data.finishedAt ?? data.date
  ctx.fillText(
    `${formatTimeRange(data.date, data.finishedAt)} · ${formatDuration(data.date, end)}`,
    PAD,
    y,
  )
  y -= 62
  ctx.fillStyle = WHITE
  ctx.font = `500 46px ${TEXT}`
  ctx.fillText(longDay(data.date), PAD, y)

  y -= 84
  const lines = fitTitle(ctx, data.title.toLocaleUpperCase('sk'), W - 2 * PAD)
  for (const line of [...lines.text].reverse()) {
    ctx.fillText(line, PAD, y)
    y -= lines.size * 0.92
  }
}

/** The full-size story picture as a JPEG file for the share sheet. */
export async function renderShareCard(
  data: ShareCardData,
  layer: Layer | null,
  view: ShareView,
): Promise<File> {
  await loadShareFonts()
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  drawShareCard(canvas.getContext('2d')!, data, layer, view)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Card could not be encoded'))),
      'image/jpeg',
      0.92,
    ),
  )
  return new File([blob], `trening-${fileDate(data.date)}.jpg`, { type: 'image/jpeg' })
}

const DAY_NAMES = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota']

/** "Štvrtok 24. 12. 2026" */
function longDay(iso: string): string {
  const d = new Date(iso)
  return `${DAY_NAMES[d.getDay()]} ${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`
}

/** The name in at most two lines, as big as fits; leaves that font on ctx. */
function fitTitle(ctx: CanvasRenderingContext2D, title: string, width: number) {
  const words = title.split(/\s+/)
  for (let size = 168; size >= 84; size -= 6) {
    ctx.font = `800 ${size}px ${DISPLAY}`
    const text: string[] = []
    let line = ''
    for (const w of words) {
      const next = line ? `${line} ${w}` : w
      if (ctx.measureText(next).width <= width) line = next
      else {
        if (line) text.push(line)
        line = w
      }
    }
    if (line) text.push(line)
    if (text.length <= 2 && text.every((t) => ctx.measureText(t).width <= width))
      return { size, text }
  }
  ctx.font = `800 84px ${DISPLAY}`
  return { size: 84, text: [fit(ctx, title, width)] }
}

/** Cuts text with "…" to fit the width in the current font. */
function fit(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text
  let t = text
  while (t.length > 1 && ctx.measureText(`${t}…`).width > width) t = t.slice(0, -1)
  return `${t.trimEnd()}…`
}
