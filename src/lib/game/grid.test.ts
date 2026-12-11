import { describe, expect, it } from 'vitest'

import { cellVillagerCount, findCell, findCellByIndex, generateGrid, prefilledAnswers } from '@/lib/game/grid'
import { villagerMatchesCategory } from '@/lib/game/categories'
import { GRID_CATEGORIES } from '@/constants/GridSettings'
import { allVillagers, cell, seededRandom, villager } from '@/test/helpers'

describe('generateGrid', () => {
  it('is repeatable for the same seed', () => {
    const a = generateGrid(allVillagers, { rng: seededRandom(5) })
    const b = generateGrid(allVillagers, { rng: seededRandom(5) })
    expect(a).toEqual(b)
  })

  it('does not modify the villager list', () => {
    const villagers = [...allVillagers]
    generateGrid(villagers, { rng: seededRandom(1) })
    expect(villagers).toEqual(allVillagers)
  })

  it.each([1, 2, 3, 42, 1234])('follows the grid rules (seed %i)', (seed) => {
    const { grid } = generateGrid(allVillagers, { rng: seededRandom(seed) })

    expect(grid.map(({ row, col }) => [row, col])).toEqual(
      Array.from({ length: 9 }, (_, i) => [Math.floor(i / 3), i % 3]),
    )
    expect(new Set(grid.map((c) => c.category_row.value)).size).toBe(3)
    expect(new Set(grid.map((c) => c.category_col.value)).size).toBe(3)

    for (const c of grid) {
      expect(c.category_row.type).toBe(c.row === 2 ? GRID_CATEGORIES.game : GRID_CATEGORIES.species)
      expect(c.category_col.type).toBe(c.col === 2 ? GRID_CATEGORIES.gender : GRID_CATEGORIES.personality)
      // Every row shares its category; every column shares its category.
      expect(c.category_row).toEqual(grid[c.row * 3].category_row)
      expect(c.category_col).toEqual(grid[c.col].category_col)

      const expected = allVillagers.filter((v) => villagerMatchesCategory(v, c.category_row) && villagerMatchesCategory(v, c.category_col))
      expect(c.villagers.map((v) => v.id).sort()).toEqual(expected.map((v) => v.id).sort())
      expect(c.maxScore).toBe(expected.length > 0 ? 3 : 0)
      expect(c.currentScore).toBe(c.maxScore)
      expect(c.isComplete).toBe(expected.length === 0)
    }
  })

  it('supports other grid sizes', () => {
    const { grid } = generateGrid(allVillagers, { rng: seededRandom(1), size: 2 })
    expect(grid).toHaveLength(4)
    expect(grid[3].category_row.type).toBe(GRID_CATEGORIES.game)
    expect(grid[3].category_col.type).toBe(GRID_CATEGORIES.gender)
  })

  it('marks every cell complete when prefilled', () => {
    const { grid } = generateGrid(allVillagers, { rng: seededRandom(1), prefilled: true })
    expect(grid.every((c) => c.isComplete)).toBe(true)
    expect(grid.some((c) => c.currentScore === 3)).toBe(true)
  })

  it('returns the categories it chose from', () => {
    const { categories } = generateGrid(allVillagers, { rng: seededRandom(1) })
    expect(Object.keys(categories).sort()).toEqual(['game', 'gender', 'personality', 'species'])
  })
})

describe('prefilledAnswers', () => {
  it('answers each answerable cell with its first villager', () => {
    const bob = villager('Bob')
    const bones = villager('Bones')
    const grid = [
      cell({ row: 0, col: 0, villagers: [bob, bones] }),
      cell({ row: 0, col: 1, villagers: [] }),
      cell({ row: 1, col: 2, villagers: [bones] }),
    ]
    expect(prefilledAnswers(grid)).toEqual([
      { cellIndex: 0, villager: bob },
      { cellIndex: 5, villager: bones },
    ])
  })
})

describe('cell lookups', () => {
  const bob = villager('Bob')
  const grid = [
    cell({ row: 0, col: 0, villagers: [bob, villager('Bones')] }),
    cell({ row: 0, col: 1, villagers: [] }),
    cell({ row: 1, col: 1, villagers: [bob] }),
  ]

  it('find a cell by row and column', () => {
    expect(findCell(grid, 1, 1)?.villagers).toEqual([bob])
    expect(findCell(grid, 2, 2)).toBeUndefined()
  })

  it('find a cell by index, or null when nothing is selected or the cell is missing', () => {
    expect(findCellByIndex(grid, 4)?.villagers).toEqual([bob])
    expect(findCellByIndex(grid, -1)).toBeNull()
    expect(findCellByIndex(grid, 8)).toBeNull()
  })

  it('count the villagers in a cell, -1 when the cell is missing', () => {
    expect(cellVillagerCount(grid, 0, 0)).toBe(2)
    expect(cellVillagerCount(grid, 2, 2)).toBe(-1)
  })

  // Known bug: `0 || -1`. Fixed in the bug-fix PR.
  it.fails('count 0 for a cell nobody fits', () => {
    expect(cellVillagerCount(grid, 0, 1)).toBe(0)
  })
})
