import { configureStore } from '@reduxjs/toolkit'

import villagersReducer, { setupVillagerStore } from '@/redux/features/villagersSlice'
import gridObjectReducer from '@/redux/features/gridObjectSlice'
import modalReducer from '@/redux/features/modalSlice'
import villagerData from '@/constants/villagers.json'
import { GRID_CATEGORIES } from '@/constants/GridSettings'
import { withStableIds } from '@/lib/game/villagers'

import type { GridObjectType } from '@/types/GridObjectType'
import type { GameStatsType, VillagerType } from '@/types/VillagerType'

/**
 * A fresh store with the same reducers as `@/redux/store`, so tests never
 * share state through the app's module-level singleton.
 */
export function makeTestStore() {
  return configureStore({
    reducer: {
      villagersReducer,
      gridObjectReducer,
      modalReducer,
    },
  })
}

export type TestStore = ReturnType<typeof makeTestStore>

/** The bundled villagers, with ids filled in the way setup does. */
export const allVillagers = withStableIds(villagerData as VillagerType[])

/** Find a villager in the bundled data by name (and optionally species, for duplicate names). */
export function villager(name: string, species?: string): VillagerType {
  const found = allVillagers.find((v) => v.name === name && (!species || v.species === species))
  if (!found) {
    throw new Error(`No villager named ${name}${species ? ` (${species})` : ''} in villagers.json`)
  }
  return found
}

/** Build a grid cell with sensible defaults. */
export function cell(overrides: Partial<GridObjectType> = {}): GridObjectType {
  const villagers = overrides.villagers ?? []
  const score = villagers.length > 0 ? 3 : 0
  return {
    row: 0,
    col: 0,
    category_row: { type: GRID_CATEGORIES.species, value: 'cat' },
    category_col: { type: GRID_CATEGORIES.personality, value: 'lazy' },
    villagers,
    isShowingHintImages: false,
    isShowingHintName: false,
    maxScore: score,
    currentScore: score,
    isComplete: villagers.length === 0,
    ...overrides,
  }
}

/** Deterministic Math.random replacement (mulberry32). */
export function seededRandom(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Load every villager and zeroed stats into the store, as a finished setup would. */
export function loadVillagers(store: TestStore, gameStats: Partial<GameStatsType> = {}) {
  store.dispatch(setupVillagerStore.fulfilled({
    allVillagersData: allVillagers,
    gridCategories: { species: [], personality: [], gender: [], game: [] },
    gameStats: {
      highScore: 0,
      gamesFinished: 0,
      gamesPlayed: 0,
      villagers: allVillagers.map(({ id, name }) => ({ id, name, count: 0 })),
      ...gameStats,
    },
    grid: [],
    selectedAnswers: [],
  }, 'test'))
}
