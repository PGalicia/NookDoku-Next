import { describe, expect, it } from 'vitest'

import { randomElement, shuffle } from '@/lib/game/random'
import { seededRandom } from '@/test/helpers'

describe('randomElement', () => {
  it('picks the element at floor(rng * length)', () => {
    expect(randomElement(['a', 'b', 'c'], () => 0)).toBe('a')
    expect(randomElement(['a', 'b', 'c'], () => 0.5)).toBe('b')
    expect(randomElement(['a', 'b', 'c'], () => 0.999)).toBe('c')
  })

  it('returns undefined for an empty array', () => {
    expect(randomElement([], () => 0.5)).toBeUndefined()
  })
})

describe('shuffle', () => {
  it('returns a new array with the same elements', () => {
    const input = [1, 2, 3, 4, 5]
    const output = shuffle(input, seededRandom(7))
    expect(output).not.toBe(input)
    expect(input).toEqual([1, 2, 3, 4, 5])
    expect([...output].sort()).toEqual(input)
  })

  it('is repeatable for the same seed', () => {
    expect(shuffle([1, 2, 3, 4, 5, 6], seededRandom(3))).toEqual(shuffle([1, 2, 3, 4, 5, 6], seededRandom(3)))
  })

  // With 3 items each item should land first about 1/3 of the time.
  // (The old random-comparator sort was off by about 4 percentage points.)
  it('puts each item first about equally often', () => {
    const rng = seededRandom(99)
    const firsts: Record<string, number> = { a: 0, b: 0, c: 0 }
    const runs = 30000
    for (let i = 0; i < runs; i++) {
      firsts[shuffle(['a', 'b', 'c'], rng)[0]]++
    }
    for (const count of Object.values(firsts)) {
      expect(Math.abs(count / runs - 1 / 3)).toBeLessThan(0.02)
    }
  })

  it('produces all 6 orders of 3 items about equally often', () => {
    const rng = seededRandom(11)
    const orders: Record<string, number> = {}
    const runs = 60000
    for (let i = 0; i < runs; i++) {
      const key = shuffle(['a', 'b', 'c'], rng).join('')
      orders[key] = (orders[key] ?? 0) + 1
    }
    expect(Object.keys(orders)).toHaveLength(6)
    for (const count of Object.values(orders)) {
      expect(Math.abs(count / runs - 1 / 6)).toBeLessThan(0.01)
    }
  })

  it('handles empty and single-item lists', () => {
    expect(shuffle([], Math.random)).toEqual([])
    expect(shuffle(['only'], Math.random)).toEqual(['only'])
  })
})
