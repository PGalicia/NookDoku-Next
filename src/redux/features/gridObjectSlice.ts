/**
 * Imports
 */
// Redux
import { createSlice, PayloadAction, createSelector } from '@reduxjs/toolkit'

// Types
import type { GridObjectType } from '@/types/GridObjectType';
import type { SelectedAnwerType } from '@/types/SelectedAnwerType';

// Setup
import { setupVillagerStore } from '@/redux/features/villagersSlice'

// Game logic
import { toCellIndex } from '@/lib/game/cellIndex'
import { cellVillagerCount, findCellByIndex } from '@/lib/game/grid'
import { cellPoints, isGameComplete as isGridComplete, loseChance } from '@/lib/game/scoring'

/**
 * Initial State
 */
const initialState = {
  gridObject: [] as GridObjectType[],
  currentlySelectedCell: -1,
  selectedAnswers: [] as SelectedAnwerType[],
  isGridFilledIn: false,
  isGridSetup: false,
  hasGameStarted: false,
  currentPlayerScore: 0,
  currentGameMaxScore: 0
}

type GridState = typeof initialState

function selectedCell(state: GridState) {
  return findCellByIndex(state.gridObject, state.currentlySelectedCell)
}

/**
 * Slice
 */
export const gridObject = createSlice({
  name: 'gridObject',
  initialState,
  reducers: {
    addToGridObject: (state, item: PayloadAction<GridObjectType[]>) => {
      state.gridObject = item.payload
    },
    updateSelectedCell: (state, cellIndex: PayloadAction<number>) => {
      state.currentlySelectedCell = cellIndex.payload
    },
    showCellHintImagesOnCurrentSelectedCell: (state) => {
      const cell = selectedCell(state)
      if (cell) {
        cell.isShowingHintImages = true
      }
    },
    showCellHintNamesOnCurrentSelectedCell: (state) => {
      const cell = selectedCell(state)
      if (cell) {
        cell.isShowingHintName = true
      }
    },
    decreaseScoreOnCurrentSelectedCell: (state) => {
      const cell = selectedCell(state)
      if (cell) {
        const { currentScore, isLocked } = loseChance(cell.currentScore)
        cell.currentScore = currentScore
        cell.isComplete = isLocked
      }
    },
    markThatTheTargetGridObjectIsComplete: (state) => {
      const cell = selectedCell(state)
      if (cell) {
        cell.isComplete = true
        state.currentPlayerScore += cellPoints(cell)
      }
    },
    updateFillInGridStatus: (state, status: PayloadAction<boolean>) => {
      state.isGridFilledIn = status.payload
    },
    addToSelectedAnswers: (state, answer: PayloadAction<SelectedAnwerType>) => {
      state.selectedAnswers.push(answer.payload)
    },
    markGridAsReady: (state) => {
      state.isGridSetup = true
    },
    markGameHasStarted: (state) => {
      state.hasGameStarted = true
    },
    updatePlayerScore: (state, score: PayloadAction<number>) => {
      state.currentPlayerScore = score.payload
    },
    updateCurrentGameMaxScore: (state, score: PayloadAction<number>) => {
      state.currentGameMaxScore = score.payload
    }
  },
  extraReducers: (builder) => {
    // The new grid arrives in the same action as the saved stats
    builder.addCase(setupVillagerStore.fulfilled, (state, { payload }) => {
      state.gridObject = payload.grid
      state.selectedAnswers = payload.selectedAnswers
      state.isGridSetup = true
    })
  }
})

export const isGameComplete = (gridObject: GridObjectType[]) => isGridComplete(gridObject)

export const getGridCellIndex = (rowIndex: number, colIndex: number) => toCellIndex(rowIndex, colIndex)

export const getCurrentCellVillagerCount = (rowIndex: number, colIndex: number) => (
  createSelector(
    (gridObject: GridObjectType[]) => gridObject,
    (gridObject) => cellVillagerCount(gridObject, rowIndex, colIndex)
  )
)

export const getGridObjectBasedOnCellIndex = (index: number) => (
  createSelector(
    (gridObject: GridObjectType[]) => gridObject,
    (gridObject) => findCellByIndex(gridObject, index)
  )
)

export const {
  addToGridObject,
  updateSelectedCell,
  showCellHintImagesOnCurrentSelectedCell,
  showCellHintNamesOnCurrentSelectedCell,
  decreaseScoreOnCurrentSelectedCell,
  updateFillInGridStatus,
  addToSelectedAnswers,
  markGameHasStarted,
  markGridAsReady,
  markThatTheTargetGridObjectIsComplete,
  updatePlayerScore,
  updateCurrentGameMaxScore
} = gridObject.actions
export default gridObject.reducer
