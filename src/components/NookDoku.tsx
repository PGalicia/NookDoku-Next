'use client'

import { useEffect, useState } from 'react'
import { Provider } from 'react-redux'

import { makeFixtureStore, type UiState } from '@/components/dev/uiStateFixtures'
import GameScreen from '@/components/GameScreen'
import { ReduxProvider } from '@/redux/provider'
import { makeStore } from '@/redux/store'

/** Leave a forced preview state for the real game. */
function exitPreview() {
  window.location.assign(window.location.pathname)
}

/** One game: its own store, dealt on mount. A new game remounts this with a fresh store. */
function LiveGame({ onNewGame }: { onNewGame: () => void }) {
  return (
    <ReduxProvider>
      <GameScreen onNewGame={onNewGame} setupOnMount />
    </ReduxProvider>
  )
}

/** Development-only preview of a screen state, with in-memory fixture data. */
function PreviewState({ state }: { state: UiState }) {
  // Fixtures deal a random grid, so build them in the browser only (the server renders loading)
  const [store, setStore] = useState(makeStore)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStore(makeFixtureStore(state))
  }, [state])
  return (
    <Provider store={store}>
      <GameScreen
        onNewGame={exitPreview}
        forcedError={state === 'error'}
        onRetry={exitPreview}
        openStatsOnMount={state === 'empty'}
      />
    </Provider>
  )
}

/** The app root. `uiState` is only ever set in development (see page.tsx). */
export default function NookDoku({ uiState }: { uiState: UiState | null }) {
  const [round, setRound] = useState(0)

  if (uiState) {
    return <PreviewState state={uiState} />
  }
  return <LiveGame key={round} onNewGame={() => setRound((n) => n + 1)} />
}
