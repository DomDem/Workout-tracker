import { expect, it } from 'vitest'

import { summarize } from './achievements'
import type { Workout } from './types'

const w = (
  id: string,
  date: string,
  entries: Array<[string, Array<[number, number]>]>,
): Workout => ({
  id,
  date,
  finishedAt: new Date(Date.parse(date) + 50 * 60000).toISOString(),
  entries: entries.map(([exerciseId, sets]) => ({
    exerciseId,
    sets: sets.map(([weight, reps]) => ({ weight, reps })),
  })),
})

it('finds new weight and reps records, ignoring first-time exercises', () => {
  const old = w('1', '2026-12-01T10:00:00Z', [
    ['pullup', [[10, 6]]],
    ['dip', [[0, 12]]],
  ])
  const today = w('2', '2026-12-08T10:00:00Z', [
    [
      'pullup',
      [
        [12.5, 5],
        [10, 6],
      ],
    ],
    ['dip', [[0, 15]]],
    ['new', [[20, 8]]],
  ])
  const s = summarize(today, [old, today])
  expect(s).toMatchObject({ durationMin: 50, sets: 4, exercises: 3 })
  expect(s.records).toEqual([
    { exerciseId: 'pullup', kind: 'weight', set: { weight: 12.5, reps: 5 } },
    { exerciseId: 'dip', kind: 'weight', set: { weight: 0, reps: 15 } },
  ])
})
