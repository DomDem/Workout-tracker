import Dexie, { type EntityTable } from 'dexie'

import type { Exercise, Template, Workout, WorkoutPhoto } from './types'

export class WorkoutDatabase extends Dexie {
  exercises!: EntityTable<Exercise, 'id'>
  workouts!: EntityTable<Workout, 'id'>
  templates!: EntityTable<Template, 'id'>
  photos!: EntityTable<WorkoutPhoto, 'workoutId'>

  constructor(name = 'workout-tracker') {
    super(name)

    // Schema history. NEVER edit an existing version – add a new one with an upgrade
    // function, so data already stored on the phone is migrated, not lost.
    this.version(1).stores({
      exercises: 'id, name, patternId',
      workouts: 'id, date',
      templates: 'id, name',
    })

    // v2: templates store planned sets ({ weight, reps }[]) instead of a set count,
    // and get createdAt for ordering.
    this.version(2)
      .stores({})
      .upgrade(async (tx) => {
        const now = new Date().toISOString()
        await tx
          .table('templates')
          .toCollection()
          .modify((t: Record<string, unknown>) => {
            const items = (t.items as Array<{ exerciseId: string; setCount?: number }>) ?? []
            t.items = items.map((i) => ({
              exerciseId: i.exerciseId,
              sets: Array.from({ length: Math.max(1, i.setCount ?? 1) }, () => ({
                weight: null,
                reps: null,
              })),
            }))
            t.createdAt ??= now
          })
      })

    // v3: one optional photo per workout, in its own table so lists of workouts stay light.
    this.version(3).stores({ photos: 'workoutId' })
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
