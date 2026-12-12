import { describe, expect, it } from 'vitest'
import { act, fireEvent, render, screen } from '@testing-library/react'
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

describe('AutocompleteDefault names', () => {
  it.each(['Étoile', 'Jūbei', 'Renée', 'Viché'])('accepts %s, whose name has an accent, typed without it', (name) => {
    const target = villager(name)
    const { store, input } = renderAutocomplete([cell({ villagers: [target] })])
    submit(input, name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: target }])
  })

  it('shows names as written, with accents and capitals', () => {
    const { input } = renderAutocomplete([cell({ villagers: [bob] })])
    type(input, 'etoi')
    expect(suggestions()).toEqual(['Étoile'])
    type(input, 'big t')
    expect(suggestions()).toEqual(['Big Top'])
  })

  it('matches regardless of the case typed', () => {
    const { input } = renderAutocomplete([cell({ villagers: [bob] })])
    type(input, 'Bob')
    expect(suggestions()).toContain('Bob')
  })

  it('underlines the typed part of each suggestion', () => {
    const { input } = renderAutocomplete([cell({ villagers: [bob] })])
    type(input, 'ETO')
    expect(screen.getByText('Éto').className).toBe('underline')
  })

  it.each([
    ['Mouse', 'Rabbit'],
    ['Rabbit', 'Mouse'],
  ])('records the %s Carmen, not the %s Carmen who shares the name', (fits, other) => {
    const target = villager('Carmen', fits)
    const { store, input } = renderAutocomplete([cell({ villagers: [target] })])
    submit(input, 'carmen')

    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: target }])
    const stats = store.getState().villagersReducer.gameStats.villagers
    expect(stats.find((v) => v.id === target.id)?.count).toBe(1)
    expect(stats.find((v) => v.id === villager('Carmen', other).id)?.count).toBe(0)
  })
})

describe('AutocompleteDefault keyboard', () => {
  it('keeps the highlight on the first suggestion when pressing ArrowUp at the top', () => {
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

  it('keeps the highlight on the last suggestion when pressing ArrowDown at the bottom', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bones] })])
    type(input, 'bones')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: bones }])
  })

  it('submits the clicked row even without hovering it first', () => {
    const { store, input } = renderAutocomplete([cell({ villagers: [bones] })])
    type(input, 'bo')
    fireEvent.click(screen.getAllByRole('listitem')[suggestions().indexOf('Bones')])
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: bones }])
  })
})

describe('AutocompleteDefault one use per villager', () => {
  function answerThenOpen(secondCellVillagers: ReturnType<typeof villager>[]) {
    const rendered = renderAutocomplete([
      cell({ row: 0, col: 0, villagers: [bob] }),
      cell({ row: 0, col: 1, villagers: secondCellVillagers }),
    ])
    submit(rendered.input, 'bob')
    act(() => {
      rendered.store.dispatch(updateSelectedCell(1))
      rendered.store.dispatch(openPickAVillagerModal())
    })
    return rendered
  }

  it('hides a villager already used in another cell from the suggestions', () => {
    const { input } = answerThenOpen([bob, bones])
    type(input, 'bo')
    expect(suggestions()).not.toContain('Bob')
    expect(suggestions()).toContain('Bones')
  })

  it('does not record or charge anything when the only match is already used', () => {
    const { store, input } = answerThenOpen([bob, bones])
    submit(input, 'bob')
    expect(grid(store).selectedAnswers).toEqual([{ cellIndex: 0, villager: bob }])
    expect(grid(store).gridObject[1].currentScore).toBe(3)
  })

  it('still offers the other villager who shares a used name', () => {
    const rabbit = villager('Carmen', 'Rabbit')
    const mouse = villager('Carmen', 'Mouse')
    const { store, input } = renderAutocomplete([
      cell({ row: 0, col: 0, villagers: [rabbit] }),
      cell({ row: 0, col: 1, villagers: [mouse] }),
    ])
    submit(input, 'carmen')
    act(() => {
      store.dispatch(updateSelectedCell(1))
    })
    submit(input, 'carmen')

    expect(grid(store).selectedAnswers).toEqual([
      { cellIndex: 0, villager: rabbit },
      { cellIndex: 1, villager: mouse },
    ])
  })
})
