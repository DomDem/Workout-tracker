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
    ...(existing?.order !== undefined ? { order: existing.order } : {}),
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
 * Templates ordered for the Tréning screen. Once the user has arranged them (long press →
 * drag), their order holds and templates added since go on top, newest first. Until then:
 * most recently used first, never-used ones by newest created.
 */
export async function templatesByRecentUse(database: WorkoutDatabase = db): Promise<Template[]> {
  const [templates, workouts] = await Promise.all([
    database.templates.toArray(),
    database.workouts.toArray(),
  ])
  const newestFirst = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0)
  if (templates.some((t) => t.order !== undefined)) {
    return templates.sort((a, b) => {
      if (a.order === undefined || b.order === undefined || a.order === b.order) {
        if (a.order !== b.order) return a.order === undefined ? -1 : 1
        return newestFirst(a.createdAt, b.createdAt)
      }
      return a.order - b.order
    })
  }
  const lastUsed = new Map<string, string>()
  for (const w of workouts) {
    if (!w.templateId) continue
    const prev = lastUsed.get(w.templateId)
    if (!prev || prev < w.date) lastUsed.set(w.templateId, w.date)
  }
  const key = (t: Template) => lastUsed.get(t.id) ?? t.createdAt
  return templates.sort((a, b) => newestFirst(key(a), key(b)))
}

/** Saves the order the user arranged on the Tréning screen (ids top to bottom). */
export async function reorderTemplates(ids: string[], database: WorkoutDatabase = db) {
  await database.transaction('rw', database.templates, async () => {
    for (const [order, id] of ids.entries()) await database.templates.update(id, { order })
  })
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

/** "Tréning D" – the first letter not taken by a workout named "Tréning X". */
export function nextTemplateName(taken: string[]): string {
  const names = new Set(taken.map((n) => n.trim().toLocaleLowerCase('sk')))
  for (let c = 65; c <= 90; c++) {
    const name = `Tréning ${String.fromCharCode(c)}`
    if (!names.has(name.toLocaleLowerCase('sk'))) return name
  }
  return 'Nový tréning'
}
