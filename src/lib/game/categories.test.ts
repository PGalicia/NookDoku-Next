import { describe, expect, it } from 'vitest'

import { buildGridCategories, EXCLUDED_GAMES, villagerMatchesCategory } from '@/lib/game/categories'
import { GRID_CATEGORIES } from '@/constants/GridSettings'
import { allVillagers, villager } from '@/test/helpers'

describe('buildGridCategories', () => {
  const categories = buildGridCategories(allVillagers)

  it('collects each species and personality once, lowercased', () => {
    const species = categories.species.map((c) => c.value)
    expect(new Set(species).size).toBe(species.length)
    expect(species).toContain('cat')
    expect(categories.personality.map((c) => c.value)).toEqual(
      expect.arrayContaining(['lazy', 'jock', 'cranky', 'smug', 'normal', 'peppy', 'snooty', 'big sister']),
    )
    expect(categories.species.every((c) => c.type === GRID_CATEGORIES.species)).toBe(true)
  })

  it('offers both genders', () => {
    expect(categories.gender.map((c) => c.value)).toEqual(['male', 'female'])
  })

  it('offers games except the excluded ones', () => {
    const games = categories.game.map((c) => c.value)
    expect(games).toEqual(expect.arrayContaining(['nh', 'nl', 'ac', 'cf', 'ww', 'pc', 'hhd']))
    for (const excluded of EXCLUDED_GAMES) {
      expect(games).not.toContain(excluded.toLowerCase())
    }
  })

  it('keeps first-seen order', () => {
    const [first, second] = buildGridCategories([villager('Bob'), villager('Bones')]).species
    expect([first.value, second.value]).toEqual(['cat', 'dog'])
  })

  it('returns no species, personalities or games for no villagers', () => {
    expect(buildGridCategories([])).toMatchObject({ species: [], personality: [], game: [] })
  })
})

describe('villagerMatchesCategory', () => {
  const bob = villager('Bob')

  it('matches species, personality and gender case-insensitively', () => {
    expect(villagerMatchesCategory(bob, { type: GRID_CATEGORIES.species, value: 'cat' })).toBe(true)
    expect(villagerMatchesCategory(bob, { type: GRID_CATEGORIES.personality, value: 'LAZY' })).toBe(true)
    expect(villagerMatchesCategory(bob, { type: GRID_CATEGORIES.gender, value: 'male' })).toBe(true)
    expect(villagerMatchesCategory(bob, { type: GRID_CATEGORIES.species, value: 'dog' })).toBe(false)
  })

  it('matches games by appearance code', () => {
    const game = bob.appearances[0].toLowerCase()
    expect(villagerMatchesCategory(bob, { type: GRID_CATEGORIES.game, value: game })).toBe(true)
    expect(villagerMatchesCategory(bob, { type: GRID_CATEGORIES.game, value: 'not-a-game' })).toBe(false)
  })
})
