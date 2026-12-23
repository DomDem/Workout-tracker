import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { beforeEach, expect, it, vi } from 'vitest'

import { createBackup } from './backup'
import { WorkoutDatabase, newId } from './db'
import { createExercise } from './exercises'
import {
  listSnapshots,
  restoreSnapshot,
  saveSnapshot,
  snapshotBeforeUpgrade,
  snapshotDb,
} from './snapshots'
import { addEntry, addSet, finishWorkout, startWorkout } from './workouts'

beforeEach(async () => {
  await snapshotDb.snapshots.clear()
})

async function seeded() {
  const db = new WorkoutDatabase(`test-${newId()}`)
  const ex = await createExercise('Zhyby', 4, db)
  const w = await startWorkout([], undefined, db)
  await addEntry(w.id, ex.id, db)
  await addSet(w.id, 0, { weight: 10, reps: 8 }, db)
  await finishWorkout(w.id, db)
  return db
}

it('keeps snapshots and restores one (after snapshotting the current state)', async () => {
  const db = await seeded()
  await saveSnapshot('daily', await createBackup(db), '0.7.0')
  const w = (await db.workouts.toArray())[0]
  await db.workouts.update(w.id, {
    entries: [{ ...w.entries[0], sets: [{ weight: 99, reps: 1 }] }],
  })
  const [snap] = await listSnapshots()
  await restoreSnapshot(snap.id!, '0.7.0', db)
  expect((await db.workouts.get(w.id))?.entries[0].sets).toEqual([{ weight: 10, reps: 8 }])
  const all = await listSnapshots()
  expect(all.map((s) => s.reason)).toEqual(['before-restore', 'daily'])
  await db.delete()
})

it('skips empty data and keeps at most 10 snapshots', async () => {
  const empty = new WorkoutDatabase(`test-${newId()}`)
  await saveSnapshot('daily', await createBackup(empty), '0.7.0')
  expect(await snapshotDb.snapshots.count()).toBe(0)
  const db = await seeded()
  for (let i = 0; i < 12; i++) await saveSnapshot('daily', await createBackup(db), '0.7.0')
  expect(await snapshotDb.snapshots.count()).toBe(10)
  await db.delete()
  await empty.delete()
})

it('copies an older-schema database before Dexie migrates it', async () => {
  const name = `test-${newId()}`
  const v1 = new Dexie(name)
  v1.version(1).stores({
    exercises: 'id, name, patternId',
    workouts: 'id, date',
    templates: 'id, name',
  })
  await v1
    .table('exercises')
    .add({ id: 'e1', name: 'Bench', patternId: 1, createdAt: '2026-12-01T00:00:00Z' })
  await v1
    .table('templates')
    .add({ id: 't1', name: 'A', items: [{ exerciseId: 'e1', setCount: 3 }] })
  v1.close()
  expect(await snapshotBeforeUpgrade('0.7.0', name, 2)).toBe(true)
  const [snap] = await listSnapshots()
  expect(snap.reason).toBe('before-upgrade')
  expect(snap.data.version).toBe(1)
  // Restorable: a v1 backup is converted on import.
  const db = new WorkoutDatabase(`test-${newId()}`)
  await restoreSnapshot(snap.id!, '0.7.0', db)
  expect((await db.templates.get('t1'))?.items[0].sets).toHaveLength(3)
  // Up-to-date schema: nothing to do.
  expect(await snapshotBeforeUpgrade('0.7.0', name, 1)).toBe(false)
  await db.delete()
  await Dexie.delete(name)
})

it('backup reminder: a week after the first workout, then 14 days after the last export', async () => {
  const { backupReminderDue, markExported } = await import('./snapshots')
  const store = new Map<string, string>()
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(),
    key: () => null,
    length: 0,
  } as Storage
  const day = 86400000
  const now = Date.parse('2026-12-22T12:00:00Z')
  const iso = (d: number) => new Date(now - d * day).toISOString()
  expect(backupReminderDue(iso(2), iso(1), now)).toBe(false)
  expect(backupReminderDue(iso(8), iso(1), now)).toBe(true)
  vi.useFakeTimers({ now, toFake: ['Date'] }) // markExported stamps the current time
  markExported()
  vi.useRealTimers()
  expect(backupReminderDue(iso(8), iso(1), now + 15 * day)).toBe(false) // nothing new since export
  expect(backupReminderDue(iso(8), new Date(now + 1 * day).toISOString(), now + 15 * day)).toBe(
    true,
  )
})
