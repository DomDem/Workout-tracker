import { describe, expect, it } from 'vitest'

import { prefillFor } from './prefill'

const last = [
  { weight: 20, reps: 8 },
  { weight: 22.5, reps: 6 },
]

describe('prefillFor', () => {
  it('row N ← set N from last time', () => {
    expect(prefillFor(0, last, [])).toEqual({ weight: 20, reps: 8 })
    expect(prefillFor(1, last, [])).toEqual({ weight: 22.5, reps: 6 })
  })
  it('more rows than last time → last set', () => {
    expect(prefillFor(4, last, [])).toEqual({ weight: 22.5, reps: 6 })
  })
  it('first time: copies the row above, first row empty', () => {
    expect(prefillFor(0, undefined, [])).toEqual({})
    expect(prefillFor(1, [], [{ weight: 10, reps: 12 }])).toEqual({ weight: 10, reps: 12 })
  })
})
