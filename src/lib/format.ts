import type { WorkoutSet } from '../db/types'

/** 22.5 → "22,5" */
export function formatWeight(kg: number): string {
  return String(Math.round(kg * 1000) / 1000).replace('.', ',')
}

/** Accepts "22,5" or "22.5". Returns null when not a valid weight (≥ 0). */
export function parseWeight(text: string): number | null {
  const t = text.trim().replace(',', '.')
  if (t === '' || !/^\d*\.?\d*$/.test(t) || t === '.') return null
  const n = Number(t)
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 1000) / 1000 : null
}

/** Whole number ≥ 1, else null. */
export function parseReps(text: string): number | null {
  const t = text.trim()
  if (!/^\d+$/.test(t)) return null
  const n = Number(t)
  return n >= 1 ? n : null
}

/** "3. 12." (or "3. 12. 2025" when not this year). */
export function formatShortDate(iso: string, now = new Date()): string {
  const d = new Date(iso)
  const base = `${d.getDate()}. ${d.getMonth() + 1}.`
  return d.getFullYear() === now.getFullYear() ? base : `${base} ${d.getFullYear()}`
}

/**
 * "20 kg × 8, 8, 7" when the weight was the same for all sets,
 * "VV × 10, 9, 8" for bodyweight only, otherwise "20 × 8, 22,5 × 6".
 */
export function formatSets(sets: WorkoutSet[]): string {
  if (sets.length === 0) return ''
  const sameWeight = sets.every((s) => s.weight === sets[0].weight)
  if (sameWeight) {
    const w = sets[0].weight
    const label = w === 0 ? 'VV' : `${formatWeight(w)} kg`
    return `${label} × ${sets.map((s) => s.reps).join(', ')}`
  }
  return sets.map((s) => `${s.weight === 0 ? 'VV' : formatWeight(s.weight)} × ${s.reps}`).join(', ')
}

/** "Minule 20 kg × 8, 8, 7 · 3. 12." or "Prvýkrát". */
export function formatLastTime(last: { date: string; sets: WorkoutSet[] } | undefined, now?: Date) {
  if (!last || last.sets.length === 0) return 'Prvýkrát'
  return `Minule ${formatSets(last.sets)} · ${formatShortDate(last.date, now)}`
}

/** "60 kg × 8" or "VV × 12" */
export function formatSetShort(weight: number, reps: number): string {
  return `${weight === 0 ? 'VV' : `${formatWeight(weight)} kg`} × ${reps}`
}

/** "6–8" → { reps: 6, repsMax: 8 }, "8" → { reps: 8 }, "" → { reps: null }; invalid → null. */
export function parseRepsRange(text: string): { reps: number | null; repsMax?: number } | null {
  const t = text.trim()
  if (t === '') return { reps: null }
  const m = /^(\d+)\s*(?:[-–—/]|\s)\s*(\d+)$/.exec(t)
  if (m) {
    const a = Number(m[1])
    const b = Number(m[2])
    if (a < 1 || b <= a) return null
    return { reps: a, repsMax: b }
  }
  const single = parseReps(t)
  return single === null ? null : { reps: single }
}

/** { reps: 6, repsMax: 8 } → "6–8" */
export function formatRepsRange(set: { reps: number | null; repsMax?: number }): string {
  if (set.reps === null) return ''
  return set.repsMax ? `${set.reps}–${set.repsMax}` : String(set.reps)
}

/** "+2,5 kg" / "+2 opak." */
export function formatImprovement(i: { kind: 'weight' | 'reps'; delta: number }): string {
  return i.kind === 'weight' ? `+${formatWeight(i.delta)} kg` : `+${i.delta} opak.`
}
