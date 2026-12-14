import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { Provider } from 'react-redux'
import { describe, expect, it, vi } from 'vitest'

import PickVillagerDialog from '@/components/PickVillagerDialog'
import { selectCell } from '@/redux/features/gridSlice'
import { openPickAVillagerModal } from '@/redux/features/modalSlice'
import { cell, loadVillagers, makeTestStore, villager, type TestStore } from '@/test/helpers'

import type { GridCell } from '@/types/grid'

/** The pick dialog open on one cell, with the full villager list loaded. */
function renderDialog(grid: GridCell[], selectedCell = 0) {
  const store = makeTestStore()
  loadVillagers(store, { grid })
  store.dispatch(selectCell(selectedCell))
  store.dispatch(openPickAVillagerModal())
  const announce = vi.fn()
  render(
    <Provider store={store}>
      <PickVillagerDialog announce={announce} />
    </Provider>,
  )
  const input = screen.getByRole('combobox') as HTMLInputElement
  return { store, input, announce }
}

function type(input: HTMLInputElement, text: string) {
  fireEvent.change(input, { target: { value: text } })
}

function submit(input: HTMLInputElement, text: string) {
  type(input, text)
  fireEvent.keyDown(input, { key: 'Enter' })
}

const suggestions = () => screen.queryAllByRole('option').map((option) => option.textContent)
const grid = (store: TestStore) => store.getState().grid
const imagesButton = () => screen.queryByRole('button', { name: 'Show possible villagers' }) as HTMLButtonElement | null
const nameButton = () => screen.queryByRole('button', { name: 'Show name hint' }) as HTMLButtonElement | null

const bob = villager('Bob')
const bones = villager('Bones')

describe('PickVillagerDialog header', () => {
  it('names the cell categories and the chances left', () => {
    renderDialog([cell({ villagers: [bob, bones] })])
    expect(screen.getByRole('heading', { name: /Cat.*Lazy/ })).toBeTruthy()
    expect(screen.getByText(/3 chances left/)).toBeTruthy()
  })

  it('marks a cell only one villager fits as double points', () => {
    renderDialog([cell({ villagers: [bob] })])
    expect(screen.getByText(/Only one villager fits: double points/)).toBeTruthy()
  })

  it('clears the selected cell and closes from the Close button', () => {
    const { store } = renderDialog([cell({ villagers: [bob] })])
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(grid(store).selectedCellIndex).toBe(-1)
    expect(store.getState().modal.isPickAVillagerModalActive).toBe(false)
  })
})

describe('PickVillagerDialog search', () => {
  it('focuses the search box on open', () => {
    const { input } = renderDialog([cell({ villagers: [bob] })])
    expect(document.activeElement).toBe(input)
  })

  it('lists matching names, as written, without duplicates', () => {
    const { input } = renderDialog([cell({ villagers: [bob] })])
    type(input, 'carm')
    expect(suggestions()).toEqual(['Carmen'])
    type(input, 'etoi')
    expect(suggestions()).toEqual(['Étoile'])
    type(input, 'big t')
    expect(suggestions()).toEqual(['Big Top'])
  })

  it('matches anywhere in the name and ignores case', () => {
    const { input } = renderDialog([cell({ villagers: [bob] })])
    type(input, 'ONES')
    expect(suggestions()).toContain('Bones')
  })

  it('underlines the typed part of each suggestion', () => {
    const { input } = renderDialog([cell({ villagers: [bob] })])
    type(input, 'ETO')
    expect(screen.getByText('Éto').className).toContain('underline')
  })

  it('says when nothing matches and does nothing on Enter', () => {
    const { store, input } = renderDialog([cell({ villagers: [bob] })])
    submit(input, 'zzzz')
    expect(screen.getByRole('status').textContent).toMatch(/No villager named/)
    expect(grid(store).cells[0].currentScore).toBe(3)
    expect(grid(store).hasGameStarted).toBe(false)
  })

  it('moves the highlight with the arrow keys, staying inside the list', () => {
    const { store, input } = renderDialog([cell({ villagers: [bones] })])
    type(input, 'bo')
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    const target = suggestions().indexOf('Bones')
    const count = screen.getAllByRole('option').length
    for (let i = 0; i < count + 3; i++) {
      fireEvent.keyDown(input, { key: 'ArrowDown' })
    }
    const options = screen.getAllByRole('option')
    expect(options.at(-1)?.getAttribute('aria-selected')).toBe('true')
    // Back up to Bones and pick it
    for (let i = options.length - 1; i > target; i--) {
      fireEvent.keyDown(input, { key: 'ArrowUp' })
    }
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(grid(store).answers).toEqual([{ cellIndex: 0, villager: bones }])
  })

  it('picks the clicked suggestion', () => {
    const { store, input } = renderDialog([cell({ villagers: [bones] })])
    type(input, 'bo')
    fireEvent.click(screen.getByRole('option', { name: 'Bones' }))
    expect(grid(store).answers).toEqual([{ cellIndex: 0, villager: bones }])
  })
})

describe('PickVillagerDialog answering', () => {
  it('records a correct answer, scores it, counts the villager, closes and announces it', () => {
    const { store, input, announce } = renderDialog([cell({ villagers: [bob, bones] })])
    submit(input, 'bob')

    const state = store.getState()
    expect(state.grid.answers).toEqual([{ cellIndex: 0, villager: bob }])
    expect(state.grid.cells[0].isComplete).toBe(true)
    expect(state.grid.score).toBe(30)
    expect(state.villagers.gameStats.villagers[0]).toMatchObject({ name: 'Bob', count: 1 })
    expect(state.modal.isPickAVillagerModalActive).toBe(false)
    expect(announce).toHaveBeenCalledWith(expect.stringMatching(/Correct! Bob fits Cat · Lazy\. Plus 30 points/))
  })

  it('takes a chance for a wrong answer, says so in words and stays open', () => {
    const { store, input } = renderDialog([cell({ villagers: [bob] })])
    submit(input, 'bones')

    const state = store.getState()
    expect(state.grid.cells[0].currentScore).toBe(2)
    expect(state.grid.answers).toEqual([])
    expect(state.modal.isPickAVillagerModalActive).toBe(true)
    expect(screen.getByRole('alert').textContent).toMatch(/Wrong: Bones doesn’t fit Cat · Lazy\. You have 2 chances left/)
  })

  it('locks the cell with no points and closes after three wrong answers', () => {
    const { store, input, announce } = renderDialog([cell({ villagers: [bob] })])
    submit(input, 'bones')
    submit(input, 'bones')
    submit(input, 'bones')

    const state = store.getState()
    expect(state.grid.cells[0]).toMatchObject({ currentScore: 0, isComplete: true })
    expect(state.grid.score).toBe(0)
    expect(state.modal.isPickAVillagerModalActive).toBe(false)
    expect(announce).toHaveBeenCalledWith(expect.stringMatching(/Out of chances/))
  })

  it('counts a game as played on the first guess only', () => {
    const { store, input } = renderDialog([cell({ villagers: [bob] })])
    submit(input, 'bones')
    submit(input, 'bones')
    expect(store.getState().grid.hasGameStarted).toBe(true)
    expect(store.getState().villagers.gameStats.gamesPlayed).toBe(1)
  })

  it.each(['Étoile', 'Jūbei', 'Renée', 'Viché'])('accepts %s, whose name has an accent, typed without it', (name) => {
    const target = villager(name)
    const { store, input } = renderDialog([cell({ villagers: [target] })])
    submit(input, name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase())
    expect(grid(store).answers).toEqual([{ cellIndex: 0, villager: target }])
  })

  it.each([
    ['Mouse', 'Rabbit'],
    ['Rabbit', 'Mouse'],
  ])('records the %s Carmen, not the %s Carmen who shares the name', (fits, other) => {
    const target = villager('Carmen', fits)
    const { store, input } = renderDialog([cell({ villagers: [target] })])
    submit(input, 'carmen')

    expect(grid(store).answers).toEqual([{ cellIndex: 0, villager: target }])
    const stats = store.getState().villagers.gameStats.villagers
    expect(stats.find((v) => v.id === target.id)?.count).toBe(1)
    expect(stats.find((v) => v.id === villager('Carmen', other).id)?.count).toBe(0)
  })
})

describe('PickVillagerDialog one use per villager', () => {
  function answerThenOpen(secondCellVillagers: ReturnType<typeof villager>[]) {
    const rendered = renderDialog([
      cell({ row: 0, col: 0, villagers: [bob] }),
      cell({ row: 0, col: 1, villagers: secondCellVillagers }),
    ])
    submit(rendered.input, 'bob')
    act(() => {
      rendered.store.dispatch(selectCell(1))
      rendered.store.dispatch(openPickAVillagerModal())
    })
    return { ...rendered, input: screen.getByRole('combobox') as HTMLInputElement }
  }

  it('hides a villager already used in another cell', () => {
    const { input } = answerThenOpen([bob, bones])
    type(input, 'bo')
    expect(suggestions()).not.toContain('Bob')
    expect(suggestions()).toContain('Bones')
  })

  it('does not record or charge anything when the only match is already used', () => {
    const { store, input } = answerThenOpen([bob, bones])
    submit(input, 'bob')
    expect(grid(store).answers).toEqual([{ cellIndex: 0, villager: bob }])
    expect(grid(store).cells[1].currentScore).toBe(3)
  })

  it('still offers the other villager who shares a used name', () => {
    const rabbit = villager('Carmen', 'Rabbit')
    const mouse = villager('Carmen', 'Mouse')
    const { store, input } = renderDialog([
      cell({ row: 0, col: 0, villagers: [rabbit] }),
      cell({ row: 0, col: 1, villagers: [mouse] }),
    ])
    submit(input, 'carmen')
    act(() => {
      store.dispatch(selectCell(1))
      store.dispatch(openPickAVillagerModal())
    })
    submit(screen.getByRole('combobox') as HTMLInputElement, 'carmen')

    expect(grid(store).answers).toEqual([
      { cellIndex: 0, villager: rabbit },
      { cellIndex: 1, villager: mouse },
    ])
  })
})

describe('PickVillagerDialog hints', () => {
  it('costs one chance to show the possible villagers, then marks that hint used', () => {
    const { store } = renderDialog([cell({ villagers: [bob, bones] })])
    expect(nameButton()?.disabled).toBe(true)

    fireEvent.click(imagesButton()!)

    expect(grid(store).cells[0]).toMatchObject({ currentScore: 2, isShowingHintImages: true })
    const pictures = within(screen.getByRole('list', { name: '2 possible villagers' })).getAllByRole('img')
    expect(pictures.map((img) => img.getAttribute('src'))).toEqual([bob.image_url, bones.image_url])
    expect(pictures.map((img) => img.getAttribute('alt'))).toEqual(['Possible villager 1 of 2', 'Possible villager 2 of 2'])
    expect(imagesButton()).toBeNull()
    expect(screen.getByText('Possible villagers shown')).toBeTruthy()
    expect(nameButton()?.disabled).toBe(false)
  })

  it('costs one more chance to show the first letter of each name', () => {
    const { store } = renderDialog([cell({ villagers: [bob, bones] })])
    fireEvent.click(imagesButton()!)
    fireEvent.click(nameButton()!)

    expect(grid(store).cells[0]).toMatchObject({ currentScore: 1, isShowingHintName: true })
    expect(screen.getByText('B--')).toBeTruthy()
    expect(screen.getByText('B----')).toBeTruthy()
    expect(nameButton()).toBeNull()
  })

  it('keeps spaces when masking a name', () => {
    const bigTop = villager('Big Top')
    renderDialog([cell({ villagers: [bigTop], isShowingHintImages: true, isShowingHintName: true, currentScore: 1 })])
    expect(screen.getByText('B-- ---')).toBeTruthy()
  })

  it('disables the hints with one chance left, so a hint can never lock the cell', () => {
    renderDialog([cell({ villagers: [bob], currentScore: 1 })])
    expect(imagesButton()?.disabled).toBe(true)
    expect(screen.getByText(/Hints need at least 2 chances left/)).toBeTruthy()
  })
})
