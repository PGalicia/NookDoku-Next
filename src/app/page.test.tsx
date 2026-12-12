import { StrictMode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

import Home from '@/app/page'
import { ReduxProvider } from '@/redux/provider'
import { LOCAL_STORAGE_KEY } from '@/constants/LocalStorageKey'
import { QUERY_PARAM_FILL_IN_GRID } from '@/constants/GridSettings'
import { seededRandom } from '@/test/helpers'

// The app runs in React strict mode, which in development mounts components and runs
// effects twice to surface unsafe side effects. Setup and stats must still happen once.
/** The statistics panel as the player sees it, e.g. { played: 1, finished: 0 }. */
function shownStats(container: HTMLElement) {
  const text = container.textContent ?? ''
  return {
    played: Number(text.match(/(\d+)Played/)?.[1]),
    finished: Number(text.match(/(\d+)Games finished/)?.[1]),
  }
}

function renderApp() {
  return render(
    <StrictMode>
      <ReduxProvider>
        <Home />
      </ReduxProvider>
    </StrictMode>,
  )
}

describe('Home page in strict mode', () => {
  it('sets up one game and counts nothing before the player answers', async () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
    const { container } = renderApp()

    expect(await screen.findByRole('button', { name: 'Reset game' })).toBeTruthy()
    const stats = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)!)
    expect(stats).toMatchObject({ gamesPlayed: 0, gamesFinished: 0 })
    expect(shownStats(container)).toEqual({ played: 0, finished: 0 })
  })

  it(`counts a ?${QUERY_PARAM_FILL_IN_GRID} game as played once and finished once`, async () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
    window.history.replaceState({}, '', `/?${QUERY_PARAM_FILL_IN_GRID}`)
    const { container } = renderApp()

    expect(await screen.findByText(/Final score/)).toBeTruthy()
    // What is saved and what is shown must agree
    const stats = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)!)
    expect(stats).toMatchObject({ gamesPlayed: 1, gamesFinished: 1 })
    expect(shownStats(container)).toEqual({ played: 1, finished: 1 })
  })
})
