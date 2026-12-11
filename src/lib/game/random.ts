/** A source of random numbers in [0, 1), like Math.random. Injected so tests are repeatable. */
export type Rng = () => number

/** Pick a random element; undefined for an empty array. */
export function randomElement<T>(items: readonly T[], rng: Rng = Math.random): T {
  return items[Math.floor(rng() * items.length)]
}

/** Return a shuffled copy (Fisher–Yates: every order is equally likely). */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
