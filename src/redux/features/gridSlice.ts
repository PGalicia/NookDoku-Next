import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { setupGame } from '@/redux/features/villagersSlice'
import { findCellByIndex } from '@/lib/game/grid'
import { cellPoints, loseChance } from '@/lib/game/scoring'

import type { GridCell } from '@/types/grid'
import type { Answer } from '@/types/grid'

type GridState = {
  cells: GridCell[]
  /** Index of the cell the Pick a villager modal is for; -1 when none. */
  selectedCellIndex: number
  answers: Answer[]
  /** True once every cell is complete (the game is over). */
  isGameOver: boolean
  isReady: boolean
  hasGameStarted: boolean
  score: number
}

const initialState: GridState = {
  cells: [],
  selectedCellIndex: -1,
  answers: [],
  isGameOver: false,
  isReady: false,
  hasGameStarted: false,
  score: 0,
}

function selectedCellIn(state: GridState) {
  return findCellByIndex(state.cells, state.selectedCellIndex)
}

export const grid = createSlice({
  name: 'grid',
  initialState,
  reducers: {
    selectCell: (state, { payload: cellIndex }: PayloadAction<number>) => {
      state.selectedCellIndex = cellIndex
    },
    showImageHint: (state) => {
      const cell = selectedCellIn(state)
      if (cell) {
        cell.isShowingHintImages = true
      }
    },
    showNameHint: (state) => {
      const cell = selectedCellIn(state)
      if (cell) {
        cell.isShowingHintName = true
      }
    },
    spendChance: (state) => {
      const cell = selectedCellIn(state)
      if (cell) {
        const { currentScore, isLocked } = loseChance(cell.currentScore)
        cell.currentScore = currentScore
        cell.isComplete = isLocked
      }
    },
    completeSelectedCell: (state) => {
      const cell = selectedCellIn(state)
      if (cell) {
        cell.isComplete = true
        state.score += cellPoints(cell)
      }
    },
    finishGame: (state) => {
      state.isGameOver = true
    },
    addAnswer: (state, { payload: answer }: PayloadAction<Answer>) => {
      state.answers.push(answer)
    },
    startGame: (state) => {
      state.hasGameStarted = true
    },
  },
  extraReducers: (builder) => {
    // The new grid arrives in the same action as the saved stats
    builder.addCase(setupGame.fulfilled, (state, { payload }) => {
      state.cells = payload.grid
      state.answers = payload.answers
      state.isReady = true
    })
  },
})

/** The cell the Pick a villager modal is for, or null when none is selected. */
export const selectSelectedCell = (state: { grid: GridState }) => selectedCellIn(state.grid)

export const {
  selectCell,
  showImageHint,
  showNameHint,
  spendChance,
  finishGame,
  addAnswer,
  startGame,
  completeSelectedCell,
} = grid.actions
export default grid.reducer
