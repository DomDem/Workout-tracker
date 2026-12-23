import { describe, expect, it } from 'vitest'

import { formatStopwatch } from './useRest'

describe('formatStopwatch', () => {
  it.each([
    [0, '0:00'],
    [-500, '0:00'],
    [999, '0:00'],
    [7_000, '0:07'],
    [102_000, '1:42'],
    [725_000, '12:05'],
    [3_599_000, '59:59'],
    [3_600_000, '1:00:00'],
    [3_729_000, '1:02:09'],
  ])('%i ms → %s', (ms, expected) => {
    expect(formatStopwatch(ms)).toBe(expected)
  })
})
