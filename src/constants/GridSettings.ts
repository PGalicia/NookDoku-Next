/** The kinds of category a row or column can use. */
export const GRID_CATEGORIES = {
  species: 'species',
  personality: 'personality',
  gender: 'gender',
  game: 'game',
} as const

export type GridCategory = (typeof GRID_CATEGORIES)[keyof typeof GRID_CATEGORIES]

/** The grid is GRID_SIZE x GRID_SIZE cells. */
export const GRID_SIZE = 3

/** Debug: add ?fillInGrid to the URL to start with a solved grid. */
export const QUERY_PARAM_FILL_IN_GRID = 'fillInGrid'
