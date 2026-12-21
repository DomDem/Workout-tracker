import { db, type WorkoutDatabase } from './db'
import { isPatternId } from './patterns'
import type {
  Exercise,
  Template,
  TemplateItem,
  TemplateSet,
  Workout,
  WorkoutEntry,
  WorkoutSet,
} from './types'

export const BACKUP_FORMAT = 'workout-tracker-backup'
/** v2: template items hold planned sets instead of setCount (v1 files are converted). */
export const BACKUP_VERSION = 2

export interface Backup {
  format: typeof BACKUP_FORMAT
  version: number
  exportedAt: string
  exercises: Exercise[]
  workouts: Workout[]
  templates: Template[]
}

export interface BackupCounts {
  exercises: number
  workouts: number
  templates: number
}

/** Thrown when an imported file is not a valid backup. Message is user-facing (Slovak). */
export class BackupError extends Error {
  override name = 'BackupError'
}

export async function createBackup(database: WorkoutDatabase = db): Promise<Backup> {
  return database.transaction(
    'r',
    database.exercises,
    database.workouts,
    database.templates,
    async () => ({
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      exercises: await database.exercises.toArray(),
      workouts: await database.workouts.orderBy('date').toArray(),
      templates: await database.templates.toArray(),
    }),
  )
}

export function backupFileName(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `trening-zaloha-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`
}

/** Replaces ALL data with the backup's content, atomically. */
export async function restoreBackup(
  backup: Backup,
  database: WorkoutDatabase = db,
): Promise<BackupCounts> {
  await database.transaction(
    'rw',
    database.exercises,
    database.workouts,
    database.templates,
    async () => {
      await Promise.all([
        database.exercises.clear(),
        database.workouts.clear(),
        database.templates.clear(),
      ])
      await database.exercises.bulkAdd(backup.exercises)
      await database.workouts.bulkAdd(backup.workouts)
      await database.templates.bulkAdd(backup.templates)
    },
  )
  return countsOf(backup)
}

export function countsOf(backup: Pick<Backup, keyof BackupCounts>): BackupCounts {
  return {
    exercises: backup.exercises.length,
    workouts: backup.workouts.length,
    templates: backup.templates.length,
  }
}

// ---------------------------------------------------------------------------
// Validation – an import must never put inconsistent data into the database.

/** Parses and validates backup JSON. Throws BackupError with a user-facing message. */
export function parseBackup(json: string): Backup {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    throw new BackupError('Súbor nie je platný JSON.')
  }

  if (!isObject(raw) || raw.format !== BACKUP_FORMAT) {
    throw new BackupError('Súbor nie je záloha z tejto appky.')
  }
  if (!Number.isInteger(raw.version) || (raw.version as number) < 1) {
    throw new BackupError('Záloha má neplatnú verziu.')
  }
  if ((raw.version as number) > BACKUP_VERSION) {
    throw new BackupError('Záloha je z novšej verzie appky. Najprv appku aktualizuj.')
  }

  const exercises = list(raw.exercises, 'exercises', parseExercise)
  const workouts = list(raw.workouts, 'workouts', parseWorkout)
  const fileVersion = raw.version as number
  const templates = list(raw.templates, 'templates', (v, at) => parseTemplate(v, at, fileVersion))

  const exerciseIds = new Set(exercises.map((e) => e.id))
  assertUnique(exerciseIds.size, exercises.length, 'cvikov')
  assertUnique(new Set(workouts.map((w) => w.id)).size, workouts.length, 'tréningov')
  assertUnique(new Set(templates.map((t) => t.id)).size, templates.length, 'uložených tréningov')

  const templateIds = new Set(templates.map((t) => t.id))
  for (const w of workouts) {
    for (const entry of w.entries) {
      if (!exerciseIds.has(entry.exerciseId)) {
        throw new BackupError(`Tréning ${w.id} odkazuje na neexistujúci cvik.`)
      }
    }
    // templateId is informational only; drop it if the template no longer exists.
    if (w.templateId !== undefined && !templateIds.has(w.templateId)) delete w.templateId
  }
  for (const t of templates) {
    for (const item of t.items) {
      if (!exerciseIds.has(item.exerciseId)) {
        throw new BackupError(`Uložený tréning ${t.id} odkazuje na neexistujúci cvik.`)
      }
    }
  }

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: str(raw.exportedAt, 'exportedAt'),
    exercises,
    workouts,
    templates,
  }
}

function parseExercise(v: unknown, at: string): Exercise {
  const o = obj(v, at)
  if (!isPatternId(o.patternId)) throw invalid(`${at}.patternId`)
  const exercise: Exercise = {
    id: str(o.id, `${at}.id`),
    name: str(o.name, `${at}.name`),
    patternId: o.patternId,
    createdAt: isoDate(o.createdAt, `${at}.createdAt`),
  }
  if (o.icon != null) exercise.icon = str(o.icon, `${at}.icon`)
  return exercise
}

function parseWorkout(v: unknown, at: string): Workout {
  const o = obj(v, at)
  const workout: Workout = {
    id: str(o.id, `${at}.id`),
    date: isoDate(o.date, `${at}.date`),
    finishedAt: o.finishedAt == null ? null : isoDate(o.finishedAt, `${at}.finishedAt`),
    entries: list(o.entries, `${at}.entries`, parseEntry),
  }
  if (o.templateId != null) workout.templateId = str(o.templateId, `${at}.templateId`)
  return workout
}

function parseEntry(v: unknown, at: string): WorkoutEntry {
  const o = obj(v, at)
  const entry: WorkoutEntry = {
    exerciseId: str(o.exerciseId, `${at}.exerciseId`),
    sets: list(o.sets, `${at}.sets`, parseSet),
  }
  if (o.note != null && o.note !== '') entry.note = text(o.note, `${at}.note`)
  if (o.supersetId != null) entry.supersetId = str(o.supersetId, `${at}.supersetId`)
  return entry
}

function parseSet(v: unknown, at: string): WorkoutSet {
  const o = obj(v, at)
  if (typeof o.weight !== 'number' || !Number.isFinite(o.weight) || o.weight < 0) {
    throw invalid(`${at}.weight`)
  }
  if (!Number.isInteger(o.reps) || (o.reps as number) < 0) throw invalid(`${at}.reps`)
  return { weight: o.weight, reps: o.reps as number }
}

function parseTemplate(v: unknown, at: string, fileVersion: number): Template {
  const o = obj(v, at)
  return {
    id: str(o.id, `${at}.id`),
    name: str(o.name, `${at}.name`),
    items: list(o.items, `${at}.items`, (item, itemAt) =>
      fileVersion < 2 ? parseTemplateItemV1(item, itemAt) : parseTemplateItem(item, itemAt),
    ),
    createdAt:
      o.createdAt == null ? new Date().toISOString() : isoDate(o.createdAt, `${at}.createdAt`),
  }
}

function parseTemplateItem(v: unknown, at: string): TemplateItem {
  const o = obj(v, at)
  const sets = list(o.sets, `${at}.sets`, parseTemplateSet)
  if (sets.length === 0) throw invalid(`${at}.sets`)
  const item: TemplateItem = { exerciseId: str(o.exerciseId, `${at}.exerciseId`), sets }
  if (o.note != null && o.note !== '') item.note = text(o.note, `${at}.note`)
  if (o.supersetId != null) item.supersetId = str(o.supersetId, `${at}.supersetId`)
  return item
}

function parseTemplateSet(v: unknown, at: string): TemplateSet {
  const o = obj(v, at)
  const weight = o.weight ?? null
  const reps = o.reps ?? null
  if (weight !== null && (typeof weight !== 'number' || !Number.isFinite(weight) || weight < 0)) {
    throw invalid(`${at}.weight`)
  }
  if (reps !== null && (!Number.isInteger(reps) || (reps as number) < 1))
    throw invalid(`${at}.reps`)
  const set: TemplateSet = { weight: weight as number | null, reps: reps as number | null }
  if (o.repsMax != null) {
    if (
      !Number.isInteger(o.repsMax) ||
      reps === null ||
      (o.repsMax as number) <= (reps as number)
    ) {
      throw invalid(`${at}.repsMax`)
    }
    set.repsMax = o.repsMax as number
  }
  return set
}

/** Backup format v1: { exerciseId, setCount }. */
function parseTemplateItemV1(v: unknown, at: string): TemplateItem {
  const o = obj(v, at)
  if (!Number.isInteger(o.setCount) || (o.setCount as number) < 1) throw invalid(`${at}.setCount`)
  return {
    exerciseId: str(o.exerciseId, `${at}.exerciseId`),
    sets: Array.from({ length: o.setCount as number }, () => ({ weight: null, reps: null })),
  }
}

// --- helpers ---------------------------------------------------------------

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function invalid(at: string): BackupError {
  return new BackupError(`Záloha je poškodená (neplatná hodnota: ${at}).`)
}

function obj(v: unknown, at: string): Record<string, unknown> {
  if (!isObject(v)) throw invalid(at)
  return v
}

function list<T>(v: unknown, at: string, parse: (item: unknown, at: string) => T): T[] {
  if (!Array.isArray(v)) throw invalid(at)
  return v.map((item, i) => parse(item, `${at}[${i}]`))
}

/** Non-empty string. */
function str(v: unknown, at: string): string {
  if (typeof v !== 'string' || v.trim() === '') throw invalid(at)
  return v
}

/** Any string (may be empty). */
function text(v: unknown, at: string): string {
  if (typeof v !== 'string') throw invalid(at)
  return v
}

function isoDate(v: unknown, at: string): string {
  if (typeof v !== 'string' || Number.isNaN(Date.parse(v))) throw invalid(at)
  return v
}

function assertUnique(unique: number, total: number, what: string): void {
  if (unique !== total) throw new BackupError(`Záloha obsahuje duplicitné ID ${what}.`)
}
