import { useEffect, useRef, useState } from 'react'

import { reorderTemplates } from '../db/templates'
import type { Template } from '../db/types'
import { vibrate } from '../lib/haptics'
import TemplateCard from './TemplateCard'

/** How long to hold a card before it lifts, ms. */
const HOLD = 400
/** Moving the finger more than this before the card lifts means scrolling. */
const SLOP = 8
const GAP = 8

interface Drag {
  from: number
  pointerId: number
  startY: number
  dy: number
  tops: number[]
  heights: number[]
}

/**
 * Saved workouts on the Tréning screen. Hold a card, then drag it to change the order;
 * a tap still opens it, ▶ still starts it.
 */
export default function TemplateList({
  templates,
  lastUsed,
}: {
  templates: Template[]
  lastUsed: Map<string, string> | undefined
}) {
  const [drag, setDragState] = useState<Drag | null>(null)
  const dragRef = useRef<Drag | null>(null)
  const setDrag = (d: Drag | null) => {
    dragRef.current = d
    setDragState(d)
  }
  const press = useRef<{ timer: number; pointerId: number; x: number; y: number } | null>(null)
  // The click that ends a drag must not open the card.
  const swallowClick = useRef(false)
  const slots = useRef<(HTMLDivElement | null)[]>([])
  const list = useRef<HTMLDivElement>(null)
  const [pending, setPending] = useState<string[] | null>(null)
  const [dropping, setDropping] = useState(false)

  const propKeys = templates.map((t) => t.id).join('|')
  if (pending && pending.join('|') === propKeys) setPending(null)
  const shown = pending
    ? pending.map((id) => templates.find((t) => t.id === id)).filter((t) => t !== undefined)
    : templates

  // While a card is lifted the page must not scroll (React touch listeners are passive).
  useEffect(() => {
    const el = list.current
    if (!el) return
    const block = (e: TouchEvent) => {
      if (dragRef.current) e.preventDefault()
    }
    el.addEventListener('touchmove', block, { passive: false })
    return () => el.removeEventListener('touchmove', block)
  }, [])

  function cancelPress() {
    if (press.current) window.clearTimeout(press.current.timer)
    press.current = null
  }

  function target(d: Drag): number {
    const center = d.tops[d.from] + d.heights[d.from] / 2 + d.dy
    let to = d.from
    for (let i = d.from + 1; i < d.tops.length; i++)
      if (center > d.tops[i] + d.heights[i] / 2) to = i
    for (let i = d.from - 1; i >= 0; i--) if (center < d.tops[i] + d.heights[i] / 2) to = i
    return to
  }

  function onDown(e: React.PointerEvent<HTMLDivElement>, from: number) {
    if (shown.length < 2 || e.button !== 0) return
    if ((e.target as HTMLElement).closest('.template-play')) return
    cancelPress()
    const el = e.currentTarget
    const { pointerId, clientX, clientY } = e
    press.current = {
      pointerId,
      x: clientX,
      y: clientY,
      timer: window.setTimeout(() => {
        press.current = null
        try {
          el.setPointerCapture(pointerId)
        } catch {
          return // the finger is already gone
        }
        const rects = slots.current.slice(0, shown.length).map((s) => s?.getBoundingClientRect())
        vibrate()
        setDrag({
          from,
          pointerId,
          startY: clientY,
          dy: 0,
          tops: rects.map((r) => r?.top ?? 0),
          heights: rects.map((r) => r?.height ?? 0),
        })
      }, HOLD),
    }
  }

  function onMove(e: React.PointerEvent) {
    const p = press.current
    if (p && p.pointerId === e.pointerId) {
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > SLOP) cancelPress()
      return
    }
    const current = dragRef.current
    if (!current || e.pointerId !== current.pointerId) return
    const next = { ...current, dy: e.clientY - current.startY }
    if (target(next) !== target(current)) vibrate()
    setDrag(next)
  }

  function onUp(e: React.PointerEvent) {
    cancelPress()
    const d = dragRef.current
    if (!d || e.pointerId !== d.pointerId) return
    swallowClick.current = true
    window.setTimeout(() => (swallowClick.current = false), 400)
    const to = target(d)
    setDropping(true)
    setDrag(null)
    if (to !== d.from) {
      const ids = shown.map((t) => t.id)
      const [moved] = ids.splice(d.from, 1)
      ids.splice(to, 0, moved)
      setPending(ids)
      void reorderTemplates(ids)
    }
    requestAnimationFrame(() => requestAnimationFrame(() => setDropping(false)))
  }

  function offset(i: number): number {
    if (!drag) return 0
    if (i === drag.from) return drag.dy
    const to = target(drag)
    const shift = drag.heights[drag.from] + GAP
    if (drag.from < to && i > drag.from && i <= to) return -shift
    if (to < drag.from && i >= to && i < drag.from) return shift
    return 0
  }

  return (
    <div
      ref={list}
      className={`template-list${drag ? ' is-dragging' : ''}${dropping ? ' is-dropping' : ''}`}
      onClickCapture={(e) => {
        if (!swallowClick.current) return
        e.preventDefault()
        e.stopPropagation()
      }}
      onContextMenu={(e) => e.preventDefault()}
      // A link would start a native drag (and cancel ours).
      onDragStart={(e) => e.preventDefault()}
    >
      {shown.map((t, i) => (
        <div
          key={t.id}
          ref={(el) => {
            slots.current[i] = el
          }}
          className={`template-slot${drag?.from === i ? ' is-lifted' : ''}`}
          style={{ transform: `translateY(${offset(i)}px)` }}
          onPointerDown={(e) => onDown(e, i)}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <TemplateCard template={t} lastUsed={lastUsed?.get(t.id)} />
        </div>
      ))}
    </div>
  )
}
