import { db, newId, type WorkoutDatabase } from './db'
import type { Exercise, PatternId } from './types'

export async function createExercise(
  name: string,
  patternId: PatternId,
  database: WorkoutDatabase = db,
): Promise<Exercise> {
  const exercise: Exercise = {
    id: newId(),
    name: name.trim(),
    patternId,
    createdAt: new Date().toISOString(),
  }
  await database.exercises.add(exercise)
  return exercise
}

export async function renameExercise(id: string, name: string, database: WorkoutDatabase = db) {
  await database.exercises.update(id, { name: name.trim() })
}

export async function changeExercisePattern(
  id: string,
  patternId: PatternId,
  database: WorkoutDatabase = db,
) {
  await database.exercises.update(id, { patternId })
}

/** "Jednou rukou" on/off (off removes the flag). */
export async function setExerciseUnilateral(
  id: string,
  unilateral: boolean,
  database: WorkoutDatabase = db,
) {
  await database.exercises.update(id, { unilateral: unilateral ? true : undefined })
}

/** True if any workout (finished or in progress) or saved template uses the exercise. */
export async function exerciseIsUsed(id: string, database: WorkoutDatabase = db) {
  const inWorkout = await database.workouts
    .filter((w) => w.entries.some((e) => e.exerciseId === id))
    .count()
  const inTemplate = await database.templates
    .filter((t) => t.items.some((i) => i.exerciseId === id))
    .count()
  return inWorkout + inTemplate > 0
}

/** Deletes an exercise only if it has no history. Returns false if it's in use. */
export async function deleteExercise(id: string, database: WorkoutDatabase = db) {
  return database.transaction(
    'rw',
    database.exercises,
    database.workouts,
    database.templates,
    async () => {
      if (await exerciseIsUsed(id, database)) return false
      await database.exercises.delete(id)
      return true
    },
  )
}

/** exerciseId → ISO date the exercise was last used (any workout), for "recently used" sorting. */
export async function lastUsedMap(database: WorkoutDatabase = db): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  await database.workouts.each((w) => {
    for (const e of w.entries) {
      const prev = map.get(e.exerciseId)
      if (!prev || prev < w.date) map.set(e.exerciseId, w.date)
    }
  })
  return map
}

/** Picker order: most recently used first, then never-used by newest created. */
export function sortByRecentUse(exercises: Exercise[], lastUsed: Map<string, string>): Exercise[] {
  return [...exercises].sort((a, b) => {
    const ua = lastUsed.get(a.id) ?? ''
    const ub = lastUsed.get(b.id) ?? ''
    if (ua !== ub) return ua < ub ? 1 : -1
    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1
    return a.name.localeCompare(b.name, 'sk')
  })
}
