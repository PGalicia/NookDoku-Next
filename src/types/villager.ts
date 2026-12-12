/** A villager as Nookipedia's API returns it (see src/constants/villagers.json). */
export type Villager = {
  name: string
  url: string
  alt_name: string
  title_color: string
  text_color: string
  /** Empty for villagers from the older games; setup fills it in (see withStableIds). */
  id: string
  image_url: string
  species: string
  personality: string
  gender: string
  birthday_month: string
  birthday_day: string
  sign: string
  quote: string
  phrase: string
  clothing: string
  islander: boolean
  debut: string
  prev_phrases: string[]
  /** Game codes, e.g. 'NH', 'NL', 'E_PLUS'. */
  appearances: string[]
}

/** How many times the player has used a villager. */
export type VillagerStats = {
  id: string
  name: string
  count: number
}

/** Everything saved in localStorage. */
export type GameStats = {
  highScore: number
  gamesFinished: number
  gamesPlayed: number
  villagers: VillagerStats[]
}
