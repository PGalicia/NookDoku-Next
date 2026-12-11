import { describe, expect, it } from 'vitest'

import { maskName, normalizeName, resolveAnswer, searchVillagers, splitOnMatch } from '@/lib/game/search'
import { allVillagers, villager } from '@/test/helpers'

const labels = (input: string, used?: Set<string>) => searchVillagers(allVillagers, input, used).map((s) => s.label)

describe('normalizeName', () => {
  it('lowercases and strips accents', () => {
    expect(normalizeName('Étoile')).toBe('etoile')
    expect(normalizeName('Jūbei')).toBe('jubei')
    expect(normalizeName('Big Top')).toBe('big top')
  })
})

describe('searchVillagers', () => {
  it('matches anywhere in the name', () => {
    expect(labels('ones')).toContain('Bones')
  })

  it('ignores the case of the input', () => {
    expect(labels('Bob')).toContain('Bob')
    expect(labels('BIG TOP')).toEqual(['Big Top'])
  })

  it('ignores accents on either side and shows the real name', () => {
    expect(labels('etoi')).toEqual(['Étoile'])
    expect(labels('Étoi')).toEqual(['Étoile'])
    expect(labels('renee')).toEqual(['Renée'])
  })

  it('lists villagers who share a name once, holding all of them', () => {
    const [carmen] = searchVillagers(allVillagers, 'carmen')
    expect(searchVillagers(allVillagers, 'carmen')).toHaveLength(1)
    expect(carmen.villagers.map((v) => v.species).sort()).toEqual(['Mouse', 'Rabbit'])
  })

  it('leaves out villagers already used in the grid', () => {
    expect(labels('bob', new Set([villager('Bob').id]))).not.toContain('Bob')
  })

  it('keeps a shared name while one of its villagers is still unused', () => {
    const [carmen] = searchVillagers(allVillagers, 'carmen', new Set([villager('Carmen', 'Rabbit').id]))
    expect(carmen.villagers).toEqual([villager('Carmen', 'Mouse')])
  })

  it('returns one suggestion per distinct name for empty input', () => {
    expect(searchVillagers(allVillagers, '')).toHaveLength(new Set(allVillagers.map((v) => normalizeName(v.name))).size)
  })

  it('returns nothing when no name matches', () => {
    expect(searchVillagers(allVillagers, 'zzzz')).toEqual([])
  })
})

describe('resolveAnswer', () => {
  const suggestion = (name: string) => searchVillagers(allVillagers, name).find((s) => s.key === normalizeName(name))!

  it('returns the villager when they fit the cell', () => {
    expect(resolveAnswer(suggestion('bones'), [villager('Bob'), villager('Bones')])).toEqual(villager('Bones'))
  })

  it('returns null for a villager who does not fit', () => {
    expect(resolveAnswer(suggestion('ace'), [villager('Bob')])).toBeNull()
  })

  it('returns null when the cell has no villager list', () => {
    expect(resolveAnswer(suggestion('bob'), undefined)).toBeNull()
  })

  it('picks whichever villager with a shared name fits the cell', () => {
    expect(resolveAnswer(suggestion('carmen'), [villager('Carmen', 'Mouse')])).toEqual(villager('Carmen', 'Mouse'))
    expect(resolveAnswer(suggestion('carmen'), [villager('Carmen', 'Rabbit')])).toEqual(villager('Carmen', 'Rabbit'))
  })

  it('accepts accented names', () => {
    expect(resolveAnswer(suggestion('Étoile'), [villager('Étoile')])).toEqual(villager('Étoile'))
  })
})

describe('splitOnMatch', () => {
  const parts = (label: string, input: string) => splitOnMatch(label, input).map((p) => (p.isMatch ? `[${p.text}]` : p.text)).join('')

  it('marks a match in the middle, at the start and at the end', () => {
    expect(parts('Bones', 'on')).toBe('B[on]es')
    expect(parts('Bones', 'bo')).toBe('[Bo]nes')
    expect(parts('Bones', 'es')).toBe('Bon[es]')
  })

  it('matches regardless of case and accents, keeping the label as written', () => {
    expect(parts('Étoile', 'eto')).toBe('[Éto]ile')
    expect(parts('Big Top', 'G T')).toBe('Bi[g T]op')
  })

  it('returns the whole label unmarked for empty input or no match', () => {
    expect(splitOnMatch('Bob', '')).toEqual([{ text: 'Bob', isMatch: false }])
    expect(splitOnMatch('Bob', 'zz')).toEqual([{ text: 'Bob', isMatch: false }])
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
