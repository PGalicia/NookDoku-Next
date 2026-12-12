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
    gridCategories: {},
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
  it('increments a villager count by id, re-sorts by count and saves to localStorage', () => {
    let state = reducer(stateWithStats(), increaseVillagerStat('bones'))
    state = reducer(state, increaseVillagerStat('bones'))

    expect(state.gameStats.villagers).toEqual([
      { id: 'bones', name: 'Bones', count: 2 },
      { id: 'bob', name: 'Bob', count: 1 },
    ])
    expect(savedStats().villagers[0]).toEqual({ id: 'bones', name: 'Bones', count: 2 })
  })

  it('ignores a villager that is not in the saved stats', () => {
    const before = stateWithStats()
    expect(reducer(before, increaseVillagerStat('nobody'))).toEqual(before)
    expect(localStorage.getItem(LOCAL_STORAGE_KEY)).toBeNull()
  })

  it('increments games played and saves', () => {
    const state = reducer(stateWithStats({ gamesPlayed: 4 }), increaseGamesPlayedStat())
    expect(state.gameStats.gamesPlayed).toBe(5)
    expect(savedStats().gamesPlayed).toBe(5)
  })

  it('increments games finished and saves', () => {
    const state = reducer(stateWithStats({ gamesFinished: 2 }), increaseGamesFinishedStat())
    expect(state.gameStats.gamesFinished).toBe(3)
    expect(savedStats().gamesFinished).toBe(3)
  })

  it('sets the top score and saves', () => {
    const state = reducer(stateWithStats({ highScore: 100 }), updateTopScore(240))
    expect(state.gameStats.highScore).toBe(240)
    expect(savedStats().highScore).toBe(240)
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

  it('uses the bundled data and never calls the Nookipedia API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const { store, result } = await setup()

    expect(result.meta.requestStatus).toBe('fulfilled')
    expect(fetchSpy).not.toHaveBeenCalled()
    expect(store.getState().villagersReducer.allVillagersData).toHaveLength(allVillagers.length)
  })

  it('marks the grid as ready with one cell per row/col', async () => {
    const { store } = await setup()
    const { gridObject, isGridSetup } = store.getState().gridObjectReducer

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
      const grid = store.getState().gridObjectReducer.gridObject

      for (const { row, col, category_row, category_col } of grid) {
        expect(category_row.type).toBe(row === GRID_SIZE - 1 ? GRID_CATEGORIES.game : GRID_CATEGORIES.species)
        expect(category_col.type).toBe(col === GRID_SIZE - 1 ? GRID_CATEGORIES.gender : GRID_CATEGORIES.personality)
      }
    })

    it('never repeats a row or column category and never uses excluded games', async () => {
      const { store } = await setup(seed)
      const grid = store.getState().gridObjectReducer.gridObject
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
      const grid = store.getState().gridObjectReducer.gridObject

      for (const c of grid) {
        const expected = allVillagers.filter((v) => matches(v, c.category_row) && matches(v, c.category_col))
        expect(c.villagers.map((v) => v.id).sort()).toEqual(expected.map((v) => v.id).sort())
      }
    })

    it('gives 3 chances to cells with answers and locks empty cells', async () => {
      const { store } = await setup(seed)
      for (const c of store.getState().gridObjectReducer.gridObject) {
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
    const stats = store.getState().villagersReducer.gameStats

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
    const stats = store.getState().villagersReducer.gameStats

    expect(stats).toMatchObject({ highScore: 150, gamesFinished: 3, gamesPlayed: 5 })
    expect(stats.villagers.slice(0, 3).map((v) => v.name)).toEqual([b.name, c.name, a.name])
    expect(savedStats().villagers.slice(0, 3).map((v) => v.count)).toEqual([7, 3, 1])
  })

  it(`fills in the grid when ?${QUERY_PARAM_FILL_IN_GRID} is set`, async () => {
    window.history.replaceState({}, '', `/?${QUERY_PARAM_FILL_IN_GRID}`)
    const { store } = await setup()
    const { gridObject, selectedAnswers } = store.getState().gridObjectReducer
    const stats = store.getState().villagersReducer.gameStats

    expect(gridObject.every((c) => c.isComplete)).toBe(true)
    const answerable = gridObject.filter((c) => c.villagers.length > 0)
    expect(selectedAnswers).toHaveLength(answerable.length)
    for (const answer of selectedAnswers) {
      const target = gridObject[answer.cellIndex]
      expect(target.villagers[0]).toEqual(answer.villager)
    }
    // Setup counts it as played; GameGrid counts it as finished (see GameGrid tests)
    expect(stats).toMatchObject({ gamesFinished: 0, gamesPlayed: 1 })
  })

  it('still sets up the game when saved stats are corrupt', async () => {
    localStorage.setItem(LOCAL_STORAGE_KEY, '{not json')
    const { store, result } = await setup()
    expect(result.meta.requestStatus).toBe('fulfilled')
    expect(store.getState().gridObjectReducer.isGridSetup).toBe(true)
    expect(store.getState().villagersReducer.gameStats.gamesPlayed).toBe(0)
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
    const stats = store.getState().villagersReducer.gameStats.villagers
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
    const stats = store.getState().villagersReducer.gameStats.villagers
    expect(stats.find((v) => v.id === 'wiki:Carmen_(mouse)')?.count).toBe(4)
    expect(stats.find((v) => v.id === 'rbt16')?.count).toBe(1)
  })
})
