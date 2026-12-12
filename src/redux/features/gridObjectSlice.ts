import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

import { setupVillagerStore } from '@/redux/features/villagersSlice'
import { findCellByIndex } from '@/lib/game/grid'
import { cellPoints, loseChance } from '@/lib/game/scoring'

import type { GridObjectType } from '@/types/GridObjectType'
import type { SelectedAnwerType } from '@/types/SelectedAnwerType'

type GridState = {
  gridObject: GridObjectType[]
  /** Index of the cell the Pick a villager modal is for; -1 when none. */
  currentlySelectedCell: number
  selectedAnswers: SelectedAnwerType[]
  /** True once every cell is complete (the game is over). */
  isGridFilledIn: boolean
  isGridSetup: boolean
  hasGameStarted: boolean
  currentPlayerScore: number
}

const initialState: GridState = {
  gridObject: [],
  currentlySelectedCell: -1,
  selectedAnswers: [],
  isGridFilledIn: false,
  isGridSetup: false,
  hasGameStarted: false,
  currentPlayerScore: 0,
}

function selectedCellIn(state: GridState) {
  return findCellByIndex(state.gridObject, state.currentlySelectedCell)
}

export const grid = createSlice({
  name: 'grid',
  initialState,
  reducers: {
    updateSelectedCell: (state, { payload: cellIndex }: PayloadAction<number>) => {
      state.currentlySelectedCell = cellIndex
    },
    showCellHintImagesOnCurrentSelectedCell: (state) => {
      const cell = selectedCellIn(state)
      if (cell) {
        cell.isShowingHintImages = true
      }
    },
    showCellHintNamesOnCurrentSelectedCell: (state) => {
      const cell = selectedCellIn(state)
      if (cell) {
        cell.isShowingHintName = true
      }
    },
    decreaseScoreOnCurrentSelectedCell: (state) => {
      const cell = selectedCellIn(state)
      if (cell) {
        const { currentScore, isLocked } = loseChance(cell.currentScore)
        cell.currentScore = currentScore
        cell.isComplete = isLocked
      }
    },
    markThatTheTargetGridObjectIsComplete: (state) => {
      const cell = selectedCellIn(state)
      if (cell) {
        cell.isComplete = true
        state.currentPlayerScore += cellPoints(cell)
      }
    },
    updateFillInGridStatus: (state, { payload: status }: PayloadAction<boolean>) => {
      state.isGridFilledIn = status
    },
    addToSelectedAnswers: (state, { payload: answer }: PayloadAction<SelectedAnwerType>) => {
      state.selectedAnswers.push(answer)
    },
    markGameHasStarted: (state) => {
      state.hasGameStarted = true
    },
  },
  extraReducers: (builder) => {
    // The new grid arrives in the same action as the saved stats
    builder.addCase(setupVillagerStore.fulfilled, (state, { payload }) => {
      state.gridObject = payload.grid
      state.selectedAnswers = payload.selectedAnswers
      state.isGridSetup = true
    })
  },
})

/** The cell the Pick a villager modal is for, or null when none is selected. */
export const selectSelectedCell = (state: { grid: GridState }) => selectedCellIn(state.grid)

export const {
  updateSelectedCell,
  showCellHintImagesOnCurrentSelectedCell,
  showCellHintNamesOnCurrentSelectedCell,
  decreaseScoreOnCurrentSelectedCell,
  updateFillInGridStatus,
  addToSelectedAnswers,
  markGameHasStarted,
  markThatTheTargetGridObjectIsComplete,
} = grid.actions
export default grid.reducer
