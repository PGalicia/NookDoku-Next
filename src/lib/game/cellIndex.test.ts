import { describe, expect, it } from 'vitest'

import { fromCellIndex, toCellIndex } from '@/lib/game/cellIndex'

describe('toCellIndex / fromCellIndex', () => {
  it('number the 3x3 grid in row-major order', () => {
    expect(toCellIndex(0, 0)).toBe(0)
    expect(toCellIndex(0, 2)).toBe(2)
    expect(toCellIndex(1, 0)).toBe(3)
    expect(toCellIndex(2, 2)).toBe(8)
  })

  it('round-trip every cell', () => {
    for (let index = 0; index < 9; index++) {
      const { row, col } = fromCellIndex(index)
      expect(toCellIndex(row, col)).toBe(index)
    }
  })

  it('support other grid sizes', () => {
    expect(toCellIndex(1, 1, 4)).toBe(5)
    expect(fromCellIndex(15, 4)).toEqual({ row: 3, col: 3 })
  })

  it.each([
    [-1, 0],
    [0, -1],
    [3, 0],
    [0, 3],
    [0.5, 0],
  ])('reject (%s, %s) as outside the grid', (row, col) => {
    expect(() => toCellIndex(row, col)).toThrow('outside the 3x3 grid')
  })

  it.each([-1, 9, 1.5])('reject index %s as outside the grid', (index) => {
    expect(() => fromCellIndex(index)).toThrow('outside the 3x3 grid')
  })
})
