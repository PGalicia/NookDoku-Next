import type { GridCategory } from '@/constants/GridSettings'
import type { Villager } from '@/types/villager'

/** A row or column heading, e.g. { type: 'species', value: 'cat' }. Values are lowercase. */
export type Category = {
  type: GridCategory
  value: string
}

export type GridCell = {
  row: number
  col: number
  rowCategory: Category
  colCategory: Category
  /** Every villager who fits both categories, in random order. */
  villagers: Villager[]
  isShowingHintImages: boolean
  isShowingHintName: boolean
  /** Chances the cell started with: 3, or 0 when nobody fits. */
  maxScore: number
  /** Chances left. */
  currentScore: number
  /** Answered, out of chances, or impossible. */
  isComplete: boolean
}

/** A villager placed in a cell. */
export type Answer = {
  cellIndex: number
  villager: Villager
}
