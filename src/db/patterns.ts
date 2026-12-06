import type { PatternId } from './types'

export interface Pattern {
  id: PatternId
  name: string
  /** Short label for the compact checklist. */
  short: string
}

/** Fixed list of movement patterns (SPEC.md, "Pohybové vzory"). */
export const PATTERNS: readonly Pattern[] = [
  { id: 1, name: 'Tlak horizontálny', short: 'Tlak hor.' },
  { id: 2, name: 'Tlak vertikálny', short: 'Tlak vert.' },
  { id: 3, name: 'Ťah horizontálny', short: 'Ťah hor.' },
  { id: 4, name: 'Ťah vertikálny', short: 'Ťah vert.' },
  { id: 5, name: 'Nohy – koleno', short: 'Koleno' },
  { id: 6, name: 'Nohy – bedrá', short: 'Bedrá' },
  { id: 7, name: 'Ramená – upažovanie', short: 'Upažovanie' },
  { id: 8, name: 'Biceps', short: 'Biceps' },
  { id: 9, name: 'Triceps', short: 'Triceps' },
]

export function isPatternId(value: unknown): value is PatternId {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 9
}

export function patternById(id: PatternId): Pattern {
  return PATTERNS[id - 1]
}
