import { describe, expect, it } from 'vitest'

import { computeRecords } from './records'
import type { Workout } from './types'

const w = (id: string, date: string, sets: Array<[number, number]>, finished = true): Workout => ({
  id,
  date,
  finishedAt: finished ? date : null,
  entries: [{ exerciseId: 'bench', sets: sets.map(([weight, reps]) => ({ weight, reps })) }],
})

describe('computeRecords', () => {
  const records = computeRecords([
    w('a', '2026-11-01T10:00:00Z', [
      [60, 8],
      [60, 10],
    ]),
    w('b', '2026-11-08T10:00:00Z', [
      [70, 5],
      [65, 6],
    ]),
    w('c', '2026-11-15T10:00:00Z', [[70, 6]]),
    w('live', '2026-12-01T10:00:00Z', [[100, 20]], false),
  ]).get('bench')!

  it('max weight: heaviest, ties broken by reps', () => {
    expect(records.maxWeight).toMatchObject({ weight: 70, reps: 6, workoutId: 'c' })
  })
  it('max reps', () => {
    expect(records.maxReps).toMatchObject({ weight: 60, reps: 10, workoutId: 'a' })
  })
  it('sessions newest first, ignores unfinished workouts', () => {
    expect(records.sessions.map((s) => s.workoutId)).toEqual(['c', 'b', 'a'])
  })
})
