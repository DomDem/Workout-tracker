import { Button } from 'framework7-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import { useShareData } from '../hooks/useShareData'
import { shareCard } from '../lib/photoActions'
import {
  clampView,
  DEFAULT_VIEW,
  drawShareCard,
  grittyLayer,
  H,
  loadPhoto,
  loadShareFonts,
  photoRect,
  renderShareCard,
  W,
  type ShareView,
} from '../lib/shareCard'
import Glyph from './Glyph'
import Haptic from './Haptic'

/**
 * What will be shared, before it is: the story picture, where the photo can be moved and
 * pinched into the 9:16 crop and switched to gritty black & white. The full-size file is
 * rendered right after each change, so Zdieľať opens the share sheet straight from the tap
 * (iOS refuses it after a slow await).
 */
export default function SharePreview({
  open,
  workoutId,
  onClose,
}: {
  open: boolean
  workoutId: string | null | undefined
  onClose: () => void
}) {
  const data = useShareData(workoutId)

  const [fontsReady, setFontsReady] = useState(false)
  useEffect(() => {
    void loadShareFonts().then(() => setFontsReady(true))
  }, [])

  // The decoded photo, remembering which data URL it is.
  const [loaded, setLoaded] = useState<{ src: string; img: HTMLImageElement | null } | null>(null)
  useEffect(() => {
    const src = data?.photo
    if (!src) return
    let live = true
    void loadPhoto(src).then((img) => live && setLoaded({ src, img }))
    return () => {
      live = false
    }
  }, [data?.photo])
  const img = data?.photo && loaded?.src === data.photo ? loaded.img : null
  const photoPending = !!data?.photo && loaded?.src !== data.photo

  const [gritty, setGritty] = useState(false)
  const grit = useMemo(() => (gritty && img ? grittyLayer(img) : null), [gritty, img])
  const layer = grit ?? img

  const [view, setView] = useState<ShareView>(DEFAULT_VIEW)

  // Live preview, redrawn on every move.
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!open || !canvas || !data || !fontsReady || photoPending) return
    const frame = requestAnimationFrame(() => {
      const width = Math.min(W, Math.round(canvas.clientWidth * devicePixelRatio))
      if (canvas.width !== width) {
        canvas.width = width
        canvas.height = Math.round((width * H) / W)
      }
      const ctx = canvas.getContext('2d')!
      ctx.setTransform(width / W, 0, 0, width / W, 0, 0)
      drawShareCard(ctx, data, layer, view)
    })
    return () => cancelAnimationFrame(frame)
  }, [open, data, fontsReady, photoPending, layer, view])

  // The file to share, rendered once the picture stops changing.
  const source = useMemo(
    () => (data && !photoPending ? { data, layer, view } : null),
    [data, photoPending, layer, view],
  )
  const [card, setCard] = useState<{ from: typeof source; file: File } | null>(null)
  useEffect(() => {
    if (!source) return
    let live = true
    const timer = setTimeout(() => {
      renderShareCard(source.data, source.layer, source.view)
        .then((file) => live && setCard({ from: source, file }))
        .catch((err) => console.error(err))
    }, 250)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [source])
  const file = card && card.from === source ? card.file : null

  // One finger moves the photo, two pinch it.
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!layer) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const map = pointers.current
    const last = map.get(e.pointerId)
    if (!last || !layer) return
    const unit = W / e.currentTarget.clientWidth
    if (map.size === 1) {
      const dx = (e.clientX - last.x) * unit
      const dy = (e.clientY - last.y) * unit
      setView((v) => {
        const r = photoRect(layer, v)
        return clampView({
          ...v,
          x: r.w - W > 0.5 ? v.x - dx / (r.w - W) : v.x,
          y: r.h - H > 0.5 ? v.y - dy / (r.h - H) : v.y,
        })
      })
    } else if (map.size === 2) {
      const other = [...map.entries()].find(([id]) => id !== e.pointerId)![1]
      const before = Math.hypot(last.x - other.x, last.y - other.y)
      const after = Math.hypot(e.clientX - other.x, e.clientY - other.y)
      if (before > 0) setView((v) => clampView({ ...v, zoom: (v.zoom * after) / before }))
    }
    map.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  function onPointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    pointers.current.delete(e.pointerId)
  }

  if (!open) return null
  const ready = !!data && fontsReady && !photoPending
  return createPortal(
    <div className="share-preview" role="dialog" aria-label="Náhľad zdieľania" onClick={onClose}>
      <div className="share-preview-image" onClick={(e) => e.stopPropagation()}>
        <canvas
          ref={canvasRef}
          className={layer ? 'is-movable' : undefined}
          aria-label="Obrázok tréningu na zdieľanie"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={() => setView(DEFAULT_VIEW)}
        />
        {!ready && <span>…</span>}
      </div>
      {img && (
        <div className="share-preview-tools" onClick={(e) => e.stopPropagation()}>
          <div className="share-filter" role="radiogroup" aria-label="Filter">
            <button
              type="button"
              role="radio"
              aria-checked={!gritty}
              className={gritty ? undefined : 'is-active'}
              onClick={() => setGritty(false)}
            >
              Farebne
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={gritty}
              className={gritty ? 'is-active' : undefined}
              onClick={() => setGritty(true)}
            >
              Gritty Č/B
            </button>
          </div>
          <span className="share-hint">Posuň · priblíž dvoma prstami</span>
        </div>
      )}
      <div className="share-preview-actions" onClick={(e) => e.stopPropagation()}>
        <Button large tonal onClick={onClose}>
          Zavrieť
        </Button>
        <Button large fill disabled={!file} onClick={() => file && void shareCard(file)}>
          <Glyph name="share" size={20} />
          Zdieľať
          <Haptic />
        </Button>
      </div>
    </div>,
    document.body,
  )
}
