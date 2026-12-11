import type { VillagerType } from '@/types/VillagerType'

/**
 * Prefix for ids built from the Nookipedia URL. Villagers from the older games
 * come from the API with an empty `id`, so they need one of these.
 */
export const DERIVED_ID_PREFIX = 'wiki:'

/** Give every villager a unique, stable id: its own, or one built from its Nookipedia URL. */
export function withStableIds(villagers: readonly VillagerType[]): VillagerType[] {
  return villagers.map((villager) => (villager.id ? villager : { ...villager, id: derivedId(villager) }))
}

/** True for villagers whose id was built here because the data had none. */
export function hasDerivedId(villager: Pick<VillagerType, 'id'>): boolean {
  return villager.id.startsWith(DERIVED_ID_PREFIX)
}

function derivedId(villager: VillagerType): string {
  const page = villager.url.split('/wiki/')[1] ?? villager.url
  return DERIVED_ID_PREFIX + decodeURIComponent(page)
}
