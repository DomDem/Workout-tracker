import { db, newId, type WorkoutDatabase } from './db'
import type { Exercise, PatternId } from './types'

/** Pre-made exercises (SPEC „Predvolené cviky“), each with its own pixel-art image. */
export const DEFAULT_EXERCISES: ReadonlyArray<{
  name: string
  patternId: PatternId
  icon: string
}> = [
  { name: 'Weighted dip', patternId: 1, icon: 'weighted-dip' },
  { name: 'Pike push-up', patternId: 2, icon: 'pike-pushup' },
  { name: 'Weighted pull-up', patternId: 4, icon: 'weighted-pullup' },
  { name: 'Walking lunges', patternId: 5, icon: 'walking-lunges' },
  { name: 'Split squat', patternId: 5, icon: 'split-squat' },
  { name: 'Bulgarian split squat', patternId: 5, icon: 'bulgarian-split-squat' },
  { name: 'Pelican curl (incline bench curl)', patternId: 8, icon: 'pelican-curl' },
  { name: 'Ring biceps curl', patternId: 8, icon: 'ring-curl' },
  { name: 'Pinned chin-up', patternId: 8, icon: 'pinned-chinup' },
  { name: 'Ring skull crusher', patternId: 9, icon: 'ring-skullcrusher' },
  { name: 'JM press (triceps push-up)', patternId: 9, icon: 'jm-press' },
  { name: 'Bench dip', patternId: 9, icon: 'bench-dip' },
]

const SEED_FLAG = 'workout-tracker:seeded-defaults-v1'

const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

/**
 * Adds the default exercises that don't exist yet (matched by name). Runs once per device,
 * so an exercise the user deletes later doesn't come back.
 */
export async function seedDefaultExercises(
  database: WorkoutDatabase = db,
  storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage,
): Promise<number> {
  if (storage.getItem(SEED_FLAG)) return 0
  const added = await database.transaction('rw', database.exercises, async () => {
    const existing = new Set((await database.exercises.toArray()).map((e) => normalize(e.name)))
    const now = new Date().toISOString()
    const toAdd: Exercise[] = DEFAULT_EXERCISES.filter((d) => !existing.has(normalize(d.name))).map(
      (d) => ({ id: newId(), name: d.name, patternId: d.patternId, icon: d.icon, createdAt: now }),
    )
    await database.exercises.bulkAdd(toAdd)
    return toAdd.length
  })
  storage.setItem(SEED_FLAG, '1')
  return added
}
