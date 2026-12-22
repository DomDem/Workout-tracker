import { computeRecords } from './records'
import type { Workout, WorkoutSet } from './types'

export interface NewRecord {
  exerciseId: string
  kind: 'weight' | 'reps'
  set: WorkoutSet
}

export interface WorkoutSummary {
  durationMin: number
  sets: number
  exercises: number
  records: NewRecord[]
}

/**
 * Summary of a finished workout for the winner screen. A record is new when the workout beats
 * the best set from all EARLIER finished workouts (first time doing an exercise isn't a record).
 */
export function summarize(workout: Workout, allWorkouts: Workout[]): WorkoutSummary {
  const before = computeRecords(
    allWorkouts.filter((w) => w.id !== workout.id && w.date < workout.date),
  )
  const records: NewRecord[] = []
  const byExercise = new Map<string, WorkoutSet[]>()
  for (const e of workout.entries) {
    byExercise.set(e.exerciseId, [...(byExercise.get(e.exerciseId) ?? []), ...e.sets])
  }
  for (const [exerciseId, sets] of byExercise) {
    const prev = before.get(exerciseId)
    if (!prev || sets.length === 0) continue
    const heaviest = sets.reduce((a, b) =>
      b.weight > a.weight || (b.weight === a.weight && b.reps > a.reps) ? b : a,
    )
    const mw = prev.maxWeight
    if (heaviest.weight > mw.weight || (heaviest.weight === mw.weight && heaviest.reps > mw.reps)) {
      records.push({ exerciseId, kind: 'weight', set: heaviest })
      continue
    }
    const most = sets.reduce((a, b) => (b.reps > a.reps ? b : a))
    if (most.reps > prev.maxReps.reps) records.push({ exerciseId, kind: 'reps', set: most })
  }
  return {
    durationMin: workout.finishedAt
      ? Math.max(0, Math.round((Date.parse(workout.finishedAt) - Date.parse(workout.date)) / 60000))
      : 0,
    sets: workout.entries.reduce((n, e) => n + e.sets.length, 0),
    exercises: workout.entries.filter((e) => e.sets.length > 0).length,
    records,
  }
}
