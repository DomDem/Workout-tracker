import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'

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

it('fresh device: all defaults with Slovak names and all plans', async () => {
  const db = new WorkoutDatabase(`test-${newId()}`)
  const storage = memoryStorage()
  const r = await seedDefaults(db, storage)
  expect(r).toEqual({ added: DEFAULT_EXERCISES.length, renamed: 0, plans: 3 })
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
  expect(r.added).toBe(3 + 9) // v2: 4 new minus the existing „Sissy drepy“; v3: 9 gym exercises
  expect((await db.exercises.get('1'))?.name).toBe('Dipy')
  expect((await db.exercises.get('2'))?.name).toBe('Moje zhyby') // user's own name kept
  expect(r.plans).toBe(3)
  await db.delete()
})

it('device seeded by 0.6.0: adds the gym exercises and Tréning C, reusing own exercises', async () => {
  const db = new WorkoutDatabase(`test-${newId()}`)
  const bench = await createExercise('Bench Press', 1, db)
  const r = await seedDefaults(
    db,
    memoryStorage({
      'workout-tracker:seeded-defaults-v1': '1',
      'workout-tracker:seeded-defaults-v2': '1',
    }),
  )
  expect(r).toEqual({ added: 8, renamed: 0, plans: 1 }) // 9 new minus the own „Bench Press“
  const templates = await db.templates.toArray()
  expect(templates.map((t) => t.name)).toEqual(['Tréning C'])
  const c = templates[0]
  expect(c.items).toHaveLength(9)
  expect(c.items[2].exerciseId).toBe(bench.id)
  expect(c.items[8].note).toBeUndefined()
  expect((await db.exercises.get(c.items[8].exerciseId))?.unilateral).toBe(true)
  expect(c.items.every((i) => i.sets.length === 2)).toBe(true)
  await db.delete()
})

it('default exercises have unique keys and every plan item is a default exercise', () => {
  const icons = new Set(DEFAULT_EXERCISES.map((d) => d.icon))
  expect(icons.size).toBe(DEFAULT_EXERCISES.length)
  for (const p of DEFAULT_PLANS)
    for (const i of p.items) expect(icons.has(i.icon), i.icon).toBe(true)
})

it('seed v4 tags one-arm exercises and drops the old "jednou rukou" note', async () => {
  const db = new WorkoutDatabase(`test-${newId()}`)
  const now = new Date().toISOString()
  await db.exercises.add({
    id: 'b',
    name: 'Bayesian curl',
    patternId: 8,
    icon: 'bayesian-curl',
    createdAt: now,
  })
  await db.templates.add({
    id: 't',
    name: 'Tréning C',
    createdAt: now,
    items: [{ exerciseId: 'b', note: 'jednou rukou', sets: [{ weight: null, reps: null }] }],
  })
  const flags = Object.fromEntries(
    [1, 2, 3].map((n) => [`workout-tracker:seeded-defaults-v${n}`, '1']),
  )
  await seedDefaults(db, memoryStorage(flags))
  expect((await db.exercises.get('b'))?.unilateral).toBe(true)
  expect((await db.templates.get('t'))?.items[0].note).toBeUndefined()
  await db.delete()
})
