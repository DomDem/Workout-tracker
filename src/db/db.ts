import Dexie, { type EntityTable } from 'dexie'

import type { Exercise, Template, Workout } from './types'

export class WorkoutDatabase extends Dexie {
  exercises!: EntityTable<Exercise, 'id'>
  workouts!: EntityTable<Workout, 'id'>
  templates!: EntityTable<Template, 'id'>

  constructor(name = 'workout-tracker') {
    super(name)

    // Schema history. NEVER edit an existing version – add a new one with an upgrade
    // function, so data already stored on the phone is migrated, not lost.
    this.version(1).stores({
      exercises: 'id, name, patternId',
      workouts: 'id, date',
      templates: 'id, name',
    })
  }
}

export const db = new WorkoutDatabase()

export function newId(): string {
  return crypto.randomUUID()
}

/**
 * Ask the browser not to evict our data under storage pressure.
 * On iOS, home-screen apps get persistent storage; elsewhere this is best-effort.
 */
export async function requestPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist()
    }
  } catch {
    // Not supported – nothing to do.
  }
}
