import type { PatternId } from './types'

export interface Pattern {
  id: PatternId
  name: string
}

/** Fixed list of movement patterns (SPEC.md, "Pohybové vzory"). */
export const PATTERNS: readonly Pattern[] = [
  { id: 1, name: 'Tlak horizontálny' },
  { id: 2, name: 'Tlak vertikálny' },
  { id: 3, name: 'Ťah horizontálny' },
  { id: 4, name: 'Ťah vertikálny' },
  { id: 5, name: 'Nohy – koleno' },
  { id: 6, name: 'Nohy – bedrá' },
  { id: 7, name: 'Ramená – upažovanie' },
  { id: 8, name: 'Biceps' },
  { id: 9, name: 'Triceps' },
]

export function isPatternId(value: unknown): value is PatternId {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 9
}
