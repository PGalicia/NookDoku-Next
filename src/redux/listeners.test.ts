import { describe, expect, it } from 'vitest'

import {
  increaseGamesFinishedStat,
  increaseGamesPlayedStat,
  increaseVillagerStat,
  updateTopScore,
} from '@/redux/features/villagersSlice'
import { markThatTheTargetGridObjectIsComplete, updateSelectedCell } from '@/redux/features/gridObjectSlice'
import { LOCAL_STORAGE_KEY } from '@/constants/LocalStorageKey'
import { cell, loadVillagers, makeTestStore, villager, type TestStore } from '@/test/helpers'

import type { GameStatsType } from '@/types/VillagerType'

const bob = villager('Bob')
const bones = villager('Bones')

function saved(): GameStatsType {
  return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) as string)
}

function complete(store: TestStore, index: number) {
  store.dispatch(updateSelectedCell(index))
  store.dispatch(markThatTheTargetGridObjectIsComplete())
}

describe('saving stats', () => {
  it.each([
    ['a villager pick', increaseVillagerStat(bob.id)],
    ['a game played', increaseGamesPlayedStat()],
    ['a game finished', increaseGamesFinishedStat()],
    ['a new top score', updateTopScore(90)],
  ])('saves after %s', (_, action) => {
    const store = makeTestStore()
    loadVillagers(store)
    store.dispatch(action)
    expect(saved()).toEqual(store.getState().villagers.gameStats)
  })

  it('never saves before setup has loaded the saved stats', () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, 'existing stats')
    const store = makeTestStore()
    store.dispatch(increaseGamesPlayedStat())
    store.dispatch(updateTopScore(10))
    expect(localStorage.getItem(LOCAL_STORAGE_KEY)).toBe('existing stats')
  })

  it('ignores unrelated actions', () => {
    const store = makeTestStore()
    loadVillagers(store, { grid: [cell({ villagers: [bob] })] })
    store.dispatch(updateSelectedCell(0))
    expect(localStorage.getItem(LOCAL_STORAGE_KEY)).toBeNull()
  })
})

describe('game over', () => {
  it('does nothing while a cell is still open', () => {
    const store = makeTestStore()
    loadVillagers(store, { grid: [cell({ row: 0, col: 0, villagers: [bob] }), cell({ row: 0, col: 1, villagers: [bones] })] })
    complete(store, 0)

    expect(store.getState().grid.isGridFilledIn).toBe(false)
    expect(store.getState().villagers.gameStats.gamesFinished).toBe(0)
  })

  it('counts the game as finished and saves a new top score when the last cell closes', () => {
    const store = makeTestStore()
    loadVillagers(store, { grid: [cell({ villagers: [bob] })], gameStats: { highScore: 10 } })
    complete(store, 0)

    expect(store.getState().grid.isGridFilledIn).toBe(true)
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
    store.dispatch(updateSelectedCell(-1))
    store.dispatch(increaseGamesPlayedStat())

    expect(store.getState().villagers.gameStats.gamesFinished).toBe(1)
  })

  it('does not fire before there is a grid', () => {
    const store = makeTestStore()
    store.dispatch(updateSelectedCell(0))
    expect(store.getState().grid.isGridFilledIn).toBe(false)
  })
})
