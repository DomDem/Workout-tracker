// Data model – see "Dátový model" in SPEC.md.

/** Movement pattern id, 1–9 (see PATTERNS). */
export type PatternId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export interface Exercise {
  id: string
  name: string
  patternId: PatternId
  /** Key of the exercise's pixel-art image (src/art/exercises.ts); none = pattern image. */
  icon?: string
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

/** Planned set in a saved workout. null = not set (filled from last time when started). */
export interface TemplateSet {
  weight: number | null
  reps: number | null
}

export interface TemplateItem {
  exerciseId: string
  sets: TemplateSet[]
}

/** "Uložený tréning" (routine), built on the Tréning screen or saved from a workout. */
export interface Template {
  id: string
  name: string
  /** Exercises in order, each with its planned sets. */
  items: TemplateItem[]
  /** ISO 8601. */
  createdAt: string
}
