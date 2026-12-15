import { act, fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import { describe, expect, it, vi } from 'vitest'

import GameScreen from '@/components/GameScreen'
import { GRID_SIZE, QUERY_PARAM_FILL_IN_GRID } from '@/constants/GridSettings'
import { addAnswer, completeSelectedCell, selectCell } from '@/redux/features/gridSlice'
import { setupGame } from '@/redux/features/villagersSlice'
import { cell, loadVillagers, makeTestStore, seededRandom, villager, type TestStore } from '@/test/helpers'

import type { GridCell } from '@/types/grid'
import type { GameStats } from '@/types/villager'

const bob = villager('Bob')
const bones = villager('Bones')

/** A full 3x3 grid (rows Cat, columns Lazy) where only the listed cells (by index) are still open. */
function gridWithOpenCells(open: Record<number, GridCell['villagers']>) {
  return Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => {
    const row = Math.floor(i / GRID_SIZE)
    const col = i % GRID_SIZE
    return cell({ row, col, villagers: open[i] ?? [] })
  })
}

function storeWith(grid: GridCell[], gameStats: Partial<GameStats> = {}) {
  const store = makeTestStore()
  loadVillagers(store, { grid, gameStats })
  return store
}

function renderScreen(store: TestStore) {
  render(
    <Provider store={store}>
      <GameScreen onNewGame={() => {}} />
    </Provider>,
  )
}

/** Grid cell buttons, in row-major order. */
const cellButtons = () => screen.getAllByRole('button', { name: /^Cat, Lazy/ })

function answer(store: TestStore, index: number) {
  act(() => {
    store.dispatch(selectCell(index))
    store.dispatch(completeSelectedCell())
  })
}

describe('GameScreen grid cells', () => {
  it('names each cell by its row and column categories and its state', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob, bones], 1: [bob] }))
    store.dispatch(selectCell(1))
    renderScreen(store)

    const names = cellButtons().map((button) => button.getAttribute('aria-label'))
    expect(names[0]).toBe('Cat, Lazy. 3 chances left')
    expect(names[1]).toBe('Cat, Lazy. 2×: only one villager fits, double points. 3 chances left')
    expect(names[2]).toBe('Cat, Lazy: nobody fits, locked')
  })

  it('opens the pick dialog for an open cell', () => {
    const store = storeWith(gridWithOpenCells({ 4: [bob] }))
    renderScreen(store)

    fireEvent.click(cellButtons()[4])

    expect(store.getState().grid.selectedCellIndex).toBe(4)
    expect(store.getState().modal.isPickAVillagerModalActive).toBe(true)
  })

  it('ignores cells nobody fits, answered cells and locked cells', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob], 1: [bones], 2: [bob, bones] }))
    store.dispatch(addAnswer({ cellIndex: 0, villager: bob }))
    store.dispatch(selectCell(0))
    store.dispatch(completeSelectedCell())
    store.dispatch(selectCell(1))
    store.dispatch(completeSelectedCell())
    store.dispatch(selectCell(-1))
    renderScreen(store)

    const buttons = cellButtons()
    expect(buttons[0].getAttribute('aria-label')).toBe('Cat, Lazy: Bob, 60 points')
    expect(buttons[0].getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(buttons[0])
    fireEvent.click(buttons[1])
    fireEvent.click(buttons[3])
    expect(store.getState().modal.isPickAVillagerModalActive).toBe(false)

    fireEvent.click(buttons[2])
    expect(store.getState().modal.isPickAVillagerModalActive).toBe(true)
  })

  it('shows the answered villager’s picture and name in the grid', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob] }))
    store.dispatch(addAnswer({ cellIndex: 0, villager: bob }))
    renderScreen(store)
    expect(screen.getByAltText('Bob').getAttribute('src')).toBe(bob.image_url)
  })
})

describe('GameScreen game over', () => {
  it('does not finish the game while a cell is still open', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob], 1: [bones] }))
    renderScreen(store)
    answer(store, 0)

    expect(store.getState().grid.isGameOver).toBe(false)
    expect(store.getState().villagers.gameStats.gamesFinished).toBe(0)
    expect(screen.queryByRole('heading', { name: 'Game over' })).toBeNull()
  })

  it('counts a finished game, keeps a new top score and shows the final score', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob] }), { highScore: 10 })
    renderScreen(store)
    answer(store, 0)

    expect(store.getState().grid.isGameOver).toBe(true)
    expect(store.getState().villagers.gameStats).toMatchObject({ gamesFinished: 1, highScore: 60 })
    expect(screen.getByRole('heading', { name: 'Game over' })).toBeTruthy()
    expect(screen.getByText('New top score')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Play again' })).toBeTruthy()
  })

  it('keeps the old top score when it was higher', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob] }), { highScore: 500 })
    renderScreen(store)
    answer(store, 0)

    expect(store.getState().villagers.gameStats).toMatchObject({ gamesFinished: 1, highScore: 500 })
    expect(screen.queryByText('New top score')).toBeNull()
  })

  // The grid must never arrive before the saved stats, or the game-over check updates
  // empty stats and saves them over the real ones.
  it(`saves valid stats when ?${QUERY_PARAM_FILL_IN_GRID} finishes the game while the screen is mounted`, async () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
    window.history.replaceState({}, '', `/?${QUERY_PARAM_FILL_IN_GRID}`)
    localStorage.setItem('nookdoku_stats', JSON.stringify({ highScore: 50, gamesFinished: 4, gamesPlayed: 6, villagers: [] }))
    const store = makeTestStore()
    renderScreen(store)

    await act(async () => {
      await store.dispatch(setupGame())
    })

    const saved = JSON.parse(localStorage.getItem('nookdoku_stats')!)
    expect(saved).toMatchObject({ highScore: 50, gamesPlayed: 7, gamesFinished: 5 })
    expect(store.getState().villagers.gameStats).toMatchObject({ highScore: 50, gamesPlayed: 7, gamesFinished: 5 })
  })
})

describe('GameScreen dialogs', () => {
  it('opens How to play and Stats from the header', () => {
    const store = storeWith(gridWithOpenCells({ 0: [bob] }), { gamesPlayed: 3 })
    renderScreen(store)

    fireEvent.click(screen.getByRole('button', { name: 'How to play' }))
    expect(store.getState().modal.isHowToPlayModalActive).toBe(true)
    expect(screen.getByRole('heading', { name: 'How to play' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Stats' }))
    expect(screen.getByRole('heading', { name: 'Your stats' })).toBeTruthy()
  })

  it('asks before abandoning a game in progress', () => {
    const onNewGame = vi.fn()
    const store = storeWith(gridWithOpenCells({ 0: [bob], 1: [bones] }))
    render(
      <Provider store={store}>
        <GameScreen onNewGame={onNewGame} />
      </Provider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'New game' }))
    expect(onNewGame).toHaveBeenCalledTimes(1)

    act(() => {
      store.dispatch({ type: 'grid/startGame' })
    })
    fireEvent.click(screen.getByRole('button', { name: 'New game' }))
    expect(onNewGame).toHaveBeenCalledTimes(1)
    fireEvent.click(screen.getByRole('button', { name: 'Deal a new grid' }))
    expect(onNewGame).toHaveBeenCalledTimes(2)
  })
})
