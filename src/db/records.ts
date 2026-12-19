import type { Workout, WorkoutSet } from './types'

export interface DatedSet extends WorkoutSet {
  date: string
  workoutId: string
}

export interface Session {
  workoutId: string
  date: string
  sets: WorkoutSet[]
}

export interface ExerciseRecords {
  /** Heaviest set (ties: more reps, then earlier). */
  maxWeight: DatedSet
  /** Most reps in one set (ties: heavier, then earlier). */
  maxReps: DatedSet
  /** Newest first. */
  sessions: Session[]
}

/** Personal records per exercise, from FINISHED workouts only. */
export function computeRecords(workouts: Workout[]): Map<string, ExerciseRecords> {
  const finished = workouts
    .filter((w) => w.finishedAt !== null)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  const map = new Map<string, ExerciseRecords>()

  for (const w of finished) {
    const byExercise = new Map<string, WorkoutSet[]>()
    for (const e of w.entries) {
      if (e.sets.length === 0) continue
      byExercise.set(e.exerciseId, [...(byExercise.get(e.exerciseId) ?? []), ...e.sets])
    }
    for (const [exerciseId, sets] of byExercise) {
      let rec = map.get(exerciseId)
      for (const s of sets) {
        const dated: DatedSet = { ...s, date: w.date, workoutId: w.id }
        if (!rec) {
          rec = { maxWeight: dated, maxReps: dated, sessions: [] }
          map.set(exerciseId, rec)
          continue
        }
        const mw = rec.maxWeight
        if (s.weight > mw.weight || (s.weight === mw.weight && s.reps > mw.reps))
          rec.maxWeight = dated
        const mr = rec.maxReps
        if (s.reps > mr.reps || (s.reps === mr.reps && s.weight > mr.weight)) rec.maxReps = dated
      }
      rec!.sessions.unshift({ workoutId: w.id, date: w.date, sets })
    }
  }
  return map
}
