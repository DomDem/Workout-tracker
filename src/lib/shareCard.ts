import { formatDuration, formatTimeRange } from './dates'
import { fileDate } from './share'

export interface ShareCardData {
  title: string
  date: string
  finishedAt: string | null
  /** Photo as a data URL / object URL. */
  photo: string | null
}

const W = 1080
const H = 1920
const PAD = 88

const WHITE = '#f5f5f5'
const MUTED = 'rgba(245, 245, 245, 0.72)'
const ACCENT_RGB = '143, 166, 191'

const DISPLAY = '"Barlow Condensed", "Barlow", sans-serif'
const TEXT = '"Barlow", -apple-system, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'

/**
 * The workout as a 1080×1920 story image: the photo over the whole picture, darkening
 * towards the bottom, and only the workout's name, the day and the time. Returns a JPEG file
 * ready for the share sheet.
 */
export async function renderShareCard(data: ShareCardData): Promise<File> {
  await Promise.all(
    [`800 120px ${DISPLAY}`, `500 40px ${TEXT}`, `500 40px ${MONO}`].map((f) =>
      document.fonts.load(f).catch(() => undefined),
    ),
  )

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, W, H)

  if (data.photo) await drawPhoto(ctx, data.photo)
  else {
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

/** Photo covering the whole image, with a long eased darkening towards the text. */
async function drawPhoto(ctx: CanvasRenderingContext2D, src: string) {
  const img = new Image()
  img.src = src
  try {
    await img.decode()
  } catch {
    return
  }
  const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight)
  const w = img.naturalWidth * scale
  const h = img.naturalHeight * scale
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)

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
}

/** Cuts text with "…" to fit the width in the current font. */
function fit(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text
  let t = text
  while (t.length > 1 && ctx.measureText(`${t}…`).width > width) t = t.slice(0, -1)
  return `${t.trimEnd()}…`
}
