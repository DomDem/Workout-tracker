import { f7, Sheet } from 'framework7-react'
import { useRef, useState } from 'react'

import { vibrate } from '../lib/haptics'
import Glyph from './Glyph'
import Haptic from './Haptic'

export interface OverviewItem {
  /** Stable identity of the page (its exercises), survives reordering. */
  key: string
  /** Exercise names on the page (two for a superset). */
  names: string[]
  /** Confirmed sets / all sets (confirmed + unconfirmed) on the page. */
  done: number
  planned: number
  /** Every exercise on the page has its sets confirmed. */
  finished: boolean
}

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
 * Tap on the progress bar: all exercises of the workout, done ones ticked off.
 * Upraviť: tap an exercise for its actions, drag ≡ to reorder, swipe left to remove.
 */
export default function WorkoutOverview(props: {
  opened: boolean
  items: OverviewItem[]
  current: number
  onPick: (page: number) => void
  onEdit: (page: number) => void
  onRemove: (page: number) => void
  onMove: (from: number, to: number) => void
  onClose: () => void
}) {
  const { opened, items, current, onPick, onEdit, onRemove, onMove, onClose } = props
  const [editing, setEditing] = useState(false)
  const [drag, setDragState] = useState<Drag | null>(null)
  // The latest drag position, also between renders (fast moves, release right after a move).
  const dragRef = useRef<Drag | null>(null)
  const setDrag = (d: Drag | null) => {
    dragRef.current = d
    setDragState(d)
  }
  // Order shown right after a drop, until the stored order catches up (no flicker back).
  const [pending, setPending] = useState<string[] | null>(null)
  const [dropping, setDropping] = useState(false)
  const rows = useRef<(HTMLLIElement | null)[]>([])

  const propKeys = items.map((i) => i.key).join('|')
  if (pending && pending.join('|') === propKeys) setPending(null)
  const shown = pending
    ? pending.map((k) => items.find((i) => i.key === k)).filter((i) => i !== undefined)
    : items
  const finished = items.filter((i) => i.finished).length

  // While editing, a drag must move a row, not the sheet.
  function setSwipeToClose(on: boolean) {
    const el = document.querySelector('.overview-sheet') as
      (HTMLElement & { f7Modal?: { params: { swipeToClose: boolean } } }) | null
    if (el?.f7Modal?.params) el.f7Modal.params.swipeToClose = on
  }

  function toggleEditing() {
    vibrate()
    const next = !editing
    setEditing(next)
    setSwipeToClose(!next)
    if (!next) f7.swipeout.close('.overview .swipeout-opened')
  }

  function target(d: Drag): number {
    const center = d.tops[d.from] + d.heights[d.from] / 2 + d.dy
    let to = d.from
    for (let i = d.from + 1; i < d.tops.length; i++)
      if (center > d.tops[i] + d.heights[i] / 2) to = i
    for (let i = d.from - 1; i >= 0; i--) if (center < d.tops[i] + d.heights[i] / 2) to = i
    return to
  }

  function onGripDown(e: React.PointerEvent, from: number) {
    e.preventDefault()
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    const rects = rows.current.slice(0, shown.length).map((el) => el?.getBoundingClientRect())
    vibrate()
    setDrag({
      from,
      pointerId: e.pointerId,
      startY: e.clientY,
      dy: 0,
      tops: rects.map((r) => r?.top ?? 0),
      heights: rects.map((r) => r?.height ?? 0),
    })
  }

  function onGripMove(e: React.PointerEvent) {
    const current = dragRef.current
    if (!current || e.pointerId !== current.pointerId) return
    const next = { ...current, dy: e.clientY - current.startY }
    if (target(next) !== target(current)) vibrate()
    setDrag(next)
  }

  function onGripUp(e: React.PointerEvent) {
    const drag = dragRef.current
    if (!drag || e.pointerId !== drag.pointerId) return
    const to = target(drag)
    setDropping(true)
    setDrag(null)
    if (to !== drag.from) {
      const keys = shown.map((i) => i.key)
      const [moved] = keys.splice(drag.from, 1)
      keys.splice(to, 0, moved)
      setPending(keys)
      onMove(drag.from, to)
    }
    // Let the rows land in their new slots without animating from the old offsets.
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
    <Sheet
      className={`overview-sheet${drag ? ' is-dragging' : ''}${dropping ? ' is-dropping' : ''}`}
      opened={opened}
      onSheetClosed={() => {
        setEditing(false)
        setSwipeToClose(true)
        onClose()
      }}
      swipeToClose
      backdrop
      style={{ height: 'auto' }}
    >
      <div className={`overview${editing ? ' is-editing' : ''}`}>
        <div className="sheet-grabber" />
        <div className="overview-head">
          <div>
            <div className="overview-title">Cviky</div>
            <div className="overview-count">
              <strong>{finished}</strong>/{items.length} hotové
            </div>
          </div>
          <button
            type="button"
            className={`overview-edit${editing ? ' is-on' : ''}`}
            onClick={toggleEditing}
          >
            {editing ? (
              'Hotovo'
            ) : (
              <>
                <Glyph name="pencil" size={18} />
                Upraviť
              </>
            )}
            <Haptic />
          </button>
        </div>
        {editing && (
          <div className="overview-hint">
            Ťukni na cvik pre možnosti, potiahni ≡ pre poradie, potiahni doľava pre odobranie.
          </div>
        )}
        <ol className="overview-list">
          {shown.map((item, p) => {
            const state = item.finished ? 'is-finished' : item.done > 0 ? 'is-started' : 'is-todo'
            const dragged = drag?.from === p
            return (
              <li
                key={item.key}
                ref={(el) => void (rows.current[p] = el)}
                className={`overview-item${editing ? ' swipeout' : ''}${dragged ? ' is-dragged' : ''}`}
                style={{ transform: offset(p) ? `translateY(${offset(p)}px)` : undefined }}
              >
                <div className="swipeout-content">
                  <div
                    role="button"
                    tabIndex={0}
                    className={`overview-row ${state}${p === current ? ' is-current' : ''}`}
                    aria-current={p === current ? 'step' : undefined}
                    onClick={() => (editing ? onEdit(p) : onPick(p))}
                  >
                    <span className="overview-mark" aria-hidden>
                      {item.finished ? <Glyph name="check" size={16} /> : p + 1}
                    </span>
                    <span className="overview-names">
                      {item.names.map((n, i) => (
                        <span key={i}>{n}</span>
                      ))}
                    </span>
                    {editing ? (
                      <span
                        className="overview-grip"
                        aria-label="Potiahni pre zmenu poradia"
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => onGripDown(e, p)}
                        onPointerMove={onGripMove}
                        onPointerUp={onGripUp}
                        onPointerCancel={onGripUp}
                        ref={(el) => {
                          // Native: keep the sheet and swipeout from seeing a grip drag.
                          if (!el || el.dataset.bound) return
                          el.dataset.bound = '1'
                          const stop = (ev: Event) => ev.stopPropagation()
                          el.addEventListener('touchstart', stop, { passive: true })
                          el.addEventListener('touchmove', stop, { passive: true })
                        }}
                      >
                        <Glyph name="grip" size={20} />
                      </span>
                    ) : (
                      <span className="overview-sets">
                        {item.done}/{item.planned}
                      </span>
                    )}
                  </div>
                </div>
                {editing && (
                  <div className="swipeout-actions-right">
                    <a className="swipeout-close color-red" onClick={() => onRemove(p)}>
                      Odobrať
                    </a>
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </Sheet>
  )
}
