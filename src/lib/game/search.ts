import capitalizeLetter from '@/utilities/capitalizeLetter'

import type { VillagerType } from '@/types/VillagerType'

/** Lowercase a name and strip accents: "Étoile" → "etoile". */
export function normalizeName(name: string): string {
  return name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/**
 * Suggestions for the typed text: normalized names that contain it, without duplicates.
 *
 * Note: the input is not normalized, so typing capitals finds nothing. Kept unchanged
 * here and fixed separately.
 */
export function searchVillagerNames(villagers: readonly VillagerType[], input: string): string[] {
  return [...new Set(villagers.map((v) => normalizeName(v.name)).filter((name) => name.includes(input)))]
}

/**
 * The villager a suggestion refers to.
 *
 * Note: this compares against the lowercased (not normalized) name and returns the
 * first match, so accented names are never found and duplicate names (Carmen, Lulu)
 * always resolve to the first villager. Kept unchanged here and fixed separately.
 */
export function findVillagerBySuggestion(villagers: readonly VillagerType[], suggestion: string): VillagerType | undefined {
  return villagers.find((v) => v.name.toLowerCase() === suggestion.toLowerCase())
}

/** Whether a villager is a valid answer for a cell, compared by name. */
export function isValidAnswer(validVillagers: readonly VillagerType[] | undefined, villager: VillagerType | undefined): boolean {
  return validVillagers?.some((v) => v.name.toLowerCase() === villager?.name.toLowerCase()) ?? false
}

/**
 * Split a capitalized suggestion around the typed text so the match can be underlined:
 * ("bones", "on") → ["B", "on", "es"].
 */
export function splitOnMatch(suggestion: string, input: string): string[] {
  const start = suggestion.indexOf(input)
  const name = capitalizeLetter(suggestion)
  const parts: string[] = []

  if (start > 0) {
    parts.push(name.substring(0, start))
  }
  parts.push(name.substring(start, start + input.length), name.substring(start + input.length))
  return parts
}

/** Name hint: keep the first letter and spaces, hide the rest. "Big Top" → "B-- ---". */
export function maskName(name: string): string {
  return name[0] + [...name.slice(1)].map((char) => (char === ' ' ? char : '-')).join('')
}
