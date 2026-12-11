import type { GridObjectType } from '@/types/GridObjectType'

/** Chances a cell starts with when it has at least one valid villager. */
export const CHANCES_PER_CELL = 3

/** Points per remaining chance. Single-villager cells are harder, so they are worth double. */
export const POINTS_PER_CHANCE = 10
export const SINGLE_VILLAGER_POINTS_PER_CHANCE = 20

/** Chances a new cell starts with: none for a cell nobody fits. */
export function initialChances(validVillagerCount: number): number {
  return validVillagerCount > 0 ? CHANCES_PER_CELL : 0
}

/** Points earned for completing a cell with its remaining chances. */
export function cellPoints(cell: Pick<GridObjectType, 'currentScore' | 'villagers'>): number {
  const perChance = cell.villagers.length === 1 ? SINGLE_VILLAGER_POINTS_PER_CHANCE : POINTS_PER_CHANCE
  return cell.currentScore * perChance
}

/** Remaining chances after losing one (wrong guess or hint), and whether that locks the cell. */
export function loseChance(currentScore: number): { currentScore: number; isLocked: boolean } {
  const remaining = Math.max(0, currentScore - 1)
  return { currentScore: remaining, isLocked: remaining === 0 }
}

/** A hint costs a chance, so it is only offered while it cannot use up the last one. */
export function canAffordHint(currentScore: number): boolean {
  return currentScore >= 2
}

/** True when every cell is answered or locked. An empty grid counts as complete. */
export function isGameComplete(grid: readonly Pick<GridObjectType, 'isComplete'>[]): boolean {
  return grid.every(({ isComplete }) => isComplete)
}
