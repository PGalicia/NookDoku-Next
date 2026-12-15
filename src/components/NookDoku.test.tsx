import { fireEvent, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import NookDoku from '@/components/NookDoku'
import { QUERY_PARAM_FILL_IN_GRID } from '@/constants/GridSettings'
import { LOCAL_STORAGE_KEY } from '@/constants/LocalStorageKey'
import { seededRandom } from '@/test/helpers'

import type { UiState } from '@/components/dev/uiStateFixtures'

// The app runs in React strict mode, which in development mounts components and runs
// effects twice to surface unsafe side effects. Setup and stats must still happen once.

/** The record card as the player sees it, e.g. { played: 1, finished: 0 }. */
function shownRecord() {
  const card = screen.getByRole('heading', { name: 'Your record' }).parentElement!
  const value = (label: string) => Number(card.textContent?.match(new RegExp(`${label}([\\d,]+)`))?.[1].replace(/,/g, ''))
  return { played: value('Games played'), finished: value('Games finished') }
}

function renderApp(uiState: UiState | null = null) {
  return render(
    <StrictMode>
      <NookDoku uiState={uiState} />
    </StrictMode>,
  )
}

describe('NookDoku in strict mode', () => {
  it('sets up one game and counts nothing before the player answers', async () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
    renderApp()

    expect((await screen.findAllByRole('button', { name: /chances? left|locked/ })).length).toBe(9)
    const stats = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)!)
    expect(stats).toMatchObject({ gamesPlayed: 0, gamesFinished: 0 })
    expect(shownRecord()).toEqual({ played: 0, finished: 0 })
  })

  it(`counts a ?${QUERY_PARAM_FILL_IN_GRID} game as played once and finished once`, async () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
    window.history.replaceState({}, '', `/?${QUERY_PARAM_FILL_IN_GRID}`)
    renderApp()

    expect(await screen.findByText('Final score')).toBeTruthy()
    // What is saved and what is shown must agree
    const stats = JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)!)
    expect(stats).toMatchObject({ gamesPlayed: 1, gamesFinished: 1 })
    expect(shownRecord()).toEqual({ played: 1, finished: 1 })
  })

  it('deals a new grid from Play again without counting another game', async () => {
    vi.spyOn(Math, 'random').mockImplementation(seededRandom(1))
    window.history.replaceState({}, '', `/?${QUERY_PARAM_FILL_IN_GRID}`)
    renderApp()

    fireEvent.click(await screen.findByRole('button', { name: 'Play again' }))
    // Still ?fillInGrid in the URL, so the new grid is pre-filled too and counts once more
    expect(await screen.findByText('Final score')).toBeTruthy()
    expect(JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)!)).toMatchObject({ gamesPlayed: 2, gamesFinished: 2 })
  })
})

describe('NookDoku preview states', () => {
  it.each<UiState>(['empty', 'worst'])('never writes the %s fixture to localStorage', async (state) => {
    localStorage.setItem(LOCAL_STORAGE_KEY, 'real stats')
    renderApp(state)
    await screen.findAllByRole('button', { name: /Lazy|Sisterly|Cranky|Female|Male|Jock|Smug|Snooty|Peppy|Normal/ })
    expect(localStorage.getItem(LOCAL_STORAGE_KEY)).toBe('real stats')
  })

  it('shows the worst case as a finished game with large stats', async () => {
    renderApp('worst')
    expect(await screen.findByText('Final score')).toBeTruthy()
    expect(screen.getByText('1,234,567')).toBeTruthy()
    expect(screen.getByText('Happy Home Designer')).toBeTruthy()
  })

  it('shows the setup error with Retry', () => {
    renderApp('error')
    expect(screen.getByRole('alert').textContent).toMatch(/couldn’t set up the game/)
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
  })

  it('stays loading', () => {
    renderApp('loading')
    expect(screen.getByText('Loading the game…')).toBeTruthy()
  })
})
