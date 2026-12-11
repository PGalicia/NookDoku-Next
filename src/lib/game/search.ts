import type { VillagerType } from '@/types/VillagerType'

/** One autocomplete entry. Villagers who share a name (two Carmens) share one entry. */
export type Suggestion = {
  /** Normalized name, unique per suggestion. */
  key: string
  /** Name as shown, with its accents and capitals: "Étoile", "Big Top". */
  label: string
  /** Every unused villager with this name. */
  villagers: VillagerType[]
}

/** A piece of a suggestion label, marked when it is the part the player typed. */
export type LabelPart = { text: string; isMatch: boolean }

/** Lowercase a name and strip accents: "Étoile" → "etoile". */
export function normalizeName(name: string): string {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/**
 * Suggestions for the typed text, ignoring case and accents, in data order.
 * Villagers in `usedIds` are left out: each villager can be used once per grid.
 */
export function searchVillagers(
  villagers: readonly VillagerType[],
  input: string,
  usedIds: ReadonlySet<string> = new Set(),
): Suggestion[] {
  const query = normalizeName(input)
  const byName = new Map<string, Suggestion>()

  for (const villager of villagers) {
    if (usedIds.has(villager.id)) {
      continue
    }
    const key = normalizeName(villager.name)
    if (!key.includes(query)) {
      continue
    }
    const existing = byName.get(key)
    if (existing) {
      existing.villagers.push(villager)
    } else {
      byName.set(key, { key, label: villager.name, villagers: [villager] })
    }
  }

  return [...byName.values()]
}

/**
 * The villager a picked suggestion answers the cell with, or null for a wrong answer.
 * When several villagers share the name, the one that fits the cell is chosen.
 */
export function resolveAnswer(suggestion: Suggestion, validVillagers: readonly VillagerType[] | undefined): VillagerType | null {
  const validIds = new Set(validVillagers?.map((v) => v.id))
  return suggestion.villagers.find((v) => validIds.has(v.id)) ?? null
}

/**
 * Split a label around the typed text so the match can be underlined, ignoring case
 * and accents: ("Bones", "on") → B | on (match) | es.
 */
export function splitOnMatch(label: string, input: string): LabelPart[] {
  const query = normalizeName(input)
  const start = normalizeName(label).indexOf(query)
  if (query === '' || start === -1) {
    return [{ text: label, isMatch: false }]
  }
  const end = start + query.length
  return [
    { text: label.slice(0, start), isMatch: false },
    { text: label.slice(start, end), isMatch: true },
    { text: label.slice(end), isMatch: false },
  ].filter((part) => part.text !== '')
}

/** Name hint: keep the first letter and spaces, hide the rest. "Big Top" → "B-- ---". */
export function maskName(name: string): string {
  return name[0] + [...name.slice(1)].map((char) => (char === ' ' ? char : '-')).join('')
}
