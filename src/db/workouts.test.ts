import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { savePhoto } from './photos'
import { WorkoutDatabase, newId } from './db'
import {
  changeExercisePattern,
  createExercise,
  deleteExercise,
  lastUsedMap,
  renameExercise,
  sortByRecentUse,
} from './exercises'
import {
  addEntry,
  addSet,
  cancelWorkout,
  finishWorkout,
  getActiveWorkout,
  lastPerformance,
  removeEntry,
  removeSet,
  reorderEntries,
  setEntryNote,
  startWorkout,
  swapEntryExercise,
  updateSet,
} from './workouts'

let db: WorkoutDatabase
beforeEach(() => {
  db = new WorkoutDatabase(`test-${newId()}`)
})
afterEach(async () => {
  await db.delete()
})

describe('workout lifecycle', () => {
  it('start → log sets → finish', async () => {
    const pullUp = await createExercise('Zhyby', 4, db)
    const dip = await createExercise('Dipy', 1, db)
    const w = await startWorkout([], undefined, db)
    expect((await getActiveWorkout(db))?.id).toBe(w.id)

    await addEntry(w.id, pullUp.id, db)
    await addEntry(w.id, dip.id, db)
    await addSet(w.id, 0, { weight: 0, reps: 10 }, db)
    await addSet(w.id, 0, { weight: 5, reps: 6 }, db)
    await updateSet(w.id, 0, 1, { weight: 5, reps: 7 }, db)
    await setEntryNote(w.id, 0, '  kruhy ', db)

    await finishWorkout(w.id, db)
    const done = await db.workouts.get(w.id)
    expect(done?.finishedAt).not.toBeNull()
    // Dips had no confirmed set → dropped on finish.
    expect(done?.entries).toEqual([
      {
        exerciseId: pullUp.id,
        note: 'kruhy',
        sets: [
          { weight: 0, reps: 10 },
          { weight: 5, reps: 7 },
        ],
      },
    ])
    expect(await getActiveWorkout(db)).toBeUndefined()
  })

  it('remove / swap entries and sets, empty note clears it', async () => {
    const a = await createExercise('A', 1, db)
    const b = await createExercise('B', 2, db)
    const w = await startWorkout([], undefined, db)
    await addEntry(w.id, a.id, db)
    await addSet(w.id, 0, { weight: 1, reps: 1 }, db)
    await addSet(w.id, 0, { weight: 2, reps: 2 }, db)
    await removeSet(w.id, 0, 0, db)
    await setEntryNote(w.id, 0, 'x', db)
    await setEntryNote(w.id, 0, '   ', db)
    await swapEntryExercise(w.id, 0, b.id, db)
    let cur = await db.workouts.get(w.id)
    expect(cur?.entries).toEqual([{ exerciseId: b.id, sets: [{ weight: 2, reps: 2 }] }])
    await removeEntry(w.id, 0, db)
    cur = await db.workouts.get(w.id)
    expect(cur?.entries).toEqual([])
  })

  it('reorders entries with their sets and superset, rejects a bad order', async () => {
    const [a, b, c] = await Promise.all(['A', 'B', 'C'].map((n) => createExercise(n, 1, db)))
    const w = await startWorkout(
      [
        { exerciseId: a.id, sets: [{ weight: 1, reps: 1 }] },
        { exerciseId: b.id, sets: [], supersetId: 's' },
        { exerciseId: c.id, sets: [], supersetId: 's' },
      ],
      undefined,
      db,
    )
    // Superset B+C moved in front of A.
    await reorderEntries(w.id, [1, 2, 0], db)
    const cur = await db.workouts.get(w.id)
    expect(cur?.entries.map((e) => e.exerciseId)).toEqual([b.id, c.id, a.id])
    expect(cur?.entries[2].sets).toEqual([{ weight: 1, reps: 1 }])
    expect(cur?.entries[0].supersetId).toBe('s')
    await expect(reorderEntries(w.id, [0, 0, 1], db)).rejects.toThrow()
    await expect(reorderEntries(w.id, [0, 1], db)).rejects.toThrow()
  })

  it('cancel deletes the workout with its photo', async () => {
    const w = await startWorkout([], undefined, db)
    await savePhoto(w.id, new Blob([new Uint8Array([1])], { type: 'image/jpeg' }), db)
    await cancelWorkout(w.id, db)
    expect(await db.workouts.count()).toBe(0)
    expect(await db.photos.count()).toBe(0)
  })
})

describe('lastPerformance („Minule“)', () => {
  it('uses the latest finished workout containing the exercise, ignoring the current one', async () => {
    const ex = await createExercise('Bench', 1, db)
    const other = await createExercise('Drep', 5, db)
    await db.workouts.bulkAdd([
      {
        id: 'old',
        date: '2026-11-01T10:00:00.000Z',
        finishedAt: '2026-11-01T11:00:00.000Z',
        entries: [{ exerciseId: ex.id, sets: [{ weight: 50, reps: 5 }] }],
      },
      {
        id: 'mid',
        date: '2026-11-20T10:00:00.000Z',
        finishedAt: '2026-11-20T11:00:00.000Z',
        entries: [{ exerciseId: ex.id, sets: [{ weight: 55, reps: 5 }] }],
      },
      {
        id: 'newer-without-ex',
        date: '2026-11-25T10:00:00.000Z',
        finishedAt: '2026-11-25T11:00:00.000Z',
        entries: [{ exerciseId: other.id, sets: [{ weight: 80, reps: 5 }] }],
      },
      {
        id: 'current',
        date: '2026-12-06T10:00:00.000Z',
        finishedAt: null,
        entries: [{ exerciseId: ex.id, sets: [{ weight: 60, reps: 5 }] }],
      },
    ])
    expect(await lastPerformance(ex.id, db)).toEqual({
      date: '2026-11-20T10:00:00.000Z',
      sets: [{ weight: 55, reps: 5 }],
    })
    expect(await lastPerformance('never', db)).toBeUndefined()
  })
})

describe('exercises', () => {
  it('rename, change pattern', async () => {
    const ex = await createExercise(' Zhyby ', 4, db)
    expect(ex.name).toBe('Zhyby')
    await renameExercise(ex.id, 'Zhyby nadhmatom', db)
    await changeExercisePattern(ex.id, 3, db)
    expect(await db.exercises.get(ex.id)).toMatchObject({ name: 'Zhyby nadhmatom', patternId: 3 })
  })

  it('can delete only an exercise without history', async () => {
    const used = await createExercise('Used', 1, db)
    const unused = await createExercise('Unused', 1, db)
    const w = await startWorkout([], undefined, db)
    await addEntry(w.id, used.id, db)
    expect(await deleteExercise(used.id, db)).toBe(false)
    expect(await deleteExercise(unused.id, db)).toBe(true)
    expect(await db.exercises.count()).toBe(1)
  })

  it('sorts by most recently used', async () => {
    const a = await createExercise('A', 1, db)
    const b = await createExercise('B', 1, db)
    const c = await createExercise('C', 1, db)
    await db.workouts.bulkAdd([
      {
        id: '1',
        date: '2026-11-01T00:00:00Z',
        finishedAt: '2026-11-01T01:00:00Z',
        entries: [{ exerciseId: a.id, sets: [] }],
      },
      {
        id: '2',
        date: '2026-11-05T00:00:00Z',
        finishedAt: '2026-11-05T01:00:00Z',
        entries: [{ exerciseId: b.id, sets: [] }],
      },
    ])
    const sorted = sortByRecentUse([a, b, c], await lastUsedMap(db))
    expect(sorted.map((e) => e.name)).toEqual(['B', 'A', 'C'])
  })
})

describe('templates', () => {
  it('suggests the next free "Tréning X" name', async () => {
    const { nextTemplateName } = await import('./templates')
    expect(nextTemplateName([])).toBe('Tréning A')
    expect(nextTemplateName(['Tréning A', ' tréning b ', 'Tréning C', 'Fitko'])).toBe('Tréning D')
  })

  it('save, start from template with planned values, order by recent use', async () => {
    const {
      saveTemplate,
      startFromTemplate,
      templatesByRecentUse,
      reorderTemplates,
      itemsFromWorkout,
      duplicateTemplate,
    } = await import('./templates')
    const bench = await createExercise('Bench', 1, db)
    const a = await saveTemplate(
      {
        name: ' Fitko A ',
        items: [
          {
            exerciseId: bench.id,
            sets: [
              { weight: 60, reps: 8 },
              { weight: null, reps: 8 },
            ],
          },
        ],
      },
      db,
    )
    expect(a.name).toBe('Fitko A')
    const b = await saveTemplate({ name: 'B', items: [] }, db)
    await db.templates.update(b.id, { createdAt: '2020-01-01T00:00:00.000Z' })
    const { workout, drafts } = await startFromTemplate(a, db)
    expect(workout.templateId).toBe(a.id)
    expect(workout.entries).toEqual([{ exerciseId: bench.id, sets: [] }])
    expect(drafts).toEqual([[{ weight: '60', reps: '8' }, { reps: '8' }]])
    expect((await templatesByRecentUse(db)).map((t) => t.id)).toEqual([a.id, b.id])
    await reorderTemplates([b.id, a.id], db)
    expect((await templatesByRecentUse(db)).map((t) => t.id)).toEqual([b.id, a.id])
    // Editing keeps the place; a new template goes on top.
    await saveTemplate({ id: a.id, name: 'Fitko A', items: [] }, db)
    expect((await db.templates.get(a.id))?.order).toBe(1)
    const c = await saveTemplate({ name: 'C', items: [] }, db)
    expect((await templatesByRecentUse(db)).map((t) => t.id)).toEqual([c.id, b.id, a.id])
    await db.templates.delete(c.id)
    const copy = await duplicateTemplate(a.id, db)
    expect(copy?.name).toBe('Fitko A (kópia)')
    expect(
      itemsFromWorkout({
        ...workout,
        entries: [{ exerciseId: bench.id, sets: [{ weight: 62.5, reps: 6 }] }],
      }),
    ).toEqual([{ exerciseId: bench.id, sets: [{ weight: 62.5, reps: 6 }] }])
  })
})
