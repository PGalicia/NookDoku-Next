import { LOCAL_STORAGE_KEY } from '@/constants/LocalStorageKey'

import type { GameStatsType, VillagerStatsType, VillagerType } from '@/types/VillagerType'

/** The parts of Storage the stats need, so tests can pass a fake. */
export type StatsStorage = Pick<Storage, 'getItem' | 'setItem'>

/** Zeroed stats with an entry for every villager. */
export function createInitialStats(villagers: readonly Pick<VillagerType, 'id' | 'name'>[]): GameStatsType {
  return {
    highScore: 0,
    gamesFinished: 0,
    gamesPlayed: 0,
    villagers: villagers.map(({ id, name }) => ({ id, name, count: 0 })),
  }
}

/** Most-picked villagers first. Returns a new array. */
export function sortVillagersByCount(villagers: readonly VillagerStatsType[]): VillagerStatsType[] {
  return [...villagers].sort((a, b) => b.count - a.count)
}

/**
 * Read saved stats, creating and saving zeroed stats on first visit.
 *
 * Note: corrupt JSON throws, and villagers missing from older saves are not added.
 * Kept unchanged here and fixed separately.
 */
export function loadStats(storage: StatsStorage, villagers: readonly Pick<VillagerType, 'id' | 'name'>[]): GameStatsType {
  const raw = storage.getItem(LOCAL_STORAGE_KEY)
  if (!raw) {
    const initial = createInitialStats(villagers)
    saveStats(storage, initial)
    return initial
  }
  return JSON.parse(raw) as GameStatsType
}

export function saveStats(storage: StatsStorage, stats: GameStatsType): void {
  storage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stats))
}

/** Count one more pick of a villager (case-insensitive) and re-sort. Null when they are not in the stats. */
export function recordVillagerPick(stats: GameStatsType, name: string): GameStatsType | null {
  const target = stats.villagers.find((v) => v.name.toLowerCase() === name.toLowerCase())
  if (!target) {
    return null
  }
  return {
    ...stats,
    villagers: sortVillagersByCount(
      stats.villagers.map((v) => (v === target ? { ...v, count: v.count + 1 } : v)),
    ),
  }
}
