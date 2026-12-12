import { beforeEach, describe, expect, it, vi } from 'vitest'

import reducer, {
  increaseGamesFinishedStat,
  increaseGamesPlayedStat,
  increaseVillagerStat,
  setupVillagerStore,
  updateTopScore,
} from '@/redux/features/villagersSlice'
import { GRID_CATEGORIES, GRID_SIZE, QUERY_PARAM_FILL_IN_GRID } from '@/constants/GridSettings'
import { LOCAL_STORAGE_KEY } from '@/constants/LocalStorageKey'
import { allVillagers, makeTestStore, seededRandom } from '@/test/helpers'

import type { GameStatsType } from '@/types/VillagerType'
import type { GridObjectType } from '@/types/GridObjectType'

type VillagersState = ReturnType<typeof reducer>

function savedStats(): GameStatsType {
  return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY) as string)
}

function stateWithStats(gameStats: Partial<GameStatsType> = {}): VillagersState {
  return {
    allVillagersData: [],
    setupStatus: 'ready',
    gameStats: {
      highScore: 0,
      gamesFinished: 0,
      gamesPlayed: 0,
      villagers: [
        { id: 'bob', name: 'Bob', count: 1 },
        { id: 'bones', name: 'Bones', count: 0 },
      ],
      ...gameStats,
    },
  }
}

describe('villagersSlice stat reducers', () => {
  it('start from zeroed stats, never an empty object', () => {
    expect(reducer(undefined, { type: '@@init' }).gameStats).toEqual({
      highScore: 0,
      gamesFinished: 0,
      gamesPlayed: 0,
      villagers: [],
    })
  })

  it('increment a villager count by id and re-sort by count', () => {
    let state = reducer(stateWithStats(), increaseVillagerStat('bones'))
    state = reducer(state, increaseVillagerStat('bones'))

    expect(state.gameStats.villagers).toEqual([
      { id: 'bones', name: 'Bones', count: 2 },
      { id: 'bob', name: 'Bob', count: 1 },
    ])
  })

  it('ignore a villager that is not in the stats', () => {
    const before = stateWithStats()
    expect(reducer(before, increaseVillagerStat('nobody'))).toEqual(before)
  })

  it('increment games played and finished, and set the top score', () => {
    let state = reducer(stateWithStats({ gamesPlayed: 4, gamesFinished: 2, highScore: 100 }), increaseGamesPlayedStat())
    state = reducer(state, increaseGamesFinishedStat())
    state = reducer(state, updateTopScore(240))
    expect(state.gameStats).toMatchObject({ gamesPlayed: 5, gamesFinished: 3, highScore: 240 })
  })

  it('are pure: they never write to localStorage (the stats listener does)', () => {
    let state = reducer(stateWithStats(), increaseVillagerStat('bob'))
    state = reducer(state, increaseGamesPlayedStat())
    state = reducer(state, increaseGamesFinishedStat())
    reducer(state, updateTopScore(10))
    expect(localStorage.getItem(LOCAL_STORAGE_KEY)).toBeNull()
  })
})

describe('setupVillagerStore', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  async function setup(seed = 1) {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(seed))
    const store = makeTestStore()
    const result = await store.dispatch(setupVillagerStore())
    return { store, result }
  }

  function matches(villager: (typeof allVillagers)[number], category: GridObjectType['category_row']) {
    if (category.type === GRID_CATEGORIES.game) {
      return villager.appearances.includes(category.value.toUpperCase())
    }
    return String(villager[category.type as keyof typeof villager]).toLowerCase() === category.value
  }

  it('tracks setup status: idle, then pending, then ready', async () => {
    const store = makeTestStore()
    expect(store.getState().villagers.setupStatus).toBe('idle')
    const running = store.dispatch(setupVillagerStore())
    expect(store.getState().villagers.setupStatus).toBe('pending')
    await running
    expect(store.getState().villagers.setupStatus).toBe('ready')
  })

  it('can be retried after a failed setup', async () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
      throw new Error('storage unavailable')
    })
    const store = makeTestStore()

    const failed = await store.dispatch(setupVillagerStore())
    expect(failed.meta.requestStatus).toBe('rejected')
    expect(store.getState().villagers.setupStatus).toBe('idle')

    getItem.mockRestore()
    const retried = await store.dispatch(setupVillagerStore())
    expect(retried.meta.requestStatus).toBe('fulfilled')
    expect(store.getState().grid.isGridSetup).toBe(true)
  })

  // React strict mode runs effects twice in development, so page.tsx dispatches setup twice.
  it('runs once even when dispatched twice in a row', async () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
    const store = makeTestStore()
    const first = store.dispatch(setupVillagerStore())
    const second = store.dispatch(setupVillagerStore())
    const results = await Promise.all([first, second])

    expect(results.map((r) => r.meta.requestStatus)).toEqual(['fulfilled', 'rejected'])
    expect((results[1].meta as { condition?: boolean }).condition).toBe(true)
    const grid = store.getState().grid.gridObject
    await store.dispatch(setupVillagerStore())
    expect(store.getState().grid.gridObject).toBe(grid)
  })

  it('counts a ?fillInGrid game as played only once when dispatched twice', async () => {
    window.history.replaceState({}, '', `/?${QUERY_PARAM_FILL_IN_GRID}`)
    const store = makeTestStore()
    await Promise.all([store.dispatch(setupVillagerStore()), store.dispatch(setupVillagerStore())])
    expect(savedStats().gamesPlayed).toBe(1)
  })

  it('uses the bundled data and never calls the Nookipedia API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const { store, result } = await setup()

    expect(result.meta.requestStatus).toBe('fulfilled')
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(store.getState().villagers.allVillagersData).toHaveLength(allVillagers.length)
  })

  it('marks the grid as ready with one cell per row/col', async () => {
    const { store } = await setup()
    const { gridObject, isGridSetup } = store.getState().grid

    expect(isGridSetup).toBe(true)
    expect(gridObject).toHaveLength(GRID_SIZE * GRID_SIZE)
    expect(gridObject.map(({ row, col }) => [row, col])).toEqual(
      Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => [Math.floor(i / GRID_SIZE), i % GRID_SIZE]),
    )
  })

  // Run the structural rules against several seeds so they are not true by luck.
  describe.each([1, 2, 3, 42, 1234])('grid rules (seed %i)', (seed) => {
    it('uses species rows, a game last row, personality columns and a gender last column', async () => {
      const { store } = await setup(seed)
      const grid = store.getState().grid.gridObject

      for (const { row, col, category_row, category_col } of grid) {
        expect(category_row.type).toBe(row === GRID_SIZE - 1 ? GRID_CATEGORIES.game : GRID_CATEGORIES.species)
        expect(category_col.type).toBe(col === GRID_SIZE - 1 ? GRID_CATEGORIES.gender : GRID_CATEGORIES.personality)
      }
    })

    it('never repeats a row or column category and never uses excluded games', async () => {
      const { store } = await setup(seed)
      const grid = store.getState().grid.gridObject
      const rowValues = new Set(grid.map((c) => c.category_row.value))
      const colValues = new Set(grid.map((c) => c.category_col.value))

      expect(rowValues.size).toBe(GRID_SIZE)
      expect(colValues.size).toBe(GRID_SIZE)
      for (const excluded of ['wa', 'dnm', 'e_plus', 'film']) {
        expect(rowValues).not.toContain(excluded)
      }
    })

    it('lists exactly the villagers that match both categories', async () => {
      const { store } = await setup(seed)
      const grid = store.getState().grid.gridObject

      for (const c of grid) {
        const expected = allVillagers.filter((v) => matches(v, c.category_row) && matches(v, c.category_col))
        expect(c.villagers.map((v) => v.id).sort()).toEqual(expected.map((v) => v.id).sort())
      }
    })

    it('gives 3 chances to cells with answers and locks empty cells', async () => {
      const { store } = await setup(seed)
      for (const c of store.getState().grid.gridObject) {
        const hasAnswers = c.villagers.length > 0
        expect(c.maxScore).toBe(hasAnswers ? 3 : 0)
        expect(c.currentScore).toBe(c.maxScore)
        expect(c.isComplete).toBe(!hasAnswers)
        expect(c.isShowingHintImages).toBe(false)
        expect(c.isShowingHintName).toBe(false)
      }
    })
  })

  it('creates zeroed stats for every villager on first load', async () => {
    const { store } = await setup()
    const stats = store.getState().villagers.gameStats

    expect(stats).toMatchObject({ highScore: 0, gamesFinished: 0, gamesPlayed: 0 })
    expect(stats.villagers).toHaveLength(allVillagers.length)
    expect(stats.villagers.every((v) => v.count === 0)).toBe(true)
    expect(savedStats()).toEqual(stats)
  })

  it('loads existing stats from localStorage and sorts villagers by count', async () => {
    const [a, b, c] = allVillagers
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
      highScore: 150,
      gamesFinished: 3,
      gamesPlayed: 5,
      villagers: [
        { id: a.id, name: a.name, count: 1 },
        { id: b.id, name: b.name, count: 7 },
        { id: c.id, name: c.name, count: 3 },
      ],
    }))

    const { store } = await setup()
    const stats = store.getState().villagers.gameStats

    expect(stats).toMatchObject({ highScore: 150, gamesFinished: 3, gamesPlayed: 5 })
    expect(stats.villagers.slice(0, 3).map((v) => v.name)).toEqual([b.name, c.name, a.name])
    expect(savedStats().villagers.slice(0, 3).map((v) => v.count)).toEqual([7, 3, 1])
  })

  it(`fills in the grid when ?${QUERY_PARAM_FILL_IN_GRID} is set`, async () => {
    window.history.replaceState({}, '', `/?${QUERY_PARAM_FILL_IN_GRID}`)
    const { store } = await setup()
    const { gridObject, selectedAnswers } = store.getState().grid
    const stats = store.getState().villagers.gameStats

    expect(gridObject.every((c) => c.isComplete)).toBe(true)
    const answerable = gridObject.filter((c) => c.villagers.length > 0)
    expect(selectedAnswers).toHaveLength(answerable.length)
    for (const answer of selectedAnswers) {
      const target = gridObject[answer.cellIndex]
      expect(target.villagers[0]).toEqual(answer.villager)
    }
    // Setup counts it as played; the game-over listener counts it as finished, once
    expect(stats).toMatchObject({ gamesFinished: 1, gamesPlayed: 1 })
    expect(savedStats()).toMatchObject({ gamesFinished: 1, gamesPlayed: 1 })
    expect(store.getState().grid.isGridFilledIn).toBe(true)
  })

  it('still sets up the game when saved stats are corrupt', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, '{not json')
    const { store, result } = await setup()
    expect(result.meta.requestStatus).toBe('fulfilled')
    expect(store.getState().grid.isGridSetup).toBe(true)
    expect(store.getState().villagers.gameStats.gamesPlayed).toBe(0)
  })

  it('never calls the network, with or without an API key in the environment', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    vi.stubEnv('NOOKIPEDIA_API_KEY', 'test-key')
    try {
      await setup()
    } finally {
      vi.unstubAllEnvs()
    }
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('adds villagers that are missing from older saved stats', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
      highScore: 0,
      gamesFinished: 0,
      gamesPlayed: 0,
      villagers: [{ id: allVillagers[0].id, name: allVillagers[0].name, count: 2 }],
    }))
    const { store } = await setup()
    const stats = store.getState().villagers.gameStats.villagers
    expect(stats).toHaveLength(allVillagers.length)
    expect(stats[0]).toEqual({ id: allVillagers[0].id, name: allVillagers[0].name, count: 2 })
  })

  it('moves counts saved under an empty id (older saves) to the villager\'s new id', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify({
      highScore: 0,
      gamesFinished: 0,
      gamesPlayed: 0,
      villagers: [{ id: '', name: 'Carmen', count: 4 }, { id: 'rbt16', name: 'Carmen', count: 1 }],
    }))
    const { store } = await setup()
    const stats = store.getState().villagers.gameStats.villagers
    expect(stats.find((v) => v.id === 'wiki:Carmen_(mouse)')?.count).toBe(4)
    expect(stats.find((v) => v.id === 'rbt16')?.count).toBe(1)
  })
})
