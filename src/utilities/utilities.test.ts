import { describe, expect, it } from 'vitest'

import capitalizeLetter from '@/utilities/capitalizeLetter'
import createArrayRange from '@/utilities/createArrayRange'
import parsedCategory from '@/utilities/parsedCategory'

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
