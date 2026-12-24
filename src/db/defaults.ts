import { db, newId, type WorkoutDatabase } from './db'
import type { Exercise, PatternId, Template, TemplateItem, TemplateSet } from './types'

interface DefaultExercise {
  /** Stable key of the default exercise (links it to the default templates; not displayed). */
  icon: string
  name: string
  patternId: PatternId
  /** Names used by older app versions (renamed if the user kept them). */
  formerNames?: string[]
  /** One arm at a time ("Jednou rukou"). */
  unilateral?: boolean
}

/** Pre-made exercises (SPEC „Predvolené cviky“), */
export const DEFAULT_EXERCISES: readonly DefaultExercise[] = [
  { icon: 'weighted-dip', name: 'Dipy', patternId: 1, formerNames: ['Weighted dip'] },
  { icon: 'deficit-pushup', name: 'Deficitné kľuky', patternId: 1 },
  { icon: 'pike-pushup', name: 'Pike kľuky', patternId: 2, formerNames: ['Pike push-up'] },
  { icon: 'ring-row', name: 'Príťahy na kruhoch, úzky úchop', patternId: 3 },
  { icon: 'weighted-pullup', name: 'Zhyby', patternId: 4, formerNames: ['Weighted pull-up'] },
  {
    icon: 'walking-lunges',
    name: 'Výpady v chôdzi',
    patternId: 5,
    formerNames: ['Walking lunges'],
  },
  {
    icon: 'split-squat',
    name: 'Výpady na mieste (split squat)',
    patternId: 5,
    formerNames: ['Split squat'],
  },
  {
    icon: 'bulgarian-split-squat',
    name: 'Bulharské drepy',
    patternId: 5,
    formerNames: ['Bulgarian split squat'],
  },
  { icon: 'sissy-squat', name: 'Sissy drepy', patternId: 5 },
  { icon: 'ring-lateral-raise', name: 'Bočné zdvihy na kruhoch → upright rows', patternId: 7 },
  {
    icon: 'pelican-curl',
    name: 'Pelican curl',
    patternId: 8,
    formerNames: ['Pelican curl (incline bench curl)'],
  },
  {
    icon: 'ring-curl',
    name: 'Bicepsový zdvih na kruhoch',
    patternId: 8,
    formerNames: ['Ring biceps curl'],
  },
  {
    icon: 'pinned-chinup',
    name: 'Zhyby podhmatom – horná polovica',
    patternId: 8,
    formerNames: ['Pinned chin-up'],
  },
  {
    icon: 'ring-skullcrusher',
    name: 'Skull crusher na kruhoch',
    patternId: 9,
    formerNames: ['Ring skull crusher'],
  },
  { icon: 'jm-press', name: 'JM press', patternId: 9, formerNames: ['JM press (triceps push-up)'] },
  { icon: 'bench-dip', name: 'Bench dip', patternId: 9 },
  // Gym (Tréning C)
  { icon: 'leg-extension', name: 'Predkopávanie na stroji', patternId: 5 },
  { icon: 'leg-curl', name: 'Zakopávanie na stroji', patternId: 6 },
  { icon: 'bench-press', name: 'Bench press', patternId: 1 },
  { icon: 'single-arm-pulldown', name: 'Sťahovanie hornej kladky', patternId: 4, unilateral: true },
  {
    icon: 'single-arm-cable-fly',
    name: 'Rozpažovanie na kladke zdola nahor',
    patternId: 1,
    unilateral: true,
  },
  { icon: 'cable-row', name: 'Veslovanie na kladke', patternId: 3 },
  { icon: 'dumbbell-lateral-raise', name: 'Upažovanie s jednoručkami', patternId: 7 },
  { icon: 'triceps-pushdown', name: 'Tricepsové sťahovanie kladky', patternId: 9 },
  { icon: 'bayesian-curl', name: 'Bayesian curl', patternId: 8, unilateral: true },
]

/** Exercises first added in seed version 2. */
const NEW_IN_V2 = ['deficit-pushup', 'ring-row', 'sissy-squat', 'ring-lateral-raise']
/** Exercises first added in seed version 3 (gym, Tréning C). */
const NEW_IN_V3 = [
  'leg-extension',
  'leg-curl',
  'bench-press',
  'single-arm-pulldown',
  'single-arm-cable-fly',
  'cable-row',
  'dumbbell-lateral-raise',
  'triceps-pushdown',
  'bayesian-curl',
]

type PlanItem = {
  icon: string
  sets: number
  reps?: number
  repsMax?: number
  note?: string
  /** Items with the same letter form one superset. */
  superset?: string
}

/** The user's training plans (SPEC „Predvolené tréningy“); seed = the step that adds it. */
export const DEFAULT_PLANS: ReadonlyArray<{ name: string; seed: 2 | 3; items: PlanItem[] }> = [
  {
    name: 'Tréning A',
    seed: 2,
    items: [
      {
        icon: 'walking-lunges',
        sets: 2,
        reps: 30,
        repsMax: 40,
        note: 'so záťažou, kroky · do zlyhania · pauza 3–4 min',
      },
      { icon: 'weighted-dip', sets: 2, reps: 6, repsMax: 8, note: 'so záťažou · dorovnanie' },
      { icon: 'weighted-pullup', sets: 2, reps: 6, repsMax: 8, note: 'dorovnanie' },
      { icon: 'pike-pushup', sets: 2, reps: 6, repsMax: 10, note: 'dorovnanie' },
      { icon: 'ring-row', sets: 2, reps: 10, repsMax: 12, note: 'výdrž hore · dorovnanie' },
      { icon: 'ring-lateral-raise', sets: 2, note: 'do zlyhania + čiastočné opakovania na konci' },
      { icon: 'pelican-curl', sets: 2, note: 'do vyčerpania', superset: 'a' },
      { icon: 'ring-curl', sets: 2, note: 'do vyčerpania', superset: 'a' },
      { icon: 'ring-skullcrusher', sets: 2, note: 'do vyčerpania', superset: 'b' },
      { icon: 'jm-press', sets: 2, note: 'do vyčerpania', superset: 'b' },
    ],
  },
  {
    name: 'Tréning B',
    seed: 2,
    items: [
      {
        icon: 'bulgarian-split-squat',
        sets: 2,
        reps: 8,
        repsMax: 12,
        note: 'vyvýšené, so záťažou, na nohu · do zlyhania',
      },
      { icon: 'sissy-squat', sets: 2, reps: 8, repsMax: 15, note: 'do zlyhania' },
      { icon: 'weighted-pullup', sets: 2, reps: 6, repsMax: 8, note: 'so záťažou · dorovnanie' },
      { icon: 'weighted-dip', sets: 2, reps: 6, repsMax: 8, note: 'dorovnanie' },
      { icon: 'pike-pushup', sets: 2, reps: 6, repsMax: 10, note: 'dorovnanie' },
      { icon: 'deficit-pushup', sets: 2, reps: 6, repsMax: 8, note: 'so záťažou · dorovnanie' },
      { icon: 'ring-lateral-raise', sets: 2, note: 'do zlyhania + čiastočné opakovania' },
      { icon: 'ring-curl', sets: 2, note: 'do vyčerpania', superset: 'a' },
      { icon: 'pinned-chinup', sets: 2, note: 'do vyčerpania', superset: 'a' },
      { icon: 'jm-press', sets: 2, note: 'so záťažou · do vyčerpania', superset: 'b' },
      { icon: 'bench-dip', sets: 2, note: 'do vyčerpania', superset: 'b' },
    ],
  },
  {
    name: 'Tréning C',
    seed: 3,
    items: [
      { icon: 'leg-extension', sets: 2 },
      { icon: 'leg-curl', sets: 2 },
      { icon: 'bench-press', sets: 2 },
      { icon: 'single-arm-pulldown', sets: 2 },
      { icon: 'single-arm-cable-fly', sets: 2 },
      { icon: 'cable-row', sets: 2 },
      { icon: 'dumbbell-lateral-raise', sets: 2 },
      { icon: 'triceps-pushdown', sets: 2 },
      { icon: 'bayesian-curl', sets: 2 },
    ],
  },
]

const FLAG_V1 = 'workout-tracker:seeded-defaults-v1'
const FLAG_V2 = 'workout-tracker:seeded-defaults-v2'
const FLAG_V3 = 'workout-tracker:seeded-defaults-v3'
const FLAG_V4 = 'workout-tracker:seeded-defaults-v4'

export const normalizeName = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')

type Store = Pick<Storage, 'getItem' | 'setItem'>

/**
 * Seeds default exercises and plans, step by step, once per device:
 * v1 – default exercises (on a fresh device all of them);
 * v2 – Slovak names for v1 exercises the user didn't rename, the new exercises,
 *      and the plans „Tréning A“ and „Tréning B“ (if no template has that name);
 * v3 – gym exercises and the plan „Tréning C“;
 * v4 – one-arm exercises get the "Jednou rukou" tag, which replaces the note in Tréning C.
 * Anything the user deletes later doesn't come back.
 */
export async function seedDefaults(
  database: WorkoutDatabase = db,
  storage: Store = localStorage,
): Promise<{ added: number; renamed: number; plans: number }> {
  const result = { added: 0, renamed: 0, plans: 0 }
  if (!storage.getItem(FLAG_V1)) {
    result.added += await addMissing(database, DEFAULT_EXERCISES)
    storage.setItem(FLAG_V1, '1')
  }
  if (!storage.getItem(FLAG_V2)) {
    await database.transaction('rw', database.exercises, database.templates, async () => {
      result.renamed += await renameFormer(database)
      result.added += await addMissing(
        database,
        DEFAULT_EXERCISES.filter((d) => NEW_IN_V2.includes(d.icon)),
      )
      result.plans += await addPlans(database, 2)
    })
    storage.setItem(FLAG_V2, '1')
  }
  if (!storage.getItem(FLAG_V3)) {
    await database.transaction('rw', database.exercises, database.templates, async () => {
      result.added += await addMissing(
        database,
        DEFAULT_EXERCISES.filter((d) => NEW_IN_V3.includes(d.icon)),
      )
      result.plans += await addPlans(database, 3)
    })
    storage.setItem(FLAG_V3, '1')
  }
  if (!storage.getItem(FLAG_V4)) {
    await database.transaction('rw', database.exercises, database.templates, () =>
      markUnilateral(database),
    )
    storage.setItem(FLAG_V4, '1')
  }
  return result
}

async function addMissing(database: WorkoutDatabase, defaults: readonly DefaultExercise[]) {
  const all = await database.exercises.toArray()
  const names = new Set(all.map((e) => normalizeName(e.name)))
  const icons = new Set(all.map((e) => e.icon).filter(Boolean))
  const now = new Date().toISOString()
  const toAdd: Exercise[] = defaults
    .filter(
      (d) =>
        !icons.has(d.icon) &&
        ![d.name, ...(d.formerNames ?? [])].some((n) => names.has(normalizeName(n))),
    )
    .map((d) => ({
      id: newId(),
      name: d.name,
      patternId: d.patternId,
      icon: d.icon,
      ...(d.unilateral ? { unilateral: true } : {}),
      createdAt: now,
    }))
  await database.exercises.bulkAdd(toAdd)
  return toAdd.length
}

/** Seed v4: tag the default one-arm exercises; drop the "jednou rukou" note the tag replaces. */
async function markUnilateral(database: WorkoutDatabase) {
  const icons = new Set(DEFAULT_EXERCISES.filter((d) => d.unilateral).map((d) => d.icon))
  const ids = new Set<string>()
  for (const e of await database.exercises.toArray()) {
    if (e.icon && icons.has(e.icon)) {
      ids.add(e.id)
      if (!e.unilateral) await database.exercises.update(e.id, { unilateral: true })
    }
  }
  await database.templates.toCollection().modify((t: Template) => {
    for (const item of t.items) {
      if (ids.has(item.exerciseId) && item.note === 'jednou rukou') delete item.note
    }
  })
}

async function renameFormer(database: WorkoutDatabase) {
  let n = 0
  for (const e of await database.exercises.toArray()) {
    const d = DEFAULT_EXERCISES.find((x) => x.icon === e.icon)
    if (d?.formerNames?.includes(e.name)) {
      await database.exercises.update(e.id, { name: d.name })
      n++
    }
  }
  return n
}

async function addPlans(database: WorkoutDatabase, seed: 2 | 3) {
  const exercises = await database.exercises.toArray()
  const byIcon = new Map(exercises.filter((e) => e.icon).map((e) => [e.icon!, e.id]))
  // A user's own exercise with the default's name (not added by addMissing) is used instead.
  const byName = new Map(exercises.map((e) => [normalizeName(e.name), e.id]))
  const exerciseFor = (icon: string) => {
    const d = DEFAULT_EXERCISES.find((x) => x.icon === icon)
    return byIcon.get(icon) ?? (d && byName.get(normalizeName(d.name)))
  }
  const existing = new Set((await database.templates.toArray()).map((t) => normalizeName(t.name)))
  let n = 0
  for (const [i, plan] of DEFAULT_PLANS.filter((p) => p.seed === seed).entries()) {
    if (existing.has(normalizeName(plan.name))) continue
    const supersetIds = new Map<string, string>()
    const items: TemplateItem[] = []
    for (const p of plan.items) {
      const exerciseId = exerciseFor(p.icon)
      if (!exerciseId) continue
      const set: TemplateSet = { weight: null, reps: p.reps ?? null }
      if (p.repsMax) set.repsMax = p.repsMax
      const item: TemplateItem = {
        exerciseId,
        sets: Array.from({ length: p.sets }, () => ({ ...set })),
      }
      if (p.note) item.note = p.note
      if (p.superset) {
        if (!supersetIds.has(p.superset)) supersetIds.set(p.superset, newId())
        item.supersetId = supersetIds.get(p.superset)
      }
      items.push(item)
    }
    const template: Template = {
      id: newId(),
      name: plan.name,
      items,
      // A before B in "recently used" order.
      createdAt: new Date(Date.now() - i * 1000).toISOString(),
    }
    await database.templates.add(template)
    n++
  }
  return n
}
