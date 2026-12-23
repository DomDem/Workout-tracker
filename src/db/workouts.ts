import { db, newId, type WorkoutDatabase } from './db'
import type { Workout, WorkoutEntry, WorkoutSet } from './types'

/** The workout in progress (finishedAt = null), if any. */
export async function getActiveWorkout(
  database: WorkoutDatabase = db,
): Promise<Workout | undefined> {
  return database.workouts.filter((w) => w.finishedAt === null).first()
}

export async function startWorkout(
  entries: WorkoutEntry[] = [],
  templateId?: string,
  database: WorkoutDatabase = db,
): Promise<Workout> {
  const workout: Workout = {
    id: newId(),
    date: new Date().toISOString(),
    finishedAt: null,
    entries,
  }
  if (templateId) workout.templateId = templateId
  await database.workouts.add(workout)
  return workout
}

/** Read-modify-write of one workout inside a transaction. */
export async function mutateWorkout(
  id: string,
  fn: (workout: Workout) => void,
  database: WorkoutDatabase = db,
): Promise<void> {
  await database.transaction('rw', database.workouts, async () => {
    const workout = await database.workouts.get(id)
    if (!workout) throw new Error(`Workout ${id} not found`)
    fn(workout)
    await database.workouts.put(workout)
  })
}

export const addEntry = (workoutId: string, exerciseId: string, database?: WorkoutDatabase) =>
  mutateWorkout(workoutId, (w) => void w.entries.push({ exerciseId, sets: [] }), database)

export const removeEntry = (workoutId: string, index: number, database?: WorkoutDatabase) =>
  mutateWorkout(workoutId, (w) => void w.entries.splice(index, 1), database)

/** New order of the exercises: `order` lists the old indexes in their new positions. */
export const reorderEntries = (workoutId: string, order: number[], database?: WorkoutDatabase) =>
  mutateWorkout(
    workoutId,
    (w) => {
      const valid =
        order.length === w.entries.length &&
        [...order].sort((a, b) => a - b).every((v, i) => v === i)
      if (!valid) throw new Error('reorderEntries: order is not a permutation of the entries')
      w.entries = order.map((i) => w.entries[i])
    },
    database,
  )

export const swapEntryExercise = (
  workoutId: string,
  index: number,
  exerciseId: string,
  database?: WorkoutDatabase,
) => mutateWorkout(workoutId, (w) => void (w.entries[index].exerciseId = exerciseId), database)

export const setEntryNote = (
  workoutId: string,
  index: number,
  note: string,
  database?: WorkoutDatabase,
) =>
  mutateWorkout(
    workoutId,
    (w) => {
      const trimmed = note.trim()
      if (trimmed) w.entries[index].note = trimmed
      else delete w.entries[index].note
    },
    database,
  )

export const addSet = (
  workoutId: string,
  index: number,
  set: WorkoutSet,
  database?: WorkoutDatabase,
) => mutateWorkout(workoutId, (w) => void w.entries[index].sets.push(set), database)

export const updateSet = (
  workoutId: string,
  index: number,
  setIndex: number,
  set: WorkoutSet,
  database?: WorkoutDatabase,
) => mutateWorkout(workoutId, (w) => void (w.entries[index].sets[setIndex] = set), database)

export const removeSet = (
  workoutId: string,
  index: number,
  setIndex: number,
  database?: WorkoutDatabase,
) => mutateWorkout(workoutId, (w) => void w.entries[index].sets.splice(setIndex, 1), database)

/** Finishes the workout. Exercises without any confirmed set are dropped. */
export const finishWorkout = (workoutId: string, database?: WorkoutDatabase) =>
  mutateWorkout(
    workoutId,
    (w) => {
      w.entries = w.entries.filter((e) => e.sets.length > 0)
      w.finishedAt = new Date().toISOString()
    },
    database,
  )

/** Deletes the workout (cancelled, or removed from History) together with its photo. */
export async function cancelWorkout(workoutId: string, database: WorkoutDatabase = db) {
  await database.transaction('rw', database.workouts, database.photos, async () => {
    await database.workouts.delete(workoutId)
    await database.photos.delete(workoutId)
  })
}

export interface LastPerformance {
  date: string
  sets: WorkoutSet[]
}

/**
 * "Minule": sets of the exercise from the most recent FINISHED workout containing it.
 * The current workout is never counted (it isn't finished).
 */
export async function lastPerformance(
  exerciseId: string,
  database: WorkoutDatabase = db,
): Promise<LastPerformance | undefined> {
  const workout = await database.workouts
    .orderBy('date')
    .reverse()
    .filter(
      (w) =>
        w.finishedAt !== null &&
        w.entries.some((e) => e.exerciseId === exerciseId && e.sets.length > 0),
    )
    .first()
  if (!workout) return undefined
  // If the exercise was logged twice in one workout, take all its sets in order.
  const sets = workout.entries.filter((e) => e.exerciseId === exerciseId).flatMap((e) => e.sets)
  return { date: workout.date, sets }
}
