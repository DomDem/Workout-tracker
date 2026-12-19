import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { BACKUP_FORMAT, BackupError, createBackup, parseBackup, restoreBackup } from './backup'
import { WorkoutDatabase, newId } from './db'
import type { Exercise, Template, Workout } from './types'

let database: WorkoutDatabase

beforeEach(() => {
  database = new WorkoutDatabase(`test-${newId()}`)
})

afterEach(async () => {
  await database.delete()
})

function sampleData() {
  const pullUp: Exercise = {
    id: newId(),
    name: 'Zhyby',
    patternId: 4,
    createdAt: '2026-12-01T17:00:00.000Z',
  }
  const bench: Exercise = {
    id: newId(),
    name: 'Bench press',
    patternId: 1,
    createdAt: '2026-12-01T17:05:00.000Z',
  }
  const template: Template = {
    id: newId(),
    name: 'Fitko A',
    items: [
      {
        exerciseId: bench.id,
        sets: [
          { weight: 60, reps: 8 },
          { weight: null, reps: 8 },
        ],
      },
      { exerciseId: pullUp.id, sets: [{ weight: null, reps: null }] },
    ],
    createdAt: '2026-12-01T18:00:00.000Z',
  }
  const workout: Workout = {
    id: newId(),
    date: '2026-12-03T17:00:00.000Z',
    templateId: template.id,
    finishedAt: '2026-12-03T18:10:00.000Z',
    entries: [
      {
        exerciseId: bench.id,
        sets: [
          { weight: 60, reps: 8 },
          { weight: 62.5, reps: 6 },
        ],
      },
      { exerciseId: pullUp.id, note: 'kruhy', sets: [{ weight: 0, reps: 10 }] },
    ],
  }
  const inProgress: Workout = {
    id: newId(),
    date: '2026-12-05T17:00:00.000Z',
    finishedAt: null,
    entries: [{ exerciseId: pullUp.id, sets: [{ weight: 1.25, reps: 8 }] }],
  }
  return { exercises: [pullUp, bench], workouts: [workout, inProgress], templates: [template] }
}

async function seed(data = sampleData()) {
  await database.exercises.bulkAdd(data.exercises)
  await database.workouts.bulkAdd(data.workouts)
  await database.templates.bulkAdd(data.templates)
  return data
}

describe('backup', () => {
  it('round-trips all data through export → JSON → import', async () => {
    const data = await seed()
    const json = JSON.stringify(await createBackup(database))

    const other = new WorkoutDatabase(`test-${newId()}`)
    try {
      const counts = await restoreBackup(parseBackup(json), other)
      expect(counts).toEqual({ exercises: 2, workouts: 2, templates: 1 })
      expect(await other.exercises.toArray()).toEqual(expect.arrayContaining(data.exercises))
      expect(await other.workouts.get(data.workouts[0].id)).toEqual(data.workouts[0])
      expect(await other.workouts.get(data.workouts[1].id)).toEqual(data.workouts[1])
      expect(await other.templates.toArray()).toEqual(data.templates)
    } finally {
      await other.delete()
    }
  })

  it('import replaces existing data', async () => {
    await seed()
    const empty = JSON.stringify({
      format: BACKUP_FORMAT,
      version: 1,
      exportedAt: new Date().toISOString(),
      exercises: [],
      workouts: [],
      templates: [],
    })
    await restoreBackup(parseBackup(empty), database)
    expect(await database.exercises.count()).toBe(0)
    expect(await database.workouts.count()).toBe(0)
    expect(await database.templates.count()).toBe(0)
  })

  it('leaves data untouched when the import fails midway', async () => {
    const data = await seed()
    const backup = await createBackup(database)
    // Duplicate primary key makes bulkAdd fail inside the transaction.
    backup.workouts.push({ ...backup.workouts[0] })
    await expect(restoreBackup(backup, database)).rejects.toThrow()
    expect(await database.exercises.count()).toBe(data.exercises.length)
    expect(await database.workouts.count()).toBe(data.workouts.length)
  })
})

describe('parseBackup', () => {
  async function validBackup() {
    await seed()
    return createBackup(database)
  }

  it.each([
    ['not JSON', 'nope'],
    ['wrong format', JSON.stringify({ format: 'something-else' })],
    ['array', '[]'],
  ])('rejects %s', (_, json) => {
    expect(() => parseBackup(json)).toThrow(BackupError)
  })

  it('rejects a backup from a newer app version', async () => {
    const backup = { ...(await validBackup()), version: 99 }
    expect(() => parseBackup(JSON.stringify(backup))).toThrow(/novšej verzie/)
  })

  it('rejects an invalid pattern', async () => {
    const backup = await validBackup()
    ;(backup.exercises[0] as { patternId: number }).patternId = 10
    expect(() => parseBackup(JSON.stringify(backup))).toThrow(BackupError)
  })

  it('rejects negative weight and non-integer reps', async () => {
    const backup = await validBackup()
    const w = backup.workouts.find((x) => x.finishedAt)!
    w.entries[0].sets[0].weight = -5
    expect(() => parseBackup(JSON.stringify(backup))).toThrow(BackupError)
    w.entries[0].sets[0].weight = 5
    w.entries[0].sets[0].reps = 7.5
    expect(() => parseBackup(JSON.stringify(backup))).toThrow(BackupError)
  })

  it('rejects references to a missing exercise', async () => {
    const backup = await validBackup()
    backup.exercises = backup.exercises.slice(1)
    expect(() => parseBackup(JSON.stringify(backup))).toThrow(/neexistujúci cvik/)
  })

  it('rejects duplicate ids', async () => {
    const backup = await validBackup()
    backup.exercises.push({ ...backup.exercises[0] })
    expect(() => parseBackup(JSON.stringify(backup))).toThrow(/duplicitné/)
  })

  it('converts a v1 backup (setCount) to planned sets', async () => {
    const backup = await validBackup()
    const v1 = {
      ...backup,
      version: 1,
      templates: backup.templates.map(({ createdAt: _c, ...t }) => ({
        ...t,
        items: t.items.map((i) => ({ exerciseId: i.exerciseId, setCount: 3 })),
      })),
    }
    const parsed = parseBackup(JSON.stringify(v1))
    expect(parsed.version).toBe(2)
    expect(parsed.templates[0].items[0].sets).toEqual([
      { weight: null, reps: null },
      { weight: null, reps: null },
      { weight: null, reps: null },
    ])
    expect(parsed.templates[0].createdAt).toBeTruthy()
  })

  it('accepts decimal weights like 1,25 kg', async () => {
    const backup = await validBackup()
    const parsed = parseBackup(JSON.stringify(backup))
    const sets = parsed.workouts.flatMap((w) => w.entries.flatMap((e) => e.sets))
    expect(sets).toContainEqual({ weight: 1.25, reps: 8 })
  })
})
