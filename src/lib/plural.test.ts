import { describe, expect, it } from 'vitest'

import { plural } from './plural'

describe('plural', () => {
  it.each([
    [0, '0 cvikov'],
    [1, '1 cvik'],
    [2, '2 cviky'],
    [4, '4 cviky'],
    [5, '5 cvikov'],
    [12, '12 cvikov'],
  ])('%i → %s', (n, expected) => {
    expect(plural(n, 'cvik', 'cviky', 'cvikov')).toBe(expected)
  })
})
