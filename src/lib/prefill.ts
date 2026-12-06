import type { WorkoutSet } from '../db/types'

/**
 * Value pre-filled into row `rowIndex` (0-based, counting all rows of the exercise today):
 * set N from last time; if last time had fewer sets, its last set.
 * First time ever: copy the row above from today, otherwise empty.
 */
export function prefillFor(
  rowIndex: number,
  lastSets: WorkoutSet[] | undefined,
  rowsAbove: Array<Partial<WorkoutSet>>,
): Partial<WorkoutSet> {
  if (lastSets && lastSets.length > 0) {
    return { ...lastSets[Math.min(rowIndex, lastSets.length - 1)] }
  }
  return rowIndex > 0 ? { ...rowsAbove[rowIndex - 1] } : {}
}
