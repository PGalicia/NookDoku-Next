import { GRID_CATEGORIES } from '@/constants/GridSettings'

import type { CategoryType } from '@/types/CategoryType'
import type { VillagerType } from '@/types/VillagerType'

export type GridCategories = Record<GRID_CATEGORIES, CategoryType[]>

/** Games never used as a row category (too few villagers, or not a main-series game). */
export const EXCLUDED_GAMES: readonly string[] = ['WA', 'DNM', 'E_PLUS', 'FILM']

/**
 * Every category value found in the villager data, in first-seen order.
 * Values are lowercase; game codes keep their data spelling (e.g. 'NH') before lowercasing.
 */
export function buildGridCategories(villagers: readonly VillagerType[]): GridCategories {
  const species: CategoryType[] = []
  const personality: CategoryType[] = []
  const games: string[] = []

  for (const villager of villagers) {
    addUnique(species, GRID_CATEGORIES.species, villager.species)
    addUnique(personality, GRID_CATEGORIES.personality, villager.personality)

    for (const game of villager.appearances) {
      if (!games.includes(game) && !EXCLUDED_GAMES.includes(game)) {
        games.push(game)
      }
    }
  }

  return {
    species,
    personality,
    gender: [
      { type: GRID_CATEGORIES.gender, value: 'male' },
      { type: GRID_CATEGORIES.gender, value: 'female' },
    ],
    game: games.map((game) => ({ type: GRID_CATEGORIES.game, value: game.toLowerCase() })),
  }
}

/** Whether a villager fits a row or column category. */
export function villagerMatchesCategory(villager: VillagerType, category: CategoryType): boolean {
  if (category.type === GRID_CATEGORIES.game) {
    return villager.appearances.includes(category.value.toUpperCase())
  }
  const field = category.type as 'species' | 'personality' | 'gender'
  return villager[field].toLowerCase() === category.value.toLowerCase()
}

function addUnique(list: CategoryType[], type: GRID_CATEGORIES, rawValue: string) {
  const value = rawValue.toLowerCase()
  if (!list.some((category) => category.value === value)) {
    list.push({ type, value })
  }
}
