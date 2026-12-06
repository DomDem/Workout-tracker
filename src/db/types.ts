// Data model – see "Dátový model" in SPEC.md.

/** Movement pattern id, 1–9 (see PATTERNS). */
export type PatternId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export interface Exercise {
  id: string
  name: string
  patternId: PatternId
  /** ISO 8601 timestamp. */
  createdAt: string
}

export interface WorkoutSet {
  /** kg; for bodyweight exercises this is ADDED weight (vest), 0 = bodyweight only. */
  weight: number
  reps: number
}

export interface WorkoutEntry {
  exerciseId: string
  note?: string
  sets: WorkoutSet[]
}

export interface Workout {
  id: string
  /** Start date and time, ISO 8601. */
  date: string
  /** Set when the workout was started from a saved template (informational only). */
  templateId?: string
  /** ISO 8601; null = workout in progress. */
  finishedAt: string | null
  /** In the order they were added. */
  entries: WorkoutEntry[]
}

export interface TemplateItem {
  exerciseId: string
  setCount: number
}

/** "Uložený tréning". */
export interface Template {
  id: string
  name: string
  items: TemplateItem[]
}
