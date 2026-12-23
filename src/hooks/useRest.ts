import { useEffect, useState } from 'react'

// Rest stopwatch (SPEC › Stopky po sérii): time since the last confirmed set of the running
// workout. Only UI state in localStorage, like the drafts – not part of the data or the export.

interface RestMark {
  /** Epoch ms of the last confirmation. */
  at: number
  entry: number
  set: number
}

const key = (workoutId: string) => `workout-tracker:rest:${workoutId}`
const EVENT = 'workout-tracker:rest'

function read(workoutId: string): RestMark | null {
  try {
    const raw = localStorage.getItem(key(workoutId))
    const mark = raw ? (JSON.parse(raw) as RestMark) : null
    return mark && typeof mark.at === 'number' ? mark : null
  } catch {
    return null
  }
}

function notify() {
  window.dispatchEvent(new Event(EVENT))
}

/** A set was confirmed: the stopwatch starts again from zero. */
export function markRest(workoutId: string, entry: number, set: number) {
  localStorage.setItem(key(workoutId), JSON.stringify({ at: Date.now(), entry, set }))
  notify()
}

/** A confirmed set was undone or deleted: if it started the stopwatch, hide it. */
export function unmarkRest(workoutId: string, entry: number, set: number) {
  const mark = read(workoutId)
  if (mark && mark.entry === entry && mark.set === set) {
    localStorage.removeItem(key(workoutId))
    notify()
  }
}

/** An exercise was removed from the workout: keep the mark on the same exercise. */
export function shiftRest(workoutId: string, removedEntry: number) {
  const mark = read(workoutId)
  if (!mark || mark.entry < removedEntry) return
  if (mark.entry === removedEntry) localStorage.removeItem(key(workoutId))
  else localStorage.setItem(key(workoutId), JSON.stringify({ ...mark, entry: mark.entry - 1 }))
  notify()
}

/** Exercises were reordered (`order` = old indexes in new positions): follow the mark. */
export function remapRest(workoutId: string, order: number[]) {
  const mark = read(workoutId)
  const entry = mark ? order.indexOf(mark.entry) : -1
  if (!mark || entry < 0 || entry === mark.entry) return
  localStorage.setItem(key(workoutId), JSON.stringify({ ...mark, entry }))
  notify()
}

export function clearRest(workoutId: string) {
  localStorage.removeItem(key(workoutId))
  notify()
}

/** The current rest: when it started (epoch ms) and at which exercise; null before the first set. */
export function useRest(workoutId: string): { at: number; entry: number } | null {
  const [mark, setMark] = useState(() => read(workoutId))
  useEffect(() => {
    const update = () => setMark(read(workoutId))
    update()
    window.addEventListener(EVENT, update)
    return () => window.removeEventListener(EVENT, update)
  }, [workoutId])
  return mark ? { at: mark.at, entry: mark.entry } : null
}

/** "0:07", "1:42", "12:05", "1:02:09". */
export function formatStopwatch(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}
