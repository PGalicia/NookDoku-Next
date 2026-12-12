import { describe, expect, it } from 'vitest'

import reducer, {
  addToSelectedAnswers,
  decreaseScoreOnCurrentSelectedCell,
  markGameHasStarted,
  markThatTheTargetGridObjectIsComplete,
  selectSelectedCell,
  showCellHintImagesOnCurrentSelectedCell,
  showCellHintNamesOnCurrentSelectedCell,
  updateFillInGridStatus,
  updateSelectedCell,
} from '@/redux/features/gridObjectSlice'
import { cell, setupDone, villager } from '@/test/helpers'

type GridState = ReturnType<typeof reducer>

const bob = villager('Bob')
const bones = villager('Bones')

/** A 2-cell grid: cell 0 has two valid villagers, cell 1 has exactly one. */
function stateWithGrid(selectedCell = 0): GridState {
  let state = reducer(undefined, setupDone({
    grid: [
      cell({ row: 0, col: 0, villagers: [bob, bones] }),
      cell({ row: 0, col: 1, villagers: [bob] }),
    ],
  }))
  state = reducer(state, updateSelectedCell(selectedCell))
  return state
}

describe('gridObjectSlice initial state', () => {
  it('starts empty with nothing selected', () => {
    expect(reducer(undefined, { type: '@@init' })).toEqual({
      gridObject: [],
      currentlySelectedCell: -1,
      selectedAnswers: [],
      isGridFilledIn: false,
      isGridSetup: false,
      hasGameStarted: false,
      currentPlayerScore: 0,
    })
  })
})

describe('setup', () => {
  it('takes the grid and pre-filled answers from the finished setup and marks the grid ready', () => {
    const grid = [cell({ villagers: [bob] })]
    const answers = [{ cellIndex: 0, villager: bob }]
    const state = reducer(undefined, setupDone({ grid, selectedAnswers: answers }))
    expect(state).toMatchObject({ gridObject: grid, selectedAnswers: answers, isGridSetup: true })
  })
})

describe('simple setters', () => {
  it('flag the game as started and filled in', () => {
    let state = reducer(undefined, markGameHasStarted())
    state = reducer(state, updateFillInGridStatus(true))
    expect(state).toMatchObject({ hasGameStarted: true, isGridFilledIn: true })
  })

  it('appends selected answers', () => {
    const state = reducer(undefined, addToSelectedAnswers({ cellIndex: 4, villager: bob }))
    expect(state.selectedAnswers).toEqual([{ cellIndex: 4, villager: bob }])
  })
})

describe('selectSelectedCell', () => {
  it('returns the selected cell', () => {
    expect(selectSelectedCell({ grid: stateWithGrid(1) })?.villagers).toEqual([bob])
  })

  it('returns null when nothing is selected', () => {
    expect(selectSelectedCell({ grid: stateWithGrid(-1) })).toBeNull()
  })
})

describe('decreaseScoreOnCurrentSelectedCell', () => {
  it('takes one point off the selected cell only', () => {
    const state = reducer(stateWithGrid(0), decreaseScoreOnCurrentSelectedCell())
    expect(state.gridObject[0].currentScore).toBe(2)
    expect(state.gridObject[0].isComplete).toBe(false)
    expect(state.gridObject[1].currentScore).toBe(3)
  })

  it('locks the cell when the score reaches zero and never goes below zero', () => {
    let state = stateWithGrid(0)
    for (let i = 0; i < 5; i++) {
      state = reducer(state, decreaseScoreOnCurrentSelectedCell())
    }
    expect(state.gridObject[0].currentScore).toBe(0)
    expect(state.gridObject[0].isComplete).toBe(true)
  })

  it('does nothing when no cell is selected', () => {
    const before = stateWithGrid(-1)
    expect(reducer(before, decreaseScoreOnCurrentSelectedCell())).toEqual(before)
  })
})

describe('markThatTheTargetGridObjectIsComplete (scoring)', () => {
  it.each([
    [3, 30],
    [2, 20],
    [1, 10],
    [0, 0],
  ])('awards 10 points per remaining chance on a multi-villager cell (%i left → %i)', (remaining, points) => {
    let state = stateWithGrid(0)
    for (let i = 0; i < 3 - remaining; i++) {
      state = reducer(state, decreaseScoreOnCurrentSelectedCell())
    }
    state = reducer(state, markThatTheTargetGridObjectIsComplete())
    expect(state.gridObject[0].isComplete).toBe(true)
    expect(state.currentPlayerScore).toBe(points)
  })

  it.each([
    [3, 60],
    [2, 40],
    [1, 20],
  ])('awards 20 points per remaining chance on a single-villager cell (%i left → %i)', (remaining, points) => {
    let state = stateWithGrid(1)
    for (let i = 0; i < 3 - remaining; i++) {
      state = reducer(state, decreaseScoreOnCurrentSelectedCell())
    }
    state = reducer(state, markThatTheTargetGridObjectIsComplete())
    expect(state.currentPlayerScore).toBe(points)
  })

  it('adds to the running score across cells', () => {
    let state = reducer(stateWithGrid(0), markThatTheTargetGridObjectIsComplete())
    state = reducer(state, updateSelectedCell(1))
    state = reducer(state, markThatTheTargetGridObjectIsComplete())
    expect(state.currentPlayerScore).toBe(30 + 60)
  })

  it('does nothing when no cell is selected', () => {
    const before = stateWithGrid(-1)
    expect(reducer(before, markThatTheTargetGridObjectIsComplete())).toEqual(before)
  })
})

describe('hints', () => {
  it('shows image hints on the selected cell only', () => {
    const state = reducer(stateWithGrid(1), showCellHintImagesOnCurrentSelectedCell())
    expect(state.gridObject[1].isShowingHintImages).toBe(true)
    expect(state.gridObject[1].isShowingHintName).toBe(false)
    expect(state.gridObject[0].isShowingHintImages).toBe(false)
  })

  it('shows name hints on the selected cell', () => {
    const state = reducer(stateWithGrid(0), showCellHintNamesOnCurrentSelectedCell())
    expect(state.gridObject[0].isShowingHintName).toBe(true)
  })

  it('do nothing when no cell is selected', () => {
    const before = stateWithGrid(-1)
    expect(reducer(before, showCellHintImagesOnCurrentSelectedCell())).toEqual(before)
    expect(reducer(before, showCellHintNamesOnCurrentSelectedCell())).toEqual(before)
  })

  it('do not cost points by themselves (the component dispatches the score decrease)', () => {
    const state = reducer(stateWithGrid(0), showCellHintImagesOnCurrentSelectedCell())
    expect(state.gridObject[0].currentScore).toBe(3)
  })
})
