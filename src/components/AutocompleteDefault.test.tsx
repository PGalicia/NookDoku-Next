import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'

import AutocompleteDefault from '@/components/AutocompleteDefault'
import { addToGridObject, updateSelectedCell } from '@/redux/features/gridObjectSlice'
import { openPickAVillagerModal } from '@/redux/features/modalSlice'
import { cell, loadVillagers, makeTestStore, villager, type TestStore } from '@/test/helpers'

import type { GridObjectType } from '@/types/GridObjectType'

/**
 * Render the autocomplete as it appears inside the Pick a villager modal:
 * the full villager list loaded, a grid in place and one cell selected.
 */
function renderAutocomplete(grid: GridObjectType[], selectedCell = 0) {
  const store = makeTestStore()
  loadVillagers(store)
  store.dispatch(addToGridObject(grid))
  store.dispatch(updateSelectedCell(selectedCell))
  store.dispatch(openPickAVillagerModal())

  const utils = render(
    <Provider store={store}>
      <AutocompleteDefault />
    </Provider>,
  )
  const input = screen.getByPlaceholderText('Villager name') as HTMLInputElement
  return { store, input, ...utils }
}

function type(input: HTMLInputElement, text: string) {
  fireEvent.change(input, { target: { value: text } })
}

function submit(input: HTMLInputElement, text: string) {
  type(input, text)
  fireEvent.keyDown(input, { key: 'Enter' })
}

function suggestions() {
  return screen.queryAllByRole('listitem').map((li) => li.textContent)
}

function grid(store: TestStore) {
  return store.getState().gridObjectReducer
}

const bob = villager('Bob')
const bones = villager('Bones')

describe('AutocompleteDefault suggestions', () => {
  it('focuses the input on open', () => {
    const { input } = renderAutocomplete([cell({ villagers: [bob] })])
    expect(document.activeElement).toBe(input)
  })

  it('lists matching names, capitalized, without duplicates', () => {
    const { input } = renderAutocomplete([cell({ villagers: [bob] })])
    type(input, 'carm')
    expect(suggestions()).toEqual(['Carmen'])
  })

  it('matches anywhere in the name', () => {
    const { input } = renderAutocomplete([cell({ villagers: [bob] })])
    type(input, 'ones')
    expect(suggestions()).toContain('Bones')
  })

  it('moves the highlight with ArrowDown and submits the highlighted name', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bones] })])
    type(input, 'bo')
    const names = suggestions()
    const bonesIndex = names.indexOf('Bones')
    for (let i = 0; i < bonesIndex; i++) {
      fireEvent.keyDown(input, { key: 'ArrowDown' })
    }
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: bones }])
  })

  it('submits the clicked suggestion', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bob] })])
    type(input, 'bob')
    fireEvent.click(screen.getByText('Bob', { exact: false }).closest('li')!)
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: bob }])
  })

  it('does nothing on Enter when there are no suggestions', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bob] })])
    submit(input, 'zzzz')
    expect(grid(store).gridObject[0].currentScore).toBe(3)
    expect(grid(store).hasGameStarted).toBe(false)
  })
})

describe('AutocompleteDefault answering', () => {
  it('records a correct answer, scores it, counts the villager and closes the modal', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bob, bones] })])
    submit(input, 'bob')

    const state = store.getState()
    expect(state.gridObjectReducer.selectedAnswers).toEqual([{ cellIndex: 0, villager: bob }])
    expect(state.gridObjectReducer.gridObject[0].isComplete).toBe(true)
    expect(state.gridObjectReducer.currentPlayerScore).toBe(30)
    expect(state.villagersReducer.gameStats.villagers[0]).toMatchObject({ name: 'Bob', count: 1 })
    expect(state.modalReducer.isPickAVillagerModalActive).toBe(false)
  })

  it('takes a chance away for a wrong answer and keeps the modal open', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bob] })])
    submit(input, 'bones')

    const state = store.getState()
    expect(state.gridObjectReducer.gridObject[0].currentScore).toBe(2)
    expect(state.gridObjectReducer.selectedAnswers).toEqual([])
    expect(state.modalReducer.isPickAVillagerModalActive).toBe(true)
  })

  it('locks the cell with no points and closes the modal after three wrong answers', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bob] })])
    submit(input, 'bones')
    submit(input, 'bones')
    submit(input, 'bones')

    const state = store.getState()
    expect(state.gridObjectReducer.gridObject[0]).toMatchObject({ currentScore: 0, isComplete: true })
    expect(state.gridObjectReducer.currentPlayerScore).toBe(0)
    expect(state.modalReducer.isPickAVillagerModalActive).toBe(false)
  })

  it('counts a game as played on the first answer only', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bob] })])
    submit(input, 'bones')
    submit(input, 'bones')

    expect(store.getState().gridObjectReducer.hasGameStarted).toBe(true)
    expect(store.getState().villagersReducer.gameStats.gamesPlayed).toBe(1)
  })
})

describe('AutocompleteDefault known bugs (fixed in the bug-fix PR)', () => {
  // Suggestions strip accents ("etoile") but the lookup compares against "étoile".
  it.fails.each(['Étoile', 'Renée'])('accepts %s, whose name has an accent', (name) => {
    const target = villager(name)
    const { store, input } = renderAutocomplete([cell({ villagers: [target] })])
    submit(input, name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: target }])
  })

  // Names are de-duplicated and looked up by name, so answering "carmen" on a mouse-Carmen
  // cell is accepted but records the rabbit Carmen (wrong image and wrong stats).
  it.fails('records the mouse Carmen, not the rabbit Carmen who shares the name', () => {
    const mouseCarmen = villager('Carmen', 'Mouse')
    const { store, input } = renderAutocomplete([cell({ villagers: [mouseCarmen] })])
    submit(input, 'carmen')
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: mouseCarmen }])
  })

  // The input is matched against lowercase names without lowercasing the input.
  it.fails('matches regardless of the case typed', () => {
    const { input } = renderAutocomplete([cell({ villagers: [bob] })])
    type(input, 'Bob')
    expect(suggestions()).toContain('Bob')
  })

  // The highlight can move above the first suggestion; Enter then reads
  // suggestions[-1] and throws inside the key handler.
  it.fails('keeps the highlight on the list when pressing ArrowUp at the top', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bob] })])
    const handlerErrors: unknown[] = []
    const captureError = (event: ErrorEvent) => {
      event.preventDefault()
      handlerErrors.push(event.error)
    }
    window.addEventListener('error', captureError)
    try {
      type(input, 'bob')
      fireEvent.keyDown(input, { key: 'ArrowUp' })
      fireEvent.keyDown(input, { key: 'Enter' })
    } finally {
      window.removeEventListener('error', captureError)
    }
    expect(handlerErrors).toEqual([])
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: bob }])
  })

  // Rule: a villager can only be used once per grid.
  it.fails('rejects a villager already used in another cell', () => {
    const { store, input } = renderAutocomplete([
      cell({ row: 0, col: 0, villagers: [bob] }),
      cell({ row: 0, col: 1, villagers: [bob, bones] }),
    ])
    submit(input, 'bob')
    store.dispatch(updateSelectedCell(1))
    store.dispatch(openPickAVillagerModal())
    submit(input, 'bob')
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: bob }])
  })
})
