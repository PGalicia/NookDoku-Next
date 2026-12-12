/**
 * Imports
 */
// Redux
import {
  createSlice,
  createAsyncThunk,
  current,
  PayloadAction
} from '@reduxjs/toolkit'

// Types
import type { VillagerType, GameStatsType } from '@/types/VillagerType'
import type { CategoriesType } from '@/types/CategoriesType'

// Constants
import { QUERY_PARAM_FILL_IN_GRID } from '@/constants/GridSettings'
import villagerData from '@/constants/villagers.json'

// Game logic
import { generateGrid, prefilledAnswers } from '@/lib/game/grid'
import { loadStats, recordVillagerPick, saveStats, sortVillagersByCount } from '@/lib/stats/stats'
import { withStableIds } from '@/lib/game/villagers'

/**
 * Initial State
 */
const initialState = {
  allVillagersData: [] as VillagerType[],
  gameStats: {} as GameStatsType,
  gridCategories: {} as CategoriesType
}

/**
 * Slice
 */
export const villagers = createSlice({
  name: 'villagers',
  initialState,
  reducers: {
    increaseVillagerStat: (state, villagerId: PayloadAction<string>) => {
      const updated = recordVillagerPick(current(state.gameStats), villagerId.payload)

      if (updated) {
        saveStats(localStorage, updated)
        state.gameStats = updated
      }
    },
    increaseGamesPlayedStat: (state) => {
      state.gameStats.gamesPlayed++
      saveStats(localStorage, current(state.gameStats))
    },
    increaseGamesFinishedStat: (state) => {
      state.gameStats.gamesFinished++
      saveStats(localStorage, current(state.gameStats))
    },
    updateTopScore: (state, score: PayloadAction<number>) => {
      state.gameStats.highScore = score.payload
      saveStats(localStorage, current(state.gameStats))
    }
  },
  extraReducers: (builder) => {
    builder.addCase(setupVillagerStore.fulfilled, (state, { payload }) => {
      state.allVillagersData = payload.allVillagersData
      state.gridCategories = payload.gridCategories
      state.gameStats = payload.gameStats
    })
  }
})

export const setupVillagerStore = createAsyncThunk(
  'villagers/setupVillagerStore',
  // Everything is returned in one action (the grid slice handles it too), so no
  // component ever sees the new grid before the saved stats are loaded.
  async () => {
    // Bundled data (refresh with `npm run data:villagers`). Older-game villagers
    // have no id in the data, so give them one.
    const villagersData = withStableIds(villagerData as VillagerType[])

    // Debug mode: ?fillInGrid starts the game already solved
    const isGridFilledIn = new URLSearchParams(window.location.search).get(QUERY_PARAM_FILL_IN_GRID) !== null

    const { grid, categories } = generateGrid(villagersData, { prefilled: isGridFilledIn })

    const savedStats = loadStats(localStorage, villagersData)
    const gameStats: GameStatsType = {
      ...savedStats,
      // A pre-filled game counts as played here; GameGrid counts it as finished,
      // the same way it does for any completed grid
      gamesPlayed: savedStats.gamesPlayed + (isGridFilledIn ? 1 : 0),
      villagers: sortVillagersByCount(savedStats.villagers)
    }
    saveStats(localStorage, gameStats)

    return {
      allVillagersData: villagersData,
      gridCategories: categories,
      gameStats,
      grid,
      selectedAnswers: isGridFilledIn ? prefilledAnswers(grid) : []
    }
  }
)

export const {
  increaseVillagerStat,
  increaseGamesPlayedStat,
  increaseGamesFinishedStat,
  updateTopScore
} = villagers.actions
export default villagers.reducer
