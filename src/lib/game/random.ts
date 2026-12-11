/** A source of random numbers in [0, 1), like Math.random. Injected so tests are repeatable. */
export type Rng = () => number

/** Pick a random element; undefined for an empty array. */
export function randomElement<T>(items: readonly T[], rng: Rng = Math.random): T {
  return items[Math.floor(rng() * items.length)]
}

/**
 * Return a shuffled copy.
 *
 * Note: a sort with a random comparator is not a uniform shuffle. It is kept
 * as-is here so this refactor does not change any generated grid; the fix is
 * a separate change.
 */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  return [...items].sort(() => 0.5 - rng())
}
