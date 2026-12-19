import type { PatternId } from './types'

export interface Pattern {
  id: PatternId
  name: string
  /** Example exercises (SPEC table). */
  example: string
}

/** Fixed list of movement patterns (SPEC.md, "Pohybové vzory"). */
export const PATTERNS: readonly Pattern[] = [
  { id: 1, name: 'Horizontálny tlak', example: 'bench, kliky, dipy' },
  { id: 2, name: 'Vertikálny tlak', example: 'OHP, pike push-up' },
  { id: 3, name: 'Horizontálny ťah', example: 'veslovanie, ring rows' },
  { id: 4, name: 'Vertikálny ťah', example: 'zhyby, lat pulldown' },
  { id: 5, name: 'Nohy – koleno', example: 'drep, výpady' },
  { id: 6, name: 'Nohy – bedrá', example: 'mŕtvy ťah, RDL, hip thrust' },
  { id: 7, name: 'Ramená – upažovanie', example: 'upažovanie s jednoručkami' },
  { id: 8, name: 'Biceps', example: 'bicepsový zdvih' },
  { id: 9, name: 'Triceps', example: 'francúzsky tlak, extenzie' },
]

export function isPatternId(value: unknown): value is PatternId {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 9
}

export function patternById(id: PatternId): Pattern {
  return PATTERNS[id - 1]
}
