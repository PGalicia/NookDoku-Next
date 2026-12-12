import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { QUERY_PARAM_FILL_IN_GRID } from '@/constants/GridSettings'
import villagerData from '@/constants/villagers.json'
import { generateGrid, prefilledAnswers } from '@/lib/game/grid'
import { withStableIds } from '@/lib/game/villagers'
import { createInitialStats, loadStats, recordVillagerPick, saveStats, sortVillagersByCount } from '@/lib/stats/stats'

import type { GameStatsType, VillagerType } from '@/types/VillagerType'

export type SetupStatus = 'idle' | 'pending' | 'ready'

type VillagersState = {
  allVillagersData: VillagerType[]
  gameStats: GameStatsType
  setupStatus: SetupStatus
}

const initialState: VillagersState = {
  allVillagersData: [],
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
export const setupVillagerStore = createAsyncThunk(
  'villagers/setupVillagerStore',
  async () => {
    // Bundled data (refresh with `npm run data:villagers`). Older-game villagers
    // have no id in the data, so give them one.
    const villagersData = withStableIds(villagerData as VillagerType[])

    // Debug mode: ?fillInGrid starts the game already solved
    const isGridFilledIn = new URLSearchParams(window.location.search).get(QUERY_PARAM_FILL_IN_GRID) !== null

    const { grid } = generateGrid(villagersData, { prefilled: isGridFilledIn })

    const savedStats = loadStats(localStorage, villagersData)
    const gameStats: GameStatsType = {
      ...savedStats,
      // A pre-filled game counts as played here; the game-over listener counts it
      // as finished, the same way it does for any completed grid
      gamesPlayed: savedStats.gamesPlayed + (isGridFilledIn ? 1 : 0),
      villagers: sortVillagersByCount(savedStats.villagers),
    }
    saveStats(localStorage, gameStats)

    return {
      allVillagersData: villagersData,
      gameStats,
      grid,
      selectedAnswers: isGridFilledIn ? prefilledAnswers(grid) : [],
    }
  },
  {
    condition: (_, { getState }) => (getState() as { villagers: VillagersState }).villagers.setupStatus === 'idle',
  },
)

export const villagers = createSlice({
  name: 'villagers',
  initialState,
  reducers: {
    increaseVillagerStat: (state, { payload: villagerId }: PayloadAction<string>) => {
      const updated = recordVillagerPick(state.gameStats, villagerId)
      if (updated) {
        state.gameStats = updated
      }
    },
    increaseGamesPlayedStat: (state) => {
      state.gameStats.gamesPlayed++
    },
    increaseGamesFinishedStat: (state) => {
      state.gameStats.gamesFinished++
    },
    updateTopScore: (state, { payload: score }: PayloadAction<number>) => {
      state.gameStats.highScore = score
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(setupVillagerStore.pending, (state) => {
        state.setupStatus = 'pending'
      })
      .addCase(setupVillagerStore.fulfilled, (state, { payload }) => {
        state.allVillagersData = payload.allVillagersData
        state.gameStats = payload.gameStats
        state.setupStatus = 'ready'
      })
      .addCase(setupVillagerStore.rejected, (state) => {
        state.setupStatus = 'idle'
      })
  },
})

export const {
  increaseVillagerStat,
  increaseGamesPlayedStat,
  increaseGamesFinishedStat,
  updateTopScore,
} = villagers.actions
export default villagers.reducer
