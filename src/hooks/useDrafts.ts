import { useCallback, useEffect, useState } from 'react'

/** An unconfirmed set row. Values are raw input text; undefined = use the prefilled value. */
export interface DraftRow {
  weight?: string
  reps?: string
}

/** Draft rows per entry (index-aligned with workout.entries). UI state only, never exported. */
export type Drafts = DraftRow[][]

const key = (workoutId: string) => `workout-tracker:drafts:${workoutId}`

function load(workoutId: string | undefined): Drafts {
  if (!workoutId) return []
  try {
    const raw = localStorage.getItem(key(workoutId))
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as Drafts) : []
  } catch {
    return []
  }
}

export function clearDrafts(workoutId: string): void {
  localStorage.removeItem(key(workoutId))
}

/**
 * Unconfirmed (pre-filled) rows survive closing the app, but are not part of the data:
 * SPEC – "predvyplnené, ale nepotvrdené série sa neukladajú".
 */
export function useDrafts(workoutId: string | undefined) {
  const [state, setState] = useState<{ id: string | undefined; drafts: Drafts }>(() => ({
    id: workoutId,
    drafts: load(workoutId),
  }))
  // Reset when the workout changes (render-time state adjustment, no effect needed).
  if (state.id !== workoutId) setState({ id: workoutId, drafts: load(workoutId) })

  useEffect(() => {
    if (state.id) localStorage.setItem(key(state.id), JSON.stringify(state.drafts))
  }, [state])

  const update = useCallback((fn: (drafts: Drafts) => Drafts) => {
    setState((s) => ({ ...s, drafts: fn(s.drafts.map((rows) => [...(rows ?? [])])) }))
  }, [])

  return [state.drafts, update] as const
}

/** Writes initial draft rows for a workout that is about to be shown (e.g. started from a template). */
export function saveDrafts(workoutId: string, drafts: Drafts): void {
  localStorage.setItem(key(workoutId), JSON.stringify(drafts))
}
