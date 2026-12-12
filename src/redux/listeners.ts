import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'

import { isGameComplete } from '@/lib/game/scoring'
import { saveStats } from '@/lib/stats/stats'
import { finishGame } from '@/redux/features/gridSlice'
import {
  countGameFinished,
  countGamePlayed,
  recordPick,
  setTopScore,
} from '@/redux/features/villagersSlice'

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
  matcher: isAnyOf(recordPick, countGamePlayed, countGameFinished, setTopScore),
  effect: (_, api) => {
    const { setupStatus, gameStats } = api.getState().villagers
    if (setupStatus === 'ready') {
      saveStats(localStorage, gameStats)
    }
  },
})

// Game over: the first time every cell is complete, count the game as finished and
// keep the top score. `isGameOver` makes this run once per game.
startAppListening({
  predicate: (_, currentState) => {
    const { cells, isGameOver } = currentState.grid
    return !isGameOver && cells.length > 0 && isGameComplete(cells)
  },
  effect: (_, api) => {
    api.dispatch(finishGame())
    api.dispatch(countGameFinished())

    const { grid, villagers } = api.getState()
    if (grid.score > villagers.gameStats.highScore) {
      api.dispatch(setTopScore(grid.score))
    }
  },
})
