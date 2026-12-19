import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { expect, it } from 'vitest'

import { WorkoutDatabase, newId } from './db'

it('migrates v1 templates (setCount) to planned sets without losing data', async () => {
  const name = `test-${newId()}`
  const v1 = new Dexie(name)
  v1.version(1).stores({
    exercises: 'id, name, patternId',
    workouts: 'id, date',
    templates: 'id, name',
  })
  await v1
    .table('templates')
    .add({ id: 't1', name: 'Fitko A', items: [{ exerciseId: 'e1', setCount: 3 }] })
  await v1
    .table('exercises')
    .add({ id: 'e1', name: 'Bench', patternId: 1, createdAt: '2026-12-01T00:00:00Z' })
  v1.close()

  const db = new WorkoutDatabase(name)
  const t = await db.templates.get('t1')
  expect(t?.items).toEqual([
    {
      exerciseId: 'e1',
      sets: [
        { weight: null, reps: null },
        { weight: null, reps: null },
        { weight: null, reps: null },
      ],
    },
  ])
  expect(t?.createdAt).toBeTruthy()
  expect(await db.exercises.count()).toBe(1)
  await db.delete()
})
