// Data model – see "Dátový model" in SPEC.md.

/** Movement pattern id, 1–9 (see PATTERNS). */
export type PatternId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export interface Exercise {
  id: string
  name: string
  patternId: PatternId
  /** Key of a default exercise (src/db/defaults.ts); none = user-created. Not displayed. */
  icon?: string
  /** Done with one arm at a time ("Jednou rukou"); reps are per arm. */
  unilateral?: boolean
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
  /** Entries sharing an id are one superset (done back to back). */
  supersetId?: string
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

/** Photo taken after a workout (at most one per workout). Stored apart from the workout. */
export interface WorkoutPhoto {
  workoutId: string
  /** MIME type of data, "image/jpeg". */
  type: string
  /** Encoded image (resized on capture). ArrayBuffer, not Blob: safest across browsers. */
  data: ArrayBuffer
  /** ISO 8601. */
  createdAt: string
}

/** Planned set in a saved workout. null = not set (filled from last time when started). */
export interface TemplateSet {
  weight: number | null
  /** Target reps, or the bottom of a range (6 in "6–8"). */
  reps: number | null
  /** Top of a rep range ("6–8"); absent = single target. */
  repsMax?: number
}

export interface TemplateItem {
  exerciseId: string
  sets: TemplateSet[]
  /** Technique / plan note shown during the workout ("dorovnanie", "do zlyhania"…). */
  note?: string
  /** Items sharing an id are one superset. */
  supersetId?: string
}

/** "Uložený tréning" (routine), built on the Tréning screen or saved from a workout. */
export interface Template {
  id: string
  name: string
  /** Exercises in order, each with its planned sets. */
  items: TemplateItem[]
  /** ISO 8601. */
  createdAt: string
  /** Position on the Tréning screen set by the user (long press → drag); absent = never moved. */
  order?: number
}
