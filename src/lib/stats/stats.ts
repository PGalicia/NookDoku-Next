import { LOCAL_STORAGE_KEY } from '@/constants/LocalStorageKey'

import { hasDerivedId } from '@/lib/game/villagers'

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
 * Saved stats are reconciled with the current villager list (see reconcileStats).
 *
 * Note: corrupt JSON still throws. Fixed separately.
 */
export function loadStats(storage: StatsStorage, villagers: readonly Pick<VillagerType, 'id' | 'name'>[]): GameStatsType {
  const raw = storage.getItem(LOCAL_STORAGE_KEY)
  if (!raw) {
    const initial = createInitialStats(villagers)
    saveStats(storage, initial)
    return initial
  }
  return reconcileStats(JSON.parse(raw) as GameStatsType, villagers)
}

/**
 * Match saved stats to the current villager list, keeping every count:
 * - one entry per current villager, so villagers added to the data since the save are counted;
 * - entries for villagers no longer in the data are dropped;
 * - older saves stored villagers without an id under `id: ""` and counted them by name.
 *   Those counts move to the villager's new id. When two such villagers share a name
 *   (the two Lulus), the old code already merged their picks, so the total goes to the
 *   first one in the data.
 */
export function reconcileStats(saved: GameStatsType, villagers: readonly Pick<VillagerType, 'id' | 'name'>[]): GameStatsType {
  const countById = new Map<string, number>()
  const legacyCountByName = new Map<string, number>()

  for (const entry of saved.villagers) {
    if (entry.id) {
      countById.set(entry.id, entry.count)
    } else {
      legacyCountByName.set(entry.name, (legacyCountByName.get(entry.name) ?? 0) + entry.count)
    }
  }

  const reconciled = villagers.map(({ id, name }) => {
    let count = countById.get(id) ?? 0
    if (hasDerivedId({ id }) && legacyCountByName.has(name)) {
      count += legacyCountByName.get(name)!
      legacyCountByName.delete(name)
    }
    return { id, name, count }
  })

  return { ...saved, villagers: sortVillagersByCount(reconciled) }
}

export function saveStats(storage: StatsStorage, stats: GameStatsType): void {
  storage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stats))
}

/** Count one more pick of a villager (by id) and re-sort. Null when they are not in the stats. */
export function recordVillagerPick(stats: GameStatsType, villagerId: string): GameStatsType | null {
  const target = stats.villagers.find((v) => v.id === villagerId)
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
