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
import {
  addToGridObject,
  markGridAsReady,
  addToSelectedAnswers
} from '@/redux/features/gridObjectSlice'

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
    builder.addCase(setupVillagerStore.fulfilled, (state, newState) => {
      return {
        ...state,
        ...newState.payload
      }
    })
  }
})

export const setupVillagerStore = createAsyncThunk(
  'villagers/setupVillagerStore',
  async (_, { dispatch }) => {
    let villagersData = villagerData as VillagerType[];

    // Only call if villagersData is empty and fetched in production
    if (villagersData.length === 0 && process.env.NEXT_PUBLIC_IS_DEV !== 'true') {
      await fetch('https://api.nookipedia.com/villagers', {
        headers: {
          'X-API-KEY': `${process.env.NEXT_PUBLIC_NOOKEIPEDIA_API_KEY}`
        }
      })
        .then(response => response.json())
        .then((data) => {
          if (!Array.isArray(data)) {
            throw new Error('Something went wrong in fetching villagers data')
          }
          villagersData = data
        })
        .catch(() => {
          villagersData = villagerData as VillagerType[]
        }) 
    } else {
      console.log('In development mode');
    }

    // Older-game villagers have no id in the data; give them one
    villagersData = withStableIds(villagersData)

    // Debug mode: ?fillInGrid starts the game already solved
    const isGridFilledIn = new URLSearchParams(window.location.search).get(QUERY_PARAM_FILL_IN_GRID) !== null

    const { grid, categories } = generateGrid(villagersData, { prefilled: isGridFilledIn })

    if (isGridFilledIn) {
      prefilledAnswers(grid).forEach((answer) => dispatch(addToSelectedAnswers(answer)))
    }

    const savedStats = loadStats(localStorage, villagersData)
    const gameStats: GameStatsType = {
      ...savedStats,
      // A pre-filled game counts as played and finished
      gamesFinished: savedStats.gamesFinished + (isGridFilledIn ? 1 : 0),
      gamesPlayed: savedStats.gamesPlayed + (isGridFilledIn ? 1 : 0),
      villagers: sortVillagersByCount(savedStats.villagers)
    }
    saveStats(localStorage, gameStats)

    // Update grid state
    dispatch(addToGridObject(grid));
    dispatch(markGridAsReady());

    return {
      allVillagersData: villagersData,
      gridCategories: categories,
      gameStats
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
