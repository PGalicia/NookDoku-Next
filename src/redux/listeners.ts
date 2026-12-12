import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'

import {
  increaseGamesFinishedStat,
  increaseGamesPlayedStat,
  increaseVillagerStat,
  updateTopScore,
} from '@/redux/features/villagersSlice'
import { updateFillInGridStatus } from '@/redux/features/gridObjectSlice'
import { isGameComplete } from '@/lib/game/scoring'
import { saveStats } from '@/lib/stats/stats'

import type { AppDispatch, RootState } from '@/redux/store'

/**
 * Side effects of state changes, kept out of reducers (which must stay pure)
 * and out of components (where React may run effects twice).
 */
export const listenerMiddleware = createListenerMiddleware()

const startAppListening = listenerMiddleware.startListening.withTypes<RootState, AppDispatch>()

// Save stats to localStorage whenever they change. Only once setup has loaded the
// saved stats, so a stray update can never overwrite them with empty ones.
startAppListening({
  matcher: isAnyOf(increaseVillagerStat, increaseGamesPlayedStat, increaseGamesFinishedStat, updateTopScore),
  effect: (_, api) => {
    const { setupStatus, gameStats } = api.getState().villagers
    if (setupStatus === 'ready') {
      saveStats(localStorage, gameStats)
    }
  },
})

// Game over: the first time every cell is complete, count the game as finished and
// keep the top score. `isGridFilledIn` makes this run once per game.
startAppListening({
  predicate: (_, currentState) => {
    const { gridObject, isGridFilledIn } = currentState.grid
    return !isGridFilledIn && gridObject.length > 0 && isGameComplete(gridObject)
  },
  effect: (_, api) => {
    api.dispatch(updateFillInGridStatus(true))
    api.dispatch(increaseGamesFinishedStat())

    const { grid, villagers } = api.getState()
    if (grid.currentPlayerScore > villagers.gameStats.highScore) {
      api.dispatch(updateTopScore(grid.currentPlayerScore))
    }
  },
})
