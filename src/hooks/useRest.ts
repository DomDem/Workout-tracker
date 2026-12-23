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

export function clearRest(workoutId: string) {
  localStorage.removeItem(key(workoutId))
  notify()
}

/** Start of the current rest (epoch ms), or null before the first confirmed set. */
export function useRestStart(workoutId: string): number | null {
  const [start, setStart] = useState(() => read(workoutId)?.at ?? null)
  useEffect(() => {
    const update = () => setStart(read(workoutId)?.at ?? null)
    update()
    window.addEventListener(EVENT, update)
    return () => window.removeEventListener(EVENT, update)
  }, [workoutId])
  return start
}

/** "0:07", "1:42", "12:05", "1:02:09". */
export function formatStopwatch(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}
