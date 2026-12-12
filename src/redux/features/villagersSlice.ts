import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { QUERY_PARAM_FILL_IN_GRID } from '@/constants/GridSettings'
import { BUNDLED_VILLAGERS } from '@/constants/villagers'
import { generateGrid, prefilledAnswers } from '@/lib/game/grid'
import { withStableIds } from '@/lib/game/villagers'
import { createInitialStats, loadStats, recordVillagerPick, saveStats, sortVillagersByCount } from '@/lib/stats/stats'

import type { Answer, GridCell } from '@/types/grid'
import type { GameStats, Villager } from '@/types/villager'

export type SetupStatus = 'idle' | 'pending' | 'ready'

type VillagersState = {
  allVillagers: Villager[]
  gameStats: GameStats
  setupStatus: SetupStatus
}

const initialState: VillagersState = {
  allVillagers: [],
  gameStats: createInitialStats([]),
  setupStatus: 'idle',
}

/**
 * Build a new game and load the saved stats.
 *
 * Everything is returned in one action (the grid slice handles it too), so no
 * component ever sees the new grid before the saved stats are loaded. Runs once:
 * a second dispatch (React strict mode runs effects twice in development) is skipped.
 */
type SetupResult = {
  allVillagers: Villager[]
  gameStats: GameStats
  grid: GridCell[]
  answers: Answer[]
}

export const setupGame = createAsyncThunk<SetupResult, void, { state: { villagers: VillagersState } }>(
  'villagers/setupGame',
  async () => {
    // Bundled data (refresh with `npm run data:villagers`). Older-game villagers
    // have no id in the data, so give them one.
    const villagersData = withStableIds(BUNDLED_VILLAGERS)

    // Debug mode: ?fillInGrid starts the game already solved
    const isPrefilled = new URLSearchParams(window.location.search).get(QUERY_PARAM_FILL_IN_GRID) !== null

    const { grid } = generateGrid(villagersData, { prefilled: isPrefilled })

    const savedStats = loadStats(localStorage, villagersData)
    const gameStats: GameStats = {
      ...savedStats,
      // A pre-filled game counts as played here; the game-over listener counts it
      // as finished, the same way it does for any completed grid
      gamesPlayed: savedStats.gamesPlayed + (isPrefilled ? 1 : 0),
      villagers: sortVillagersByCount(savedStats.villagers),
    }
    saveStats(localStorage, gameStats)

    return {
      allVillagers: villagersData,
      gameStats,
      grid,
      answers: isPrefilled ? prefilledAnswers(grid) : [],
    }
  },
  {
    condition: (_, { getState }) => getState().villagers.setupStatus === 'idle',
  },
)

export const villagers = createSlice({
  name: 'villagers',
  initialState,
  reducers: {
    recordPick: (state, { payload: villagerId }: PayloadAction<string>) => {
      const updated = recordVillagerPick(state.gameStats, villagerId)
      if (updated) {
        state.gameStats = updated
      }
    },
    countGamePlayed: (state) => {
      state.gameStats.gamesPlayed++
    },
    countGameFinished: (state) => {
      state.gameStats.gamesFinished++
    },
    setTopScore: (state, { payload: score }: PayloadAction<number>) => {
      state.gameStats.highScore = score
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(setupGame.pending, (state) => {
        state.setupStatus = 'pending'
      })
      .addCase(setupGame.fulfilled, (state, { payload }) => {
        state.allVillagers = payload.allVillagers
        state.gameStats = payload.gameStats
        state.setupStatus = 'ready'
      })
      .addCase(setupGame.rejected, (state) => {
        state.setupStatus = 'idle'
      })
  },
})

export const {
  recordPick,
  countGamePlayed,
  countGameFinished,
  setTopScore,
} = villagers.actions
export default villagers.reducer
