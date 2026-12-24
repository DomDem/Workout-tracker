import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  BackupError,
  createBackup,
  parseBackup,
  restoreBackup,
} from './backup'
import { WorkoutDatabase, newId } from './db'
import { savePhoto } from './photos'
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
    unilateral: true,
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
    order: 2,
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

  it('exports photos only when asked, and they survive the round trip', async () => {
    const data = await seed()
    const id = data.workouts[0].id
    const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 250, 0xff, 0xd9])
    await savePhoto(id, new Blob([jpeg], { type: 'image/jpeg' }), database)

    expect((await createBackup(database)).photos).toBeUndefined()
    const backup = await createBackup(database, { photos: true })
    expect(backup.photos).toHaveLength(1)
    expect(backup.photos![0].data).toMatch(/^data:image\/jpeg;base64,/)

    const other = new WorkoutDatabase(`test-${newId()}`)
    try {
      await restoreBackup(parseBackup(JSON.stringify(backup)), other)
      const photo = await other.photos.get(id)
      expect(photo?.type).toBe('image/jpeg')
      expect(new Uint8Array(photo!.data)).toEqual(jpeg)
    } finally {
      await other.delete()
    }
  })

  it('a backup with photos replaces them; one without keeps those of its workouts', async () => {
    const data = await seed()
    const [kept, gone] = data.workouts
    const image = new Blob([new Uint8Array([1, 2, 3])], { type: 'image/jpeg' })
    await savePhoto(kept.id, image, database)
    await savePhoto(gone.id, image, database)

    // Snapshot / older file: no photos – keep the photo of a workout that is still there.
    const snapshot = await createBackup(database)
    snapshot.workouts = snapshot.workouts.filter((w) => w.id !== gone.id)
    await restoreBackup(snapshot, database)
    expect(await database.photos.toCollection().primaryKeys()).toEqual([kept.id])

    // Exported file with an empty photo list: photos are replaced (= removed).
    await restoreBackup({ ...(await createBackup(database)), photos: [] }, database)
    expect(await database.photos.count()).toBe(0)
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
    expect(parsed.version).toBe(BACKUP_VERSION)
    expect(parsed.templates[0].items[0].sets).toEqual([
      { weight: null, reps: null },
      { weight: null, reps: null },
      { weight: null, reps: null },
    ])
    expect(parsed.templates[0].createdAt).toBeTruthy()
  })

  it('rejects a photo of a missing workout, a duplicate or a broken image', async () => {
    const backup = await validBackup()
    const photo = {
      workoutId: backup.workouts[0].id,
      createdAt: '2026-12-03T18:10:00.000Z',
      data: 'data:image/jpeg;base64,AQID',
    }
    expect(parseBackup(JSON.stringify({ ...backup, photos: [photo] })).photos).toEqual([photo])
    expect(() =>
      parseBackup(JSON.stringify({ ...backup, photos: [{ ...photo, workoutId: 'x' }] })),
    ).toThrow(/neexistujúci tréning/)
    expect(() => parseBackup(JSON.stringify({ ...backup, photos: [photo, photo] }))).toThrow(
      /duplicitné/,
    )
    expect(() =>
      parseBackup(
        JSON.stringify({ ...backup, photos: [{ ...photo, data: 'data:text/html,<b>' }] }),
      ),
    ).toThrow(BackupError)
  })

  it('rejects a non-boolean unilateral and a non-numeric order', async () => {
    const backup = await validBackup()
    ;(backup.exercises[0] as { unilateral: unknown }).unilateral = 'yes'
    expect(() => parseBackup(JSON.stringify(backup))).toThrow(/unilateral/)
    backup.exercises[0].unilateral = true
    ;(backup.templates[0] as { order: unknown }).order = 'first'
    expect(() => parseBackup(JSON.stringify(backup))).toThrow(/order/)
  })

  it('accepts decimal weights like 1,25 kg', async () => {
    const backup = await validBackup()
    const parsed = parseBackup(JSON.stringify(backup))
    const sets = parsed.workouts.flatMap((w) => w.entries.flatMap((e) => e.sets))
    expect(sets).toContainEqual({ weight: 1.25, reps: 8 })
  })
})
