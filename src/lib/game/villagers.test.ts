import { describe, expect, it } from 'vitest'

import { hasDerivedId, withStableIds } from '@/lib/game/villagers'
import villagerData from '@/constants/villagers.json'

import type { VillagerType } from '@/types/VillagerType'

const raw = villagerData as VillagerType[]

describe('withStableIds', () => {
  const villagers = withStableIds(raw)

  it('gives every bundled villager a unique, non-empty id', () => {
    const ids = villagers.map((v) => v.id)
    expect(ids.every(Boolean)).toBe(true)
    expect(new Set(ids).size).toBe(villagers.length)
  })

  it('keeps ids that already exist', () => {
    const bob = raw.find((v) => v.name === 'Bob')!
    expect(withStableIds([bob])[0]).toBe(bob)
  })

  it('builds missing ids from the Nookipedia page name', () => {
    const mouseCarmen = raw.find((v) => v.name === 'Carmen' && v.species === 'Mouse')!
    expect(mouseCarmen.id).toBe('')
    expect(withStableIds([mouseCarmen])[0].id).toBe('wiki:Carmen_(mouse)')
  })

  // Nookipedia has written page URLs both ways; the id must not change between refreshes,
  // or saved stats would lose the villager.
  it.each([
    ['https://nookipedia.com/wiki/Carmen_(mouse)', 'wiki:Carmen_(mouse)'],
    ['https://nookipedia.com/wiki/Carmen%20%28mouse%29', 'wiki:Carmen_(mouse)'],
    ['https://nookipedia.com/wiki/Vich%C3%A9', 'wiki:Viché'],
    ['https://nookipedia.com/wiki/Vich%E9', 'wiki:Vich%E9'],
  ])('gives the same id however the URL is encoded (%s)', (url, id) => {
    expect(withStableIds([{ ...raw[0], id: '', url }])[0].id).toBe(id)
  })

  it('does not modify the input', () => {
    const input = raw.filter((v) => !v.id).slice(0, 3)
    withStableIds(input)
    expect(input.every((v) => v.id === '')).toBe(true)
  })
})

describe('hasDerivedId', () => {
  it('tells built ids from data ids', () => {
    expect(hasDerivedId({ id: 'wiki:Lulu' })).toBe(true)
    expect(hasDerivedId({ id: 'rbt16' })).toBe(false)
  })
})
