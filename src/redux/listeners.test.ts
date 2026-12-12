import { describe, expect, it } from 'vitest'

import { LOCAL_STORAGE_KEY } from '@/constants/LocalStorageKey'
import { completeSelectedCell, selectCell } from '@/redux/features/gridSlice'
import {
  countGameFinished,
  countGamePlayed,
  recordPick,
  setTopScore,
} from '@/redux/features/villagersSlice'
import { cell, loadVillagers, makeTestStore, villager, type TestStore } from '@/test/helpers'

import type { GameStats } from '@/types/villager'

const bob = villager('Bob')
const bones = villager('Bones')

function saved(): GameStats {
  return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) as string)
}

function complete(store: TestStore, index: number) {
  store.dispatch(selectCell(index))
  store.dispatch(completeSelectedCell())
}

describe('saving stats', () => {
  it.each([
    ['a villager pick', recordPick(bob.id)],
    ['a game played', countGamePlayed()],
    ['a game finished', countGameFinished()],
    ['a new top score', setTopScore(90)],
  ])('saves after %s', (_, action) => {
    const store = makeTestStore()
    loadVillagers(store)
    store.dispatch(action)
    expect(saved()).toEqual(store.getState().villagers.gameStats)
  })

  it('never saves before setup has loaded the saved stats', () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, 'existing stats')
    const store = makeTestStore()
    store.dispatch(countGamePlayed())
    store.dispatch(setTopScore(10))
    expect(localStorage.getItem(LOCAL_STORAGE_KEY)).toBe('existing stats')
  })

  it('ignores unrelated actions', () => {
    const store = makeTestStore()
    loadVillagers(store, { grid: [cell({ villagers: [bob] })] })
    store.dispatch(selectCell(0))
    expect(localStorage.getItem(LOCAL_STORAGE_KEY)).toBeNull()
  })
})

describe('game over', () => {
  it('does nothing while a cell is still open', () => {
    const store = makeTestStore()
    loadVillagers(store, { grid: [cell({ row: 0, col: 0, villagers: [bob] }), cell({ row: 0, col: 1, villagers: [bones] })] })
    complete(store, 0)

    expect(store.getState().grid.isGameOver).toBe(false)
    expect(store.getState().villagers.gameStats.gamesFinished).toBe(0)
  })

  it('counts the game as finished and saves a new top score when the last cell closes', () => {
    const store = makeTestStore()
    loadVillagers(store, { grid: [cell({ villagers: [bob] })], gameStats: { highScore: 10 } })
    complete(store, 0)

    expect(store.getState().grid.isGameOver).toBe(true)
    expect(store.getState().villagers.gameStats).toMatchObject({ gamesFinished: 1, highScore: 60 })
    expect(saved()).toMatchObject({ gamesFinished: 1, highScore: 60 })
  })

  it('keeps a higher top score', () => {
    const store = makeTestStore()
    loadVillagers(store, { grid: [cell({ villagers: [bob] })], gameStats: { highScore: 500 } })
    complete(store, 0)

    expect(store.getState().villagers.gameStats).toMatchObject({ gamesFinished: 1, highScore: 500 })
  })

  it('counts each game once, whatever happens after it ends', () => {
    const store = makeTestStore()
    loadVillagers(store, { grid: [cell({ villagers: [bob] })] })
    complete(store, 0)
    complete(store, 0)
    store.dispatch(selectCell(-1))
    store.dispatch(countGamePlayed())

    expect(store.getState().villagers.gameStats.gamesFinished).toBe(1)
  })

  it('does not fire before there is a grid', () => {
    const store = makeTestStore()
    store.dispatch(selectCell(0))
    expect(store.getState().grid.isGameOver).toBe(false)
  })
})
