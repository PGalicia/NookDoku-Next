import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { Provider } from 'react-redux'

import GameGrid from '@/components/GameGrid'
import {
  addToGridObject,
  addToSelectedAnswers,
  markGridAsReady,
  markThatTheTargetGridObjectIsComplete,
  updateSelectedCell,
} from '@/redux/features/gridObjectSlice'
import { setupVillagerStore } from '@/redux/features/villagersSlice'
import { QUERY_PARAM_FILL_IN_GRID } from '@/constants/GridSettings'
import { GRID_SIZE } from '@/constants/GridSettings'
import { cell, loadVillagers, makeTestStore, seededRandom, villager, type TestStore } from '@/test/helpers'

import type { GameStatsType } from '@/types/VillagerType'
import type { GridObjectType } from '@/types/GridObjectType'

const bob = villager('Bob')
const bones = villager('Bones')

/** A full 3x3 grid where only the listed cells (by index) are still open. */
function gridWithOpenCells(open: Record<number, GridObjectType['villagers']>) {
  return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
    const row = Math.floor(i / GRID_SIZE)
    const col = i % GRID_SIZE
    return open[i] ? cell({ row, col, villagers: open[i] }) : cell({ row, col, villagers: [] })
  })
}

function renderGrid(store: TestStore) {
  const { container } = render(
    <Provider store={store}>
      <GameGrid />
    </Provider>,
  )
  // The grid renders a header row and column, so cell (row, col) is child (row + 1) * 4 + (col + 1).
  const cellAt = (index: number) => {
    const row = Math.floor(index / GRID_SIZE)
    const col = index % GRID_SIZE
    return container.firstElementChild!.children[(row + 1) * (GRID_SIZE + 1) + (col + 1)]
  }
  return { cellAt }
}

function storeWith(grid: GridObjectType[], gameStats: Partial<GameStatsType> = {}) {
  const store = makeTestStore()
  loadVillagers(store, gameStats)
  store.dispatch(addToGridObject(grid))
  store.dispatch(markGridAsReady())
  return store
}

function answer(store: TestStore, index: number) {
  act(() => {
    store.dispatch(updateSelectedCell(index))
    store.dispatch(markThatTheTargetGridObjectIsComplete())
  })
}

describe('GameGrid cell clicks', () => {
  it('selects an open cell and opens the Pick a villager modal', () => {
    const store = storeWith(gridWithOpenCells({ 4: [bob] }))
    const { cellAt } = renderGrid(store)

    fireEvent.click(cellAt(4))

    expect(store.getState().gridObjectReducer.currentlySelectedCell).toBe(4)
    expect(store.getState().modalReducer.isPickAVillagerModalActive).toBe(true)
  })

  it('ignores cells with no valid villagers', () => {
    const store = storeWith(gridWithOpenCells({ 4: [bob] }))
    const { cellAt } = renderGrid(store)

    fireEvent.click(cellAt(0))

    expect(store.getState().modalReducer.isPickAVillagerModalActive).toBe(false)
  })

  it('ignores cells that are already answered or locked', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob], 1: [bones], 2: [bob, bones] }))
    store.dispatch(addToSelectedAnswers({ cellIndex: 0, villager: bob }))
    store.dispatch(updateSelectedCell(1))
    store.dispatch(markThatTheTargetGridObjectIsComplete())
    const { cellAt } = renderGrid(store)

    fireEvent.click(cellAt(0))
    fireEvent.click(cellAt(1))
    expect(store.getState().modalReducer.isPickAVillagerModalActive).toBe(false)

    fireEvent.click(cellAt(2))
    expect(store.getState().modalReducer.isPickAVillagerModalActive).toBe(true)
  })
})

describe('GameGrid game over', () => {
  it('does not finish the game while a cell is still open', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob], 1: [bones] }))
    renderGrid(store)
    answer(store, 0)

    expect(store.getState().gridObjectReducer.isGridFilledIn).toBe(false)
    expect(store.getState().villagersReducer.gameStats.gamesFinished).toBe(0)
  })

  it('counts a finished game and saves a new top score when the last cell closes', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob] }), { highScore: 10 })
    renderGrid(store)
    answer(store, 0)

    expect(store.getState().gridObjectReducer.isGridFilledIn).toBe(true)
    expect(store.getState().villagersReducer.gameStats).toMatchObject({ gamesFinished: 1, highScore: 60 })
  })

  it('keeps the old top score when it was higher', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob] }), { highScore: 500 })
    renderGrid(store)
    answer(store, 0)

    expect(store.getState().villagersReducer.gameStats).toMatchObject({ gamesFinished: 1, highScore: 500 })
  })

  // In the app, GameGrid is already on screen while setup runs. The grid must never
  // arrive before the saved stats, or the game-over check updates empty stats and
  // saves NaN over the real ones.
  it(`saves valid stats when ?${QUERY_PARAM_FILL_IN_GRID} finishes the game while GameGrid is mounted`, async () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
    window.history.replaceState({}, '', `/?${QUERY_PARAM_FILL_IN_GRID}`)
    localStorage.setItem('nookdoku_stats', JSON.stringify({ highScore: 50, gamesFinished: 4, gamesPlayed: 6, villagers: [] }))
    const store = makeTestStore()
    renderGrid(store)

    await act(async () => {
      await store.dispatch(setupVillagerStore())
    })

    const saved = JSON.parse(localStorage.getItem('nookdoku_stats')!)
    expect(saved).toMatchObject({ highScore: 50, gamesPlayed: 7, gamesFinished: 5 })
    expect(store.getState().villagersReducer.gameStats).toMatchObject({ highScore: 50, gamesPlayed: 7, gamesFinished: 5 })
  })

  it(`counts a ?${QUERY_PARAM_FILL_IN_GRID} game as played and finished once`, async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
    window.history.replaceState({}, '', `/?${QUERY_PARAM_FILL_IN_GRID}`)
    const store = makeTestStore()
    await store.dispatch(setupVillagerStore())
    renderGrid(store)

    expect(store.getState().villagersReducer.gameStats).toMatchObject({ gamesPlayed: 1, gamesFinished: 1 })
  })
})
