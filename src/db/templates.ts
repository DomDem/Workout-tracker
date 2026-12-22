import { db, newId, type WorkoutDatabase } from './db'
import type { Template, TemplateItem, Workout } from './types'
import { startWorkout } from './workouts'

export async function saveTemplate(
  data: { id?: string; name: string; items: TemplateItem[] },
  database: WorkoutDatabase = db,
): Promise<Template> {
  const existing = data.id ? await database.templates.get(data.id) : undefined
  const template: Template = {
    id: existing?.id ?? newId(),
    name: data.name.trim(),
    items: data.items,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  }
  await database.templates.put(template)
  return template
}

export async function deleteTemplate(id: string, database: WorkoutDatabase = db) {
  await database.templates.delete(id)
}

export async function duplicateTemplate(id: string, database: WorkoutDatabase = db) {
  const t = await database.templates.get(id)
  if (!t) return undefined
  return saveTemplate({ name: `${t.name} (kópia)`, items: structuredClone(t.items) }, database)
}

/** Template items from a finished workout: same exercises, sets as performed. */
export function itemsFromWorkout(workout: Workout): TemplateItem[] {
  return workout.entries
    .filter((e) => e.sets.length > 0)
    .map((e) => ({
      exerciseId: e.exerciseId,
      sets: e.sets.map((s) => ({ weight: s.weight, reps: s.reps })),
      ...(e.supersetId ? { supersetId: e.supersetId } : {}),
    }))
}

/** templateId → ISO date of the last workout started from it. */
export async function templateLastUsed(
  database: WorkoutDatabase = db,
): Promise<Map<string, string>> {
  const map = new Map<string, string>()
  await database.workouts.each((w) => {
    if (!w.templateId || w.finishedAt === null) return
    const prev = map.get(w.templateId)
    if (!prev || prev < w.date) map.set(w.templateId, w.date)
  })
  return map
}

/**
 * Templates ordered for the Tréning screen: most recently used first,
 * never-used ones by newest created.
 */
export async function templatesByRecentUse(database: WorkoutDatabase = db): Promise<Template[]> {
  const [templates, workouts] = await Promise.all([
    database.templates.toArray(),
    database.workouts.toArray(),
  ])
  const lastUsed = new Map<string, string>()
  for (const w of workouts) {
    if (!w.templateId) continue
    const prev = lastUsed.get(w.templateId)
    if (!prev || prev < w.date) lastUsed.set(w.templateId, w.date)
  }
  const key = (t: Template) => lastUsed.get(t.id) ?? t.createdAt
  return templates.sort((a, b) => (key(a) < key(b) ? 1 : key(a) > key(b) ? -1 : 0))
}

/**
 * Draft rows for one template item: the planned values as text; a value left empty in the
 * template falls back to last time (pre-fill in the exercise card).
 */
export function draftRowsFor(item: TemplateItem) {
  return item.sets.map((s) => ({
    ...(s.weight !== null ? { weight: String(s.weight).replace('.', ',') } : {}),
    // A rep range ("6–8") is a target, not a value: reps then come from last time.
    ...(s.reps !== null && !s.repsMax ? { reps: String(s.reps) } : {}),
  }))
}

/** Starts a workout from a template. Returns the workout and its initial draft rows. */
export async function startFromTemplate(template: Template, database: WorkoutDatabase = db) {
  const workout = await startWorkout(
    template.items.map((i) => ({
      exerciseId: i.exerciseId,
      sets: [],
      ...(i.supersetId ? { supersetId: i.supersetId } : {}),
    })),
    template.id,
    database,
  )
  return { workout, drafts: template.items.map(draftRowsFor) }
}
