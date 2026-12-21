import { describe, expect, it } from 'vitest'

import { formatLastTime, formatSets, formatShortDate, parseReps, parseWeight } from './format'

describe('formatSets (SPEC „Logika Minule“)', () => {
  it('same weight → "20 kg × 8, 8, 7"', () => {
    expect(
      formatSets([
        { weight: 20, reps: 8 },
        { weight: 20, reps: 8 },
        { weight: 20, reps: 7 },
      ]),
    ).toBe('20 kg × 8, 8, 7')
  })

  it('different weights → "20 × 8, 22,5 × 6, 22,5 × 5"', () => {
    expect(
      formatSets([
        { weight: 20, reps: 8 },
        { weight: 22.5, reps: 6 },
        { weight: 22.5, reps: 5 },
      ]),
    ).toBe('20 × 8, 22,5 × 6, 22,5 × 5')
  })

  it('bodyweight → "VV × 10, 9, 8"', () => {
    expect(
      formatSets([
        { weight: 0, reps: 10 },
        { weight: 0, reps: 9 },
        { weight: 0, reps: 8 },
      ]),
    ).toBe('VV × 10, 9, 8')
  })

  it('mixed bodyweight and vest', () => {
    expect(
      formatSets([
        { weight: 0, reps: 10 },
        { weight: 5, reps: 6 },
      ]),
    ).toBe('VV × 10, 5 × 6')
  })
})

describe('formatLastTime', () => {
  const now = new Date(2026, 11, 6)
  it('first time', () => expect(formatLastTime(undefined)).toBe('Prvýkrát'))
  it('with date', () => {
    expect(
      formatLastTime(
        { date: new Date(2026, 11, 3, 18).toISOString(), sets: [{ weight: 1.25, reps: 8 }] },
        now,
      ),
    ).toBe('Minule: 1,25 kg × 8 · 3. 12.')
  })
  it('adds the year for older dates', () => {
    expect(formatShortDate(new Date(2025, 0, 9).toISOString(), now)).toBe('9. 1. 2025')
  })
})

describe('parsing', () => {
  it.each([
    ['22,5', 22.5],
    ['22.5', 22.5],
    ['0', 0],
    ['1,25', 1.25],
    [' 100 ', 100],
    ['', null],
    ['abc', null],
    ['-5', null],
    ['1,2,3', null],
  ])('parseWeight(%j) = %j', (text, expected) => expect(parseWeight(text)).toBe(expected))

  it.each([
    ['8', 8],
    ['0', null],
    ['7,5', null],
    ['', null],
  ])('parseReps(%j) = %j', (text, expected) => expect(parseReps(text)).toBe(expected))
})

describe('rep ranges', async () => {
  const { parseRepsRange, formatRepsRange } = await import('./format')
  it.each([
    ['6–8', { reps: 6, repsMax: 8 }],
    ['6-8', { reps: 6, repsMax: 8 }],
    ['30 40', { reps: 30, repsMax: 40 }],
    ['10', { reps: 10 }],
    ['', { reps: null }],
    ['8–6', null],
    ['x', null],
  ])('parseRepsRange(%j)', (t, e) => expect(parseRepsRange(t)).toEqual(e))
  it('formats', () => {
    expect(formatRepsRange({ reps: 6, repsMax: 8 })).toBe('6–8')
    expect(formatRepsRange({ reps: 8 })).toBe('8')
    expect(formatRepsRange({ reps: null })).toBe('')
  })
})
