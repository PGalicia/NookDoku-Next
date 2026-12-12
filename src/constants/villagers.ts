import data from '@/constants/villagers.json'

import type { Villager } from '@/types/villager'

/**
 * The bundled villager data (refresh it with `npm run data:villagers`).
 * Typed without a cast, so the build fails if the JSON stops matching `Villager`.
 */
export const BUNDLED_VILLAGERS: readonly Villager[] = data
