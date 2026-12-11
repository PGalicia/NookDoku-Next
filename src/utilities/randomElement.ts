/**
 * Pick a random element in an array
 */
export const randomElement = <T>(array: T[]): T => {
  const randomIndex = Math.floor(Math.random() * array.length)
  return array[randomIndex]
}

export default randomElement