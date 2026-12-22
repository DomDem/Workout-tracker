import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'

import { EXERCISE_IMAGE_KEYS } from '../art/exerciseImages'
import { WorkoutDatabase, newId } from './db'
import { DEFAULT_EXERCISES, DEFAULT_PLANS, seedDefaults } from './defaults'
import { createExercise } from './exercises'

function memoryStorage(init: Record<string, string> = {}) {
  const m = new Map(Object.entries(init))
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  }
}

it('fresh device: all defaults with Slovak names and both plans', async () => {
  const db = new WorkoutDatabase(`test-${newId()}`)
  const storage = memoryStorage()
  const r = await seedDefaults(db, storage)
  expect(r).toEqual({ added: DEFAULT_EXERCISES.length, renamed: 0, plans: 2 })
  const a = (await db.templates.toArray()).find((t) => t.name === 'Tréning A')!
  expect(a.items).toHaveLength(10)
  expect(a.items[1].sets).toEqual([
    { weight: null, reps: 6, repsMax: 8 },
    { weight: null, reps: 6, repsMax: 8 },
  ])
  // supersets: pelican + ring curl share an id, different from skull crusher + JM press
  expect(a.items[6].supersetId).toBeTruthy()
  expect(a.items[6].supersetId).toBe(a.items[7].supersetId)
  expect(a.items[8].supersetId).not.toBe(a.items[6].supersetId)
  // Deleted defaults don't come back on the next start.
  await db.templates.clear()
  expect(await seedDefaults(db, storage)).toEqual({ added: 0, renamed: 0, plans: 0 })
  await db.delete()
})

it('device seeded by 0.5.0: renames kept English names, adds new exercises and plans', async () => {
  const db = new WorkoutDatabase(`test-${newId()}`)
  const now = new Date().toISOString()
  await db.exercises.bulkAdd([
    { id: '1', name: 'Weighted dip', patternId: 1, icon: 'weighted-dip', createdAt: now },
    { id: '2', name: 'Moje zhyby', patternId: 4, icon: 'weighted-pullup', createdAt: now },
  ])
  await createExercise('Sissy drepy', 5, db)
  const r = await seedDefaults(db, memoryStorage({ 'workout-tracker:seeded-defaults-v1': '1' }))
  expect(r.renamed).toBe(1)
  expect(r.added).toBe(3) // 4 new minus the existing „Sissy drepy“
  expect((await db.exercises.get('1'))?.name).toBe('Dipy')
  expect((await db.exercises.get('2'))?.name).toBe('Moje zhyby') // user's own name kept
  expect(r.plans).toBe(2)
  await db.delete()
})

it('every default exercise has pixel art and every plan item a default exercise', () => {
  for (const d of DEFAULT_EXERCISES) expect(EXERCISE_IMAGE_KEYS.has(d.icon), d.name).toBe(true)
  const icons = new Set(DEFAULT_EXERCISES.map((d) => d.icon))
  for (const p of DEFAULT_PLANS)
    for (const i of p.items) expect(icons.has(i.icon), i.icon).toBe(true)
})
