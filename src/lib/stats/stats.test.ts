import { describe, expect, it } from 'vitest'

import {
  createInitialStats,
  loadStats,
  recordVillagerPick,
  saveStats,
  sortVillagersByCount,
  type StatsStorage,
} from '@/lib/stats/stats'
import { LOCAL_STORAGE_KEY } from '@/constants/LocalStorageKey'

import type { GameStatsType } from '@/types/VillagerType'

function memoryStorage(initial: Record<string, string> = {}): StatsStorage & { data: Record<string, string> } {
  const data = { ...initial }
  return {
    data,
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value
    },
  }
}

const villagers = [
  { id: 'a', name: 'Ace' },
  { id: 'b', name: 'Bob' },
]

function stats(overrides: Partial<GameStatsType> = {}): GameStatsType {
  return {
    highScore: 0,
    gamesFinished: 0,
    gamesPlayed: 0,
    villagers: [
      { id: 'a', name: 'Ace', count: 2 },
      { id: 'b', name: 'Bob', count: 1 },
    ],
    ...overrides,
  }
}

describe('createInitialStats', () => {
  it('zeroes every counter and lists every villager', () => {
    expect(createInitialStats(villagers)).toEqual({
      highScore: 0,
      gamesFinished: 0,
      gamesPlayed: 0,
      villagers: [
        { id: 'a', name: 'Ace', count: 0 },
        { id: 'b', name: 'Bob', count: 0 },
      ],
    })
  })
})

describe('loadStats', () => {
  it('creates and saves zeroed stats on first visit', () => {
    const storage = memoryStorage()
    const loaded = loadStats(storage, villagers)
    expect(loaded).toEqual(createInitialStats(villagers))
    expect(JSON.parse(storage.data[LOCAL_STORAGE_KEY])).toEqual(loaded)
  })

  it('returns saved stats as they are', () => {
    const saved = stats({ highScore: 90 })
    const storage = memoryStorage({ [LOCAL_STORAGE_KEY]: JSON.stringify(saved) })
    expect(loadStats(storage, villagers)).toEqual(saved)
  })

  // Known bugs, fixed in the bug-fix PR.
  it.fails('recovers from corrupt saved stats', () => {
    const storage = memoryStorage({ [LOCAL_STORAGE_KEY]: '{not json' })
    expect(loadStats(storage, villagers)).toEqual(createInitialStats(villagers))
  })

  it.fails('adds villagers missing from older saves', () => {
    const saved = stats({ villagers: [{ id: 'a', name: 'Ace', count: 2 }] })
    const storage = memoryStorage({ [LOCAL_STORAGE_KEY]: JSON.stringify(saved) })
    expect(loadStats(storage, villagers).villagers).toHaveLength(2)
  })
})

describe('saveStats', () => {
  it('writes JSON under the stats key', () => {
    const storage = memoryStorage()
    saveStats(storage, stats())
    expect(JSON.parse(storage.data[LOCAL_STORAGE_KEY])).toEqual(stats())
  })
})

describe('sortVillagersByCount', () => {
  it('sorts most-picked first without changing the input', () => {
    const input = stats().villagers.reverse()
    const sorted = sortVillagersByCount(input)
    expect(sorted.map((v) => v.name)).toEqual(['Ace', 'Bob'])
    expect(input.map((v) => v.name)).toEqual(['Bob', 'Ace'])
  })

  it('keeps the original order for equal counts', () => {
    const tied = [
      { id: 'x', name: 'X', count: 1 },
      { id: 'y', name: 'Y', count: 1 },
    ]
    expect(sortVillagersByCount(tied).map((v) => v.name)).toEqual(['X', 'Y'])
  })
})

describe('recordVillagerPick', () => {
  it('counts a pick (ignoring case) and re-sorts', () => {
    const once = recordVillagerPick(stats(), 'BOB')!
    const twice = recordVillagerPick(once, 'bob')!
    expect(twice.villagers).toEqual([
      { id: 'b', name: 'Bob', count: 3 },
      { id: 'a', name: 'Ace', count: 2 },
    ])
  })

  it('does not modify the stats it was given', () => {
    const before = stats()
    recordVillagerPick(before, 'Bob')
    expect(before).toEqual(stats())
  })

  it('returns null for a villager not in the stats', () => {
    expect(recordVillagerPick(stats(), 'Nobody')).toBeNull()
  })
})
