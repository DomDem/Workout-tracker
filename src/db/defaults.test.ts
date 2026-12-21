import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'

import { EXERCISE_ART } from '../art/exercises'
import { WorkoutDatabase, newId } from './db'
import { DEFAULT_EXERCISES, seedDefaultExercises } from './defaults'
import { createExercise } from './exercises'

function memoryStorage() {
  const m = new Map<string, string>()
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  }
}

it('seeds missing default exercises once, skipping ones that already exist by name', async () => {
  const db = new WorkoutDatabase(`test-${newId()}`)
  const storage = memoryStorage()
  await createExercise('bulgarian split-squat', 5, db)
  expect(await seedDefaultExercises(db, storage)).toBe(DEFAULT_EXERCISES.length - 1)
  expect(await db.exercises.count()).toBe(DEFAULT_EXERCISES.length)
  // Deleted defaults don't come back.
  await db.exercises.clear()
  expect(await seedDefaultExercises(db, storage)).toBe(0)
  await db.delete()
})

it('every default exercise has pixel art', () => {
  for (const d of DEFAULT_EXERCISES) expect(EXERCISE_ART[d.icon], d.name).toBeDefined()
})
