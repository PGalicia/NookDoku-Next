import { GRID_SIZE } from '@/constants/GridSettings'
import { buildGridCategories, villagerMatchesCategory, type GridCategories } from '@/lib/game/categories'
import { fromCellIndex, toCellIndex } from '@/lib/game/cellIndex'
import { randomElement, shuffle, type Rng } from '@/lib/game/random'
import { initialChances } from '@/lib/game/scoring'

import type { CategoryType } from '@/types/CategoryType'
import type { GridObjectType } from '@/types/GridObjectType'
import type { SelectedAnwerType } from '@/types/SelectedAnwerType'
import type { VillagerType } from '@/types/VillagerType'

export type GenerateGridOptions = {
  rng?: Rng
  size?: number
  /** Debug mode (?fillInGrid): every cell starts complete. */
  prefilled?: boolean
}

/**
 * Build a new puzzle.
 *
 * Rows use species, except the last row, which uses a game.
 * Columns use personality, except the last column, which uses gender.
 * No category repeats within the rows or within the columns.
 * Each cell lists every villager that fits both of its categories, in random order
 * so their position does not give the answer away.
 */
export function generateGrid(
  villagers: readonly VillagerType[],
  { rng = Math.random, size = GRID_SIZE, prefilled = false }: GenerateGridOptions = {},
): { grid: GridObjectType[]; categories: GridCategories } {
  const categories = buildGridCategories(villagers)
  const rowCategories: CategoryType[] = []
  const colCategories: CategoryType[] = []
  const grid: GridObjectType[] = []

  for (let row = 0; row < size; row++) {
    const rowCategory = pickUnused(row === size - 1 ? categories.game : categories.species, rowCategories, rng)
    rowCategories.push(rowCategory)

    for (let col = 0; col < size; col++) {
      // Columns are chosen while filling the first row, then reused.
      let colCategory = colCategories[col]
      if (!colCategory) {
        colCategory = pickUnused(col === size - 1 ? categories.gender : categories.personality, colCategories, rng)
        colCategories.push(colCategory)
      }

      const validVillagers = shuffle(
        villagers.filter((v) => villagerMatchesCategory(v, rowCategory) && villagerMatchesCategory(v, colCategory)),
        rng,
      )
      const chances = initialChances(validVillagers.length)

      grid.push({
        row,
        col,
        category_row: rowCategory,
        category_col: colCategory,
        villagers: validVillagers,
        isShowingHintImages: false,
        isShowingHintName: false,
        maxScore: chances,
        currentScore: chances,
        isComplete: validVillagers.length === 0 || prefilled,
      })
    }
  }

  return { grid, categories }
}

/** Answers for a pre-filled grid (?fillInGrid): the first valid villager of each answerable cell. */
export function prefilledAnswers(grid: readonly GridObjectType[], size: number = GRID_SIZE): SelectedAnwerType[] {
  return grid
    .filter((cell) => cell.villagers.length > 0)
    .map((cell) => ({ cellIndex: toCellIndex(cell.row, cell.col, size), villager: cell.villagers[0] }))
}

/** The cell at a row and column, if the grid has it. */
export function findCell<T extends Pick<GridObjectType, 'row' | 'col'>>(grid: readonly T[], row: number, col: number): T | undefined {
  return grid.find((cell) => cell.row === row && cell.col === col)
}

/** The cell at an index; null for a negative index (nothing selected). */
export function findCellByIndex<T extends Pick<GridObjectType, 'row' | 'col'>>(
  grid: readonly T[],
  index: number,
  size: number = GRID_SIZE,
): T | null {
  if (index < 0) {
    return null
  }
  const { row, col } = fromCellIndex(index, size)
  return findCell(grid, row, col) ?? null
}

/**
 * How many villagers fit a cell; -1 when the cell does not exist.
 *
 * Note: a cell with no valid villagers also returns -1 (`0 || -1`). Callers only
 * check `> 0` and `=== 1`, so it is kept here unchanged and fixed separately.
 */
export function cellVillagerCount(grid: readonly GridObjectType[], row: number, col: number): number {
  return findCell(grid, row, col)?.villagers?.length || -1
}

function pickUnused(options: readonly CategoryType[], used: readonly CategoryType[], rng: Rng): CategoryType {
  return randomElement(options.filter((option) => !used.some((u) => u.value === option.value)), rng)
}
