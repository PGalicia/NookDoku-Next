import { combineReducers, configureStore } from '@reduxjs/toolkit'

import villagers from '@/redux/features/villagersSlice'
import grid from '@/redux/features/gridObjectSlice'
import modal from '@/redux/features/modalSlice'
import { listenerMiddleware } from '@/redux/listeners'

const rootReducer = combineReducers({ villagers, grid, modal })

export type RootState = ReturnType<typeof rootReducer>

/**
 * Create a store. Each app instance (and each test) gets its own, as Redux
 * recommends for the Next.js App Router, instead of sharing a module-level one.
 */
export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listenerMiddleware.middleware),
  })
}

export type AppStore = ReturnType<typeof makeStore>
export type AppDispatch = AppStore['dispatch']
