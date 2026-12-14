import { GRID_CATEGORIES } from '@/constants/GridSettings'
import capitalizeLetter from '@/utilities/capitalizeLetter'

import type { Category } from '@/types/grid'

/** Full names of the games used as row categories (data codes are lowercase). */
const GAME_NAMES: Record<string, string> = {
  ac: 'Animal Crossing',
  cf: 'City Folk',
  hhd: 'Happy Home Designer',
  nh: 'New Horizons',
  nl: 'New Leaf',
  pc: 'Pocket Camp',
  ww: 'Wild World',
}

/** What a player reads for a category: "Cat", "Lazy", "Female", "New Horizons". */
export function categoryName(category: Category): string {
  if (category.type === GRID_CATEGORIES.game) {
    return GAME_NAMES[category.value] ?? category.value.toUpperCase()
  }
  return capitalizeLetter(category.value)
}

/** The kind of category, shown as an eyebrow above its name. */
export function categoryKind(category: Category): string {
  return capitalizeLetter(category.type)
}

/** "1 chance", "2 chances". */
export function chancesText(count: number): string {
  return `${count} ${count === 1 ? 'chance' : 'chances'}`
}

/** Thousands separators, the same on server and client. */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(value)
}
