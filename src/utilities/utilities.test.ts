import { describe, expect, it, vi } from 'vitest'

import capitalizeLetter from '@/utilities/capitalizeLetter'
import createArrayRange from '@/utilities/createArrayRange'
import parsedCategory from '@/utilities/parsedCategory'
import randomElement from '@/utilities/randomElement'
import CELL_INDEX_MAPPING from '@/constants/CellIndexMapping'
import { GRID_SIZE } from '@/constants/GridSettings'

describe('capitalizeLetter', () => {
  it('uppercases only the first character', () => {
    expect(capitalizeLetter('big sister')).toBe('Big sister')
  })

  it('returns an empty string unchanged', () => {
    expect(capitalizeLetter('')).toBe('')
  })
})

describe('createArrayRange', () => {
  it('starts at zero by default', () => {
    expect(createArrayRange(3)).toEqual([0, 1, 2])
  })

  it('can start at one', () => {
    expect(createArrayRange(4, true)).toEqual([1, 2, 3, 4])
  })

  it('returns an empty array for length 0', () => {
    expect(createArrayRange(0)).toEqual([])
  })
})

describe('parsedCategory', () => {
  it('maps game acronyms to their display names', () => {
    expect(parsedCategory('nh')).toBe('New Horizon')
    expect(parsedCategory('ac')).toBe('Animal Crossing')
  })

  it('capitalizes everything else', () => {
    expect(parsedCategory('cranky')).toBe('Cranky')
    expect(parsedCategory('big sister')).toBe('Big sister')
  })

  it('returns an empty string for an empty category', () => {
    expect(parsedCategory('')).toBe('')
  })
})

describe('randomElement', () => {
  it('picks the element at floor(random * length)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    expect(randomElement(['a', 'b', 'c'])).toBe('c')

    vi.spyOn(Math, 'random').mockReturnValue(0)
    expect(randomElement(['a', 'b', 'c'])).toBe('a')
  })

  it('returns undefined for an empty array', () => {
    expect(randomElement([])).toBeUndefined()
  })
})

describe('CELL_INDEX_MAPPING', () => {
  it('maps every cell index to its row/col in row-major order', () => {
    expect(Object.keys(CELL_INDEX_MAPPING)).toHaveLength(GRID_SIZE * GRID_SIZE)

    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        expect(CELL_INDEX_MAPPING[row * GRID_SIZE + col]).toEqual({ row, col })
      }
    }
  })
})
