import { expect, it } from 'vitest'

import { formatDayLabel, formatDuration, formatMonth, formatTimeRange } from './dates'

it('formats dates in Slovak', () => {
  const now = new Date(2026, 11, 19)
  expect(formatDayLabel(new Date(2026, 11, 6, 18).toISOString(), now)).toBe('Ne 6. 12.')
  expect(formatDayLabel(new Date(2025, 0, 2, 18).toISOString(), now)).toBe('Št 2. 1. 2025')
  expect(formatMonth(new Date(2026, 11, 6).toISOString())).toBe('December 2026')
  expect(formatDuration('2026-12-06T17:00:00Z', '2026-12-06T18:05:00Z')).toBe('1 h 05 min')
  expect(formatDuration('2026-12-06T17:00:00Z', '2026-12-06T17:45:00Z')).toBe('45 min')
})

it('formats the time range of a workout', () => {
  const start = new Date(2026, 11, 6, 7, 5).toISOString()
  expect(formatTimeRange(start, new Date(2026, 11, 6, 8, 14).toISOString())).toBe('07:05 – 08:14')
  expect(formatTimeRange(start, null)).toBe('07:05')
})
