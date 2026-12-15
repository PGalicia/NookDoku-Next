/**
 * Development-only fixtures for ?uiState=empty|worst (see page.tsx). They live in memory only:
 * the fixture stores use setupStatus 'pending', and the stats listener saves to localStorage
 * only once a real setup has finished ('ready'), so previewing a state never touches saved stats.
 */
import { GRID_CATEGORIES } from '@/constants/GridSettings'
import { BUNDLED_VILLAGERS } from '@/constants/villagers'
import { villagerMatchesCategory } from '@/lib/game/categories'
import { toCellIndex } from '@/lib/game/cellIndex'
import { generateGrid } from '@/lib/game/grid'
import { cellPoints } from '@/lib/game/scoring'
import { withStableIds } from '@/lib/game/villagers'
import { createInitialStats } from '@/lib/stats/stats'
import { makeStore, type RootState } from '@/redux/store'

import type { Answer, Category, GridCell } from '@/types/grid'

export type UiState = 'empty' | 'loading' | 'error' | 'worst'

export const UI_STATES: readonly UiState[] = ['empty', 'loading', 'error', 'worst']

const CLOSED_MODALS: RootState['modal'] = { isPickAVillagerModalActive: false, isHowToPlayModalActive: false }

/** A first visit: a normal new grid and no stats yet. */
function emptyState(): Partial<RootState> {
  const allVillagers = withStableIds(BUNDLED_VILLAGERS)
  const { grid } = generateGrid(allVillagers)
  return {
    villagers: { allVillagers, gameStats: createInitialStats(allVillagers), setupStatus: 'pending' },
    grid: { cells: grid, selectedCellIndex: -1, answers: [], isGameOver: false, isReady: true, hasGameStarted: false, score: 0 },
    modal: CLOSED_MODALS,
  }
}

/** A broken picture URL (the data has about a dozen like this). */
const BROKEN_PICTURE = 'https://dodo.ac/np/images/0/00/NookDoku_missing_picture.png'

/**
 * Worst case: the longest categories (including "Happy Home Designer"), the longest names that fit,
 * a full grid at game over with locked squares, broken pictures and very large stats.
 */
function worstState(): Partial<RootState> {
  const allVillagers = withStableIds(BUNDLED_VILLAGERS)
  const rows: Category[] = [
    { type: GRID_CATEGORIES.species, value: 'alligator' },
    { type: GRID_CATEGORIES.species, value: 'kangaroo' },
    { type: GRID_CATEGORIES.game, value: 'hhd' },
  ]
  const cols: Category[] = [
    { type: GRID_CATEGORIES.personality, value: 'sisterly' },
    { type: GRID_CATEGORIES.personality, value: 'cranky' },
    { type: GRID_CATEGORIES.gender, value: 'female' },
  ]
  // Chances left per square when it was answered; 0 = ran out of chances
  const chancesLeft = [1, 3, 2, 3, 0, 1, 2, 3, 2]

  const used = new Set<string>()
  const cells: GridCell[] = []
  const answers: Answer[] = []
  let score = 0

  rows.forEach((rowCategory, row) => {
    cols.forEach((colCategory, col) => {
      const fits = allVillagers.filter((v) => villagerMatchesCategory(v, rowCategory) && villagerMatchesCategory(v, colCategory))
      const index = toCellIndex(row, col)
      const left = fits.length > 0 ? chancesLeft[index] : 0
      const cell: GridCell = {
        row,
        col,
        rowCategory,
        colCategory,
        villagers: fits,
        isShowingHintImages: left < 3,
        isShowingHintName: left === 1,
        maxScore: fits.length > 0 ? 3 : 0,
        currentScore: left,
        isComplete: true,
      }
      cells.push(cell)

      const pick = [...fits].sort((a, b) => b.name.length - a.name.length).find((v) => !used.has(v.id))
      if (left > 0 && pick) {
        used.add(pick.id)
        const brokenPicture = answers.length % 3 === 1
        answers.push({ cellIndex: index, villager: brokenPicture ? { ...pick, image_url: BROKEN_PICTURE } : pick })
        score += cellPoints(cell)
      } else {
        cell.currentScore = 0
      }
    })
  })

  const longestNames = [...allVillagers].sort((a, b) => b.name.length - a.name.length)
  const gameStats = {
    ...createInitialStats(allVillagers),
    gamesPlayed: 1_234_567,
    gamesFinished: 987_654,
    highScore: Math.max(score, 540),
  }
  gameStats.villagers = [
    ...longestNames.slice(0, 10).map((v, i) => ({ id: v.id, name: v.name, count: 123_456 - i * 9_871 })),
    ...gameStats.villagers.filter((v) => !longestNames.slice(0, 10).some((l) => l.id === v.id)),
  ]

  return {
    villagers: { allVillagers, gameStats, setupStatus: 'pending' },
    grid: { cells, selectedCellIndex: -1, answers, isGameOver: true, isReady: true, hasGameStarted: true, score },
    modal: CLOSED_MODALS,
  }
}

/** A store for a forced state. 'loading' and 'error' get a store that never sets up. */
export function makeFixtureStore(state: UiState) {
  if (state === 'empty') return makeStore(emptyState())
  if (state === 'worst') return makeStore(worstState())
  return makeStore()
}
