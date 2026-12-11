import { GRID_SIZE } from '@/constants/GridSettings'

export type CellPosition = { row: number; col: number }

/** Row-major index of a cell: (0,0) is 0, (0,1) is 1, (1,0) is GRID_SIZE. */
export function toCellIndex(row: number, col: number, size: number = GRID_SIZE): number {
  if (!isInGrid(row, col, size)) {
    throw new Error(`Cell (${row}, ${col}) is outside the ${size}x${size} grid`)
  }
  return row * size + col
}

/** Row and column of a cell index. */
export function fromCellIndex(index: number, size: number = GRID_SIZE): CellPosition {
  if (!Number.isInteger(index) || index < 0 || index >= size * size) {
    throw new Error(`Cell index ${index} is outside the ${size}x${size} grid`)
  }
  return { row: Math.floor(index / size), col: index % size }
}

function isInGrid(row: number, col: number, size: number): boolean {
  return Number.isInteger(row) && Number.isInteger(col) && row >= 0 && col >= 0 && row < size && col < size
}
