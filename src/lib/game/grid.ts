import { GRID_SIZE } from '@/constants/GridSettings'
import { buildGridCategories, villagerMatchesCategory, type GridCategories } from '@/lib/game/categories'
import { fromCellIndex, toCellIndex } from '@/lib/game/cellIndex'
import { randomElement, shuffle, type Rng } from '@/lib/game/random'
import { initialChances } from '@/lib/game/scoring'

import type { Category } from '@/types/grid'
import type { GridCell } from '@/types/grid'
import type { Answer } from '@/types/grid'
import type { Villager } from '@/types/villager'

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
  villagers: readonly Villager[],
  { rng = Math.random, size = GRID_SIZE, prefilled = false }: GenerateGridOptions = {},
): { grid: GridCell[]; categories: GridCategories } {
  const categories = buildGridCategories(villagers)
  const rowCategories: Category[] = []
  const colCategories: Category[] = []
  const grid: GridCell[] = []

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
        rowCategory: rowCategory,
        colCategory: colCategory,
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
export function prefilledAnswers(grid: readonly GridCell[], size: number = GRID_SIZE): Answer[] {
  return grid
    .filter((cell) => cell.villagers.length > 0)
    .map((cell) => ({ cellIndex: toCellIndex(cell.row, cell.col, size), villager: cell.villagers[0] }))
}

/** The cell at a row and column, if the grid has it. */
export function findCell<T extends Pick<GridCell, 'row' | 'col'>>(grid: readonly T[], row: number, col: number): T | undefined {
  return grid.find((cell) => cell.row === row && cell.col === col)
}

/** The cell at an index; null for a negative index (nothing selected). */
export function findCellByIndex<T extends Pick<GridCell, 'row' | 'col'>>(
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

/** How many villagers fit a cell; 0 when nobody does or the cell does not exist. */
export function cellVillagerCount(grid: readonly GridCell[], row: number, col: number): number {
  return findCell(grid, row, col)?.villagers.length ?? 0
}

function pickUnused(options: readonly Category[], used: readonly Category[], rng: Rng): Category {
  return randomElement(options.filter((option) => !used.some((u) => u.value === option.value)), rng)
}
