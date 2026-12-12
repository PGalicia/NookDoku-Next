import { GRID_CATEGORIES, type GridCategory } from '@/constants/GridSettings'

import type { Category } from '@/types/grid'
import type { Villager } from '@/types/villager'

export type GridCategories = Record<GridCategory, Category[]>

/** Games never used as a row category (too few villagers, or not a main-series game). */
export const EXCLUDED_GAMES: readonly string[] = ['WA', 'DNM', 'E_PLUS', 'FILM']

/**
 * Every category value found in the villager data, in first-seen order.
 * Values are lowercase; game codes keep their data spelling (e.g. 'NH') before lowercasing.
 */
export function buildGridCategories(villagers: readonly Villager[]): GridCategories {
  const species: Category[] = []
  const personality: Category[] = []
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
export function villagerMatchesCategory(villager: Villager, category: Category): boolean {
  if (category.type === GRID_CATEGORIES.game) {
    return villager.appearances.includes(category.value.toUpperCase())
  }
  // Not a game, so the type names a villager field: species, personality or gender
  return villager[category.type].toLowerCase() === category.value.toLowerCase()
}

function addUnique(list: Category[], type: GridCategory, rawValue: string) {
  const value = rawValue.toLowerCase()
  if (!list.some((category) => category.value === value)) {
    list.push({ type, value })
  }
}
