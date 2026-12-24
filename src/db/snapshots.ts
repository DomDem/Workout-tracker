import Dexie, { type EntityTable } from 'dexie'

import { BACKUP_FORMAT, createBackup, parseBackup, restoreBackup, type Backup } from './backup'
import { db, type WorkoutDatabase } from './db'

/**
 * Automatic backups kept on the phone, in a SEPARATE database from the app data.
 * They protect against an app update or migration going wrong and against accidental
 * imports/deletes. They don't survive deleting the app from the home screen – for that,
 * the user exports a file (Settings → Exportovať dáta; the app reminds them).
 */
export type SnapshotReason =
  'daily' | 'update' | 'before-upgrade' | 'before-import' | 'before-restore'

export interface Snapshot {
  id?: number
  createdAt: string
  reason: SnapshotReason
  appVersion: string
  counts: { exercises: number; workouts: number; templates: number }
  data: Backup
}

class SnapshotDatabase extends Dexie {
  snapshots!: EntityTable<Snapshot, 'id'>
  constructor(name: string) {
    super(name)
    this.version(1).stores({ snapshots: '++id, createdAt' })
  }
}

export const snapshotDb = new SnapshotDatabase('workout-tracker-snapshots')

const KEEP = 10
const DAILY_MS = 20 * 60 * 60 * 1000
const VERSION_KEY = 'workout-tracker:last-app-version'

export async function saveSnapshot(
  reason: SnapshotReason,
  data: Backup,
  appVersion: string,
  sdb: SnapshotDatabase = snapshotDb,
): Promise<void> {
  // Nothing worth keeping in an empty database.
  if (data.workouts.length === 0 && data.templates.length === 0) return
  await sdb.snapshots.add({
    createdAt: new Date().toISOString(),
    reason,
    appVersion,
    counts: {
      exercises: data.exercises.length,
      workouts: data.workouts.length,
      templates: data.templates.length,
    },
    data,
  })
  const ids = (await sdb.snapshots.orderBy('createdAt').primaryKeys()) as number[]
  if (ids.length > KEEP) await sdb.snapshots.bulkDelete(ids.slice(0, ids.length - KEEP))
}

export async function listSnapshots(sdb: SnapshotDatabase = snapshotDb): Promise<Snapshot[]> {
  return sdb.snapshots.orderBy('createdAt').reverse().toArray()
}

/** Restores a snapshot (the current data is snapshotted first, so this can be undone). */
export async function restoreSnapshot(
  id: number,
  appVersion: string,
  database: WorkoutDatabase = db,
  sdb: SnapshotDatabase = snapshotDb,
): Promise<void> {
  const snap = await sdb.snapshots.get(id)
  if (!snap) throw new Error('Snapshot not found')
  await saveSnapshot(
    'before-restore',
    await createBackup(database, { photos: true }),
    appVersion,
    sdb,
  )
  await restoreBackup(parseBackup(JSON.stringify(snap.data)), database)
}

/**
 * Before Dexie opens (and migrates) the data, copy it as it is with plain IndexedDB.
 * Runs only when the stored schema is older than the app's. Never creates the database.
 */
export async function snapshotBeforeUpgrade(
  appVersion: string,
  name = 'workout-tracker',
  targetVersion = db.verno,
): Promise<boolean> {
  if (!('indexedDB' in globalThis) || !indexedDB.databases) return false
  const existing = (await indexedDB.databases()).find((d) => d.name === name)
  // Dexie stores version × 10.
  if (!existing?.version || existing.version / 10 >= targetVersion) return false

  const raw = await new Promise<IDBDatabase | null>((resolve) => {
    const req = indexedDB.open(name)
    req.onupgradeneeded = () => req.transaction?.abort()
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve(null)
  })
  if (!raw) return false
  try {
    const getAll = (store: string) =>
      new Promise<unknown[]>((resolve) => {
        if (!raw.objectStoreNames.contains(store)) return resolve([])
        const req = raw.transaction(store, 'readonly').objectStore(store).getAll()
        req.onsuccess = () => resolve(req.result as unknown[])
        req.onerror = () => resolve([])
      })
    const data = {
      format: BACKUP_FORMAT,
      // Schema v1 stored templates as { exerciseId, setCount } – backup format v1.
      version: Math.max(1, Math.min(Math.floor(existing.version / 10), 2)),
      exportedAt: new Date().toISOString(),
      exercises: await getAll('exercises'),
      workouts: await getAll('workouts'),
      templates: await getAll('templates'),
    } as unknown as Backup
    await saveSnapshot('before-upgrade', data, appVersion)
    return true
  } finally {
    raw.close()
  }
}

/** Daily snapshot, plus one whenever the app version changed since the last start. */
export async function autoSnapshot(appVersion: string): Promise<void> {
  const last = (await snapshotDb.snapshots.orderBy('createdAt').last())?.createdAt
  const updated = localStorage.getItem(VERSION_KEY) !== appVersion
  const due = !last || Date.now() - Date.parse(last) > DAILY_MS
  if (updated || due) {
    await saveSnapshot(updated ? 'update' : 'daily', await createBackup(), appVersion)
  }
  localStorage.setItem(VERSION_KEY, appVersion)
}

// --- Off-device backup (exported file) ------------------------------------------------

const EXPORT_KEY = 'workout-tracker:last-export'
const SNOOZE_KEY = 'workout-tracker:backup-reminder-snooze'

export const EXPORTED_EVENT = 'workout-tracker:exported'

export function markExported(): void {
  localStorage.setItem(EXPORT_KEY, new Date().toISOString())
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EXPORTED_EVENT))
}

export function lastExportAt(): string | null {
  return localStorage.getItem(EXPORT_KEY)
}

/** After a workout, offer a one-tap backup when the last exported file is older than this. */
const AFTER_WORKOUT_DAYS = 3

/** Offer "Zálohovať" on the workout summary: never exported, or not in the last few days. */
export function backupAfterWorkoutDue(exportedAt: string | null, now = Date.now()): boolean {
  return !exportedAt || now - Date.parse(exportedAt) >= AFTER_WORKOUT_DAYS * 86400000
}

export function snoozeBackupReminder(days = 3): void {
  localStorage.setItem(SNOOZE_KEY, new Date(Date.now() + days * 86400000).toISOString())
}

/**
 * Remind (gently) to export a file when finished workouts aren't in any exported file:
 * never exported → once the first workout is a week old; otherwise 14 days after the last
 * export, if there are new workouts since.
 */
export function backupReminderDue(
  firstFinishedAt: string | undefined,
  lastFinishedAt: string | undefined,
  now = Date.now(),
): boolean {
  if (!firstFinishedAt || !lastFinishedAt) return false
  const snooze = localStorage.getItem(SNOOZE_KEY)
  if (snooze && Date.parse(snooze) > now) return false
  const exported = lastExportAt()
  if (!exported) return now - Date.parse(firstFinishedAt) >= 7 * 86400000
  if (exported >= lastFinishedAt) return false
  return now - Date.parse(exported) >= 14 * 86400000
}
