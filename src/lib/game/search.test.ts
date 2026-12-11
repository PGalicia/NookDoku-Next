import { describe, expect, it } from 'vitest'

import {
  findVillagerBySuggestion,
  isValidAnswer,
  maskName,
  normalizeName,
  searchVillagerNames,
  splitOnMatch,
} from '@/lib/game/search'
import { allVillagers, villager } from '@/test/helpers'

describe('normalizeName', () => {
  it('lowercases and strips accents', () => {
    expect(normalizeName('Étoile')).toBe('etoile')
    expect(normalizeName('Jūbei')).toBe('jubei')
    expect(normalizeName('Big Top')).toBe('big top')
  })
})

describe('searchVillagerNames', () => {
  it('returns normalized names that contain the input', () => {
    expect(searchVillagerNames(allVillagers, 'etoi')).toEqual(['etoile'])
    expect(searchVillagerNames(allVillagers, 'ones')).toContain('bones')
  })

  it('lists duplicate names once', () => {
    expect(searchVillagerNames(allVillagers, 'carmen')).toEqual(['carmen'])
  })

  it('returns every name for empty input', () => {
    expect(searchVillagerNames(allVillagers, '').length).toBe(new Set(allVillagers.map((v) => normalizeName(v.name))).size)
  })

  // Known bug: the input is not normalized. Fixed in the bug-fix PR.
  it.fails('ignores the case of the input', () => {
    expect(searchVillagerNames(allVillagers, 'Bob')).toContain('bob')
  })
})

describe('findVillagerBySuggestion', () => {
  it('finds a villager by name, ignoring case', () => {
    expect(findVillagerBySuggestion(allVillagers, 'bob')).toEqual(villager('Bob'))
  })

  it('returns undefined for an unknown name', () => {
    expect(findVillagerBySuggestion(allVillagers, 'nobody')).toBeUndefined()
  })

  // Known bug: suggestions are accent-free but the lookup is not. Fixed in the bug-fix PR.
  it.fails('finds villagers with accented names', () => {
    expect(findVillagerBySuggestion(allVillagers, 'etoile')).toEqual(villager('Étoile'))
  })
})

describe('isValidAnswer', () => {
  const valid = [villager('Bob'), villager('Bones')]

  it('accepts a villager in the list and rejects others', () => {
    expect(isValidAnswer(valid, villager('Bones'))).toBe(true)
    expect(isValidAnswer(valid, villager('Ace'))).toBe(false)
  })

  it('rejects when there is no villager or no list', () => {
    expect(isValidAnswer(valid, undefined)).toBe(false)
    expect(isValidAnswer(undefined, villager('Bob'))).toBe(false)
  })

  // Known bug: comparing by name accepts the wrong Carmen. Fixed in the bug-fix PR.
  it.fails('tells apart villagers who share a name', () => {
    expect(isValidAnswer([villager('Carmen', 'Mouse')], villager('Carmen', 'Rabbit'))).toBe(false)
  })
})

describe('splitOnMatch', () => {
  it('splits around a match in the middle', () => {
    expect(splitOnMatch('bones', 'on')).toEqual(['B', 'on', 'es'])
  })

  it('splits a match at the start into the match and the rest', () => {
    expect(splitOnMatch('bones', 'bo')).toEqual(['Bo', 'nes'])
  })

  it('handles a match at the end', () => {
    expect(splitOnMatch('bones', 'es')).toEqual(['Bon', 'es', ''])
  })

  it('handles empty input', () => {
    expect(splitOnMatch('bob', '')).toEqual(['', 'Bob'])
  })
})

describe('maskName', () => {
  it('keeps the first letter and hides the rest', () => {
    expect(maskName('Bob')).toBe('B--')
  })

  it('keeps spaces', () => {
    expect(maskName('Big Top')).toBe('B-- ---')
  })

  it('handles one-letter names', () => {
    expect(maskName('A')).toBe('A')
  })
})
