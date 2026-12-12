import { describe, expect, it } from 'vitest'

import {
  createInitialStats,
  loadStats,
  parseStats,
  reconcileStats,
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

  it('starts over (and saves) when the saved stats are corrupt', () => {
    const storage = memoryStorage({ [LOCAL_STORAGE_KEY]: '{not json' })
    expect(loadStats(storage, villagers)).toEqual(createInitialStats(villagers))
    expect(JSON.parse(storage.data[LOCAL_STORAGE_KEY])).toEqual(createInitialStats(villagers))
  })

  it('adds villagers missing from older saves', () => {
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
  it('counts a pick by villager id and re-sorts', () => {
    const once = recordVillagerPick(stats(), 'b')!
    const twice = recordVillagerPick(once, 'b')!
    expect(twice.villagers).toEqual([
      { id: 'b', name: 'Bob', count: 3 },
      { id: 'a', name: 'Ace', count: 2 },
    ])
  })

  it('does not modify the stats it was given', () => {
    const before = stats()
    recordVillagerPick(before, 'b')
    expect(before).toEqual(stats())
  })

  it('returns null for a villager not in the stats', () => {
    expect(recordVillagerPick(stats(), 'nobody')).toBeNull()
  })

  it('counts villagers who share a name separately', () => {
    const shared = stats({
      villagers: [
        { id: 'c1', name: 'Carmen', count: 0 },
        { id: 'c2', name: 'Carmen', count: 0 },
      ],
    })
    expect(recordVillagerPick(shared, 'c2')!.villagers).toEqual([
      { id: 'c2', name: 'Carmen', count: 1 },
      { id: 'c1', name: 'Carmen', count: 0 },
    ])
  })
})

describe('reconcileStats', () => {
  it('keeps counts by id, adds new villagers at zero and drops ones no longer in the data', () => {
    const saved = stats({
      highScore: 40,
      villagers: [
        { id: 'a', name: 'Ace', count: 2 },
        { id: 'gone', name: 'Gone', count: 9 },
      ],
    })
    expect(reconcileStats(saved, villagers)).toEqual({
      ...saved,
      villagers: [
        { id: 'a', name: 'Ace', count: 2 },
        { id: 'b', name: 'Bob', count: 0 },
      ],
    })
  })

  it('moves counts saved under an empty id to the matching villager\'s new id', () => {
    const current = [
      { id: 'rbt16', name: 'Carmen' },
      { id: 'wiki:Carmen_(mouse)', name: 'Carmen' },
    ]
    const saved = stats({
      villagers: [
        { id: 'rbt16', name: 'Carmen', count: 1 },
        { id: '', name: 'Carmen', count: 4 },
      ],
    })
    expect(reconcileStats(saved, current).villagers).toEqual([
      { id: 'wiki:Carmen_(mouse)', name: 'Carmen', count: 4 },
      { id: 'rbt16', name: 'Carmen', count: 1 },
    ])
  })

  it('gives the merged count of two empty-id villagers who share a name to the first one', () => {
    const current = [
      { id: 'wiki:Lulu', name: 'Lulu' },
      { id: 'wiki:Lulu_(anteater)', name: 'Lulu' },
    ]
    const saved = stats({
      villagers: [
        { id: '', name: 'Lulu', count: 5 },
        { id: '', name: 'Lulu', count: 0 },
      ],
    })
    expect(reconcileStats(saved, current).villagers).toEqual([
      { id: 'wiki:Lulu', name: 'Lulu', count: 5 },
      { id: 'wiki:Lulu_(anteater)', name: 'Lulu', count: 0 },
    ])
  })

  it('is stable once saved with the new ids', () => {
    const current = [{ id: 'wiki:Lulu', name: 'Lulu' }]
    const once = reconcileStats(stats({ villagers: [{ id: '', name: 'Lulu', count: 3 }] }), current)
    expect(reconcileStats(once, current)).toEqual(once)
  })
})

describe('parseStats', () => {
  it('reads valid stats', () => {
    expect(parseStats(JSON.stringify(stats()))).toEqual(stats())
  })

  it.each([
    ['nothing saved', null],
    ['empty string', ''],
    ['not JSON', '{not json'],
    ['JSON null', 'null'],
    ['a number', '42'],
    ['missing villagers', JSON.stringify({ highScore: 0, gamesFinished: 0, gamesPlayed: 0 })],
    ['a negative count', JSON.stringify(stats({ gamesPlayed: -1 }))],
    ['a string count', JSON.stringify(stats({ highScore: '10' as unknown as number }))],
    ['a malformed villager entry', JSON.stringify(stats({ villagers: [{ id: 'a', name: 'Ace' } as never] }))],
    ['a null villager entry', JSON.stringify(stats({ villagers: [null as never] }))],
  ])('rejects %s', (_, raw) => {
    expect(parseStats(raw)).toBeNull()
  })
})
