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

/**
 * "wiki:" + the page name in wiki form. Nookipedia has written the same page as
 * `Carmen_(mouse)` and `Carmen%20%28mouse%29`, so decode and use underscores for
 * spaces; the id must not change between data refreshes or saved stats lose it.
 */
function derivedId(villager: VillagerType): string {
  const page = villager.url.split('/wiki/')[1] ?? villager.url
  return DERIVED_ID_PREFIX + safeDecode(page).replace(/ /g, '_')
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
