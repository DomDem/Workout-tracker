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

export type Improvement = { kind: 'weight' | 'reps'; delta: number }

/** Heaviest set; among equally heavy ones the one with most reps. */
function topSet(sets: WorkoutSet[]): WorkoutSet | undefined {
  return sets.reduce<WorkoutSet | undefined>(
    (a, b) => (!a || b.weight > a.weight || (b.weight === a.weight && b.reps > a.reps) ? b : a),
    undefined,
  )
}

/**
 * Exercises of a workout that went better than the last time they were done (the latest
 * EARLIER finished workout containing them): a heavier top set, or the same top weight
 * for more reps. First time doing an exercise isn't an improvement.
 */
export function improvements(workout: Workout, allWorkouts: Workout[]): Map<string, Improvement> {
  const earlier = allWorkouts
    .filter((w) => w.id !== workout.id && w.finishedAt && w.date < workout.date)
    .sort((a, b) => b.date.localeCompare(a.date))
  const setsOf = (w: Workout, exerciseId: string) =>
    w.entries.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets)

  const result = new Map<string, Improvement>()
  for (const exerciseId of new Set(workout.entries.map((e) => e.exerciseId))) {
    const now = topSet(setsOf(workout, exerciseId))
    const prevWorkout = earlier.find((w) => setsOf(w, exerciseId).length > 0)
    const before = prevWorkout && topSet(setsOf(prevWorkout, exerciseId))
    if (!now || !before) continue
    if (now.weight > before.weight) {
      result.set(exerciseId, { kind: 'weight', delta: now.weight - before.weight })
    } else if (now.weight === before.weight && now.reps > before.reps) {
      result.set(exerciseId, { kind: 'reps', delta: now.reps - before.reps })
    }
  }
  return result
}
