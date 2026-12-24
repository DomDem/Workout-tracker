import type { Improvement, NewRecord } from '../db/achievements'
import type { WorkoutEntry } from '../db/types'
import { formatDayLabel, formatTimeRange } from './dates'
import { formatImprovement, formatSets } from './format'
import { plural } from './plural'
import { fileDate } from './share'

export interface ShareCardData {
  title: string
  date: string
  finishedAt: string | null
  durationMin: number
  sets: number
  entries: WorkoutEntry[]
  exercises: Map<string, { name: string; unilateral?: boolean }>
  records: NewRecord[]
  improvements: Map<string, Improvement>
  /** Photo as a data URL / object URL. */
  photo: string | null
}

const W = 1080
const H = 1920
const PAD = 84
const PHOTO_H = 1180

const WHITE = '#f5f5f5'
const MUTED = '#8c8c8c'
const ACCENT = '#8fa6bf'
const RULE = '#262626'

const DISPLAY = '"Barlow Condensed", "Barlow", sans-serif'
const TEXT = '"Barlow", -apple-system, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'

/**
 * Renders the workout as a 1080×1920 story image (black, photo fading in at the top)
 * and returns it as a JPEG file ready for the share sheet.
 */
export async function renderShareCard(data: ShareCardData): Promise<File> {
  const title = data.title.toLocaleUpperCase('sk')
  await Promise.all(
    [`800 120px ${DISPLAY}`, `600 40px ${TEXT}`, `500 40px ${TEXT}`, `500 40px ${MONO}`].map((f) =>
      document.fonts.load(f).catch(() => undefined),
    ),
  )

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, W, H)
  ctx.textBaseline = 'alphabetic'

  let y = 300
  if (data.photo) {
    await drawPhoto(ctx, data.photo)
    y = 1000
  }

  // Title, shrunk to fit one line.
  let size = 136
  ctx.font = `800 ${size}px ${DISPLAY}`
  while (size > 88 && ctx.measureText(title).width > W - 2 * PAD) {
    size -= 4
    ctx.font = `800 ${size}px ${DISPLAY}`
  }
  ctx.fillStyle = WHITE
  ctx.fillText(fit(ctx, title, W - 2 * PAD), PAD, y)

  y += 64
  ctx.font = `500 38px ${TEXT}`
  ctx.fillStyle = MUTED
  ctx.fillText(
    `${formatDayLabel(data.date)} · ${formatTimeRange(data.date, data.finishedAt)}`,
    PAD,
    y,
  )

  // Stats
  y += 140
  const stats: [number, string][] = [
    [data.durationMin, 'min'],
    [
      data.entries.length,
      plural(data.entries.length, 'cvik', 'cviky', 'cvikov').replace(/^\d+ /, ''),
    ],
    [data.sets, plural(data.sets, 'séria', 'série', 'sérií').replace(/^\d+ /, '')],
  ]
  stats.forEach(([n, label], i) => {
    const x = PAD + i * 300
    ctx.font = `500 96px ${MONO}`
    ctx.fillStyle = WHITE
    ctx.fillText(String(n), x, y)
    ctx.font = `600 30px ${TEXT}`
    ctx.fillStyle = MUTED
    ctx.fillText(label, x, y + 46)
  })

  y += 100
  ctx.fillStyle = RULE
  ctx.fillRect(PAD, y, W - 2 * PAD, 2)

  // Exercises: name (+ one-arm tag, improvement) and sets under it.
  const ROW = 112
  const bottom = H - 110
  const recordIds = new Set(data.records.map((r) => r.exerciseId))
  y += 82
  let shown = 0
  for (const entry of data.entries) {
    const left = data.entries.length - shown
    if (y + ROW > bottom && left > 1) {
      ctx.font = `600 32px ${TEXT}`
      ctx.fillStyle = MUTED
      ctx.fillText(`+ ${plural(left, 'ďalší cvik', 'ďalšie cviky', 'ďalších cvikov')}`, PAD, y)
      break
    }
    const exercise = data.exercises.get(entry.exerciseId)
    const gain = data.improvements.get(entry.exerciseId)
    const badge = recordIds.has(entry.exerciseId)
      ? 'rekord'
      : gain
        ? `▲ ${formatImprovement(gain)}`
        : ''

    let right = W - PAD
    if (badge) {
      ctx.font = `500 30px ${MONO}`
      ctx.fillStyle = ACCENT
      ctx.textAlign = 'right'
      ctx.fillText(badge.toUpperCase(), right, y)
      ctx.textAlign = 'left'
      right -= ctx.measureText(badge.toUpperCase()).width + 28
    }

    let tagW = 0
    if (exercise?.unilateral) {
      ctx.font = `600 22px ${TEXT}`
      tagW = ctx.measureText('1 RUKA').width + 24 + 16
    }
    ctx.font = `600 42px ${TEXT}`
    ctx.fillStyle = WHITE
    const name = fit(ctx, exercise?.name ?? 'Neznámy cvik', right - PAD - tagW)
    ctx.fillText(name, PAD, y)
    if (tagW) {
      const x = PAD + ctx.measureText(name).width + 16
      drawTag(ctx, x, y)
    }

    ctx.font = `500 30px ${MONO}`
    ctx.fillStyle = MUTED
    ctx.fillText(fit(ctx, formatSets(entry.sets), W - 2 * PAD), PAD, y + 46)

    y += ROW
    shown++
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

/** Photo covering the top, fading into black where the text starts. */
async function drawPhoto(ctx: CanvasRenderingContext2D, src: string) {
  const img = new Image()
  img.src = src
  try {
    await img.decode()
  } catch {
    return
  }
  const scale = Math.max(W / img.naturalWidth, PHOTO_H / img.naturalHeight)
  const w = img.naturalWidth * scale
  const h = img.naturalHeight * scale
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, W, PHOTO_H)
  ctx.clip()
  ctx.drawImage(img, (W - w) / 2, (PHOTO_H - h) / 2, w, h)
  ctx.restore()

  const fade = ctx.createLinearGradient(0, PHOTO_H * 0.42, 0, PHOTO_H)
  fade.addColorStop(0, 'rgba(0,0,0,0)')
  fade.addColorStop(0.55, 'rgba(0,0,0,0.72)')
  fade.addColorStop(1, '#000')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, W, PHOTO_H)
}

/** The "1 RUKA" tag, like in the app: accent outline, small caps. */
function drawTag(ctx: CanvasRenderingContext2D, x: number, baseline: number) {
  ctx.font = `600 22px ${TEXT}`
  const w = ctx.measureText('1 RUKA').width + 24
  const h = 36
  const top = baseline - 30
  ctx.strokeStyle = ACCENT
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.roundRect(x, top, w, h, 8)
  ctx.stroke()
  ctx.fillStyle = ACCENT
  ctx.fillText('1 RUKA', x + 12, top + 26)
}

/** Cuts text with "…" to fit the width in the current font. */
function fit(ctx: CanvasRenderingContext2D, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text
  let t = text
  while (t.length > 1 && ctx.measureText(`${t}…`).width > width) t = t.slice(0, -1)
  return `${t.trimEnd()}…`
}
