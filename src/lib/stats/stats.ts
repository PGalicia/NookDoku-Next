import { LOCAL_STORAGE_KEY } from '@/constants/LocalStorageKey'

import { hasDerivedId } from '@/lib/game/villagers'

import type { GameStats, VillagerStats, Villager } from '@/types/villager'

/** The parts of Storage the stats need, so tests can pass a fake. */
export type StatsStorage = Pick<Storage, 'getItem' | 'setItem'>

/** Zeroed stats with an entry for every villager. */
export function createInitialStats(villagers: readonly Pick<Villager, 'id' | 'name'>[]): GameStats {
  return {
    highScore: 0,
    gamesFinished: 0,
    gamesPlayed: 0,
    villagers: villagers.map(({ id, name }) => ({ id, name, count: 0 })),
  }
}

/** Most-picked villagers first. Returns a new array. */
export function sortVillagersByCount(villagers: readonly VillagerStats[]): VillagerStats[] {
  return [...villagers].sort((a, b) => b.count - a.count)
}

/**
 * Read saved stats, reconciled with the current villager list (see reconcileStats).
 * On first visit, or when the saved value is unreadable, start from zeroed stats and save them.
 */
export function loadStats(storage: StatsStorage, villagers: readonly Pick<Villager, 'id' | 'name'>[]): GameStats {
  const saved = parseStats(storage.getItem(LOCAL_STORAGE_KEY))
  if (!saved) {
    const initial = createInitialStats(villagers)
    saveStats(storage, initial)
    return initial
  }
  return reconcileStats(saved, villagers)
}

/** Parse saved stats, or null when missing, not JSON, or not shaped like stats. */
export function parseStats(raw: string | null): GameStats | null {
  if (!raw) {
    return null
  }
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return null
  }
  return isGameStats(value) ? value : null
}

function isGameStats(value: unknown): value is GameStats {
  return (
    isRecord(value) &&
    isCount(value.highScore) &&
    isCount(value.gamesFinished) &&
    isCount(value.gamesPlayed) &&
    Array.isArray(value.villagers) &&
    value.villagers.every(
      (entry: unknown) => isRecord(entry) && typeof entry.id === 'string' && typeof entry.name === 'string' && isCount(entry.count),
    )
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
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
export function reconcileStats(saved: GameStats, villagers: readonly Pick<Villager, 'id' | 'name'>[]): GameStats {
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
    const legacyCount = hasDerivedId({ id }) ? legacyCountByName.get(name) : undefined
    if (legacyCount !== undefined) {
      count += legacyCount
      legacyCountByName.delete(name)
    }
    return { id, name, count }
  })

  return { ...saved, villagers: sortVillagersByCount(reconciled) }
}

export function saveStats(storage: StatsStorage, stats: GameStats): void {
  storage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stats))
}

/** Count one more pick of a villager (by id) and re-sort. Null when they are not in the stats. */
export function recordVillagerPick(stats: GameStats, villagerId: string): GameStats | null {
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
