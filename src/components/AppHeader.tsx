import Button from '@/components/Button'
import { HelpIcon, LogoMark, RefreshIcon, StatsIcon } from '@/components/icons'

type AppHeaderProps = {
  onHowToPlay: () => void
  onStats: () => void
  onNewGame: () => void
  /** While the game is being set up nothing can be opened yet. */
  disabled?: boolean
}

const ICON_BUTTON =
  'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-bold text-ink ' +
  'transition-[background-color] duration-150 hover:bg-surface-soft active:bg-hairline-soft sm:min-h-10 sm:px-3 ' +
  'disabled:cursor-not-allowed disabled:text-mute'

export default function AppHeader({ onHowToPlay, onStats, onNewGame, disabled = false }: AppHeaderProps) {
  return (
    <header className="border-b border-hairline">
      <div className="mx-auto flex h-14 max-w-[1120px] items-center gap-2 px-3 sm:px-6">
        <h1 className="mr-auto flex items-center gap-2 text-xl font-bold tracking-tight text-ink">
          <LogoMark />
          NookDoku
        </h1>
        <nav aria-label="Game" className="flex items-center gap-0.5 sm:gap-1">
          <button type="button" onClick={onHowToPlay} className={ICON_BUTTON} aria-label="How to play" title="How to play">
            <HelpIcon />
            <span className="hidden sm:inline" aria-hidden="true">
              How to play
            </span>
          </button>
          <button
            type="button"
            onClick={onStats}
            disabled={disabled}
            className={ICON_BUTTON}
            aria-label="Stats"
            title="Stats"
          >
            <StatsIcon />
            <span className="hidden sm:inline" aria-hidden="true">
              Stats
            </span>
          </button>
          <Button variant="primary" onClick={onNewGame} disabled={disabled} className="ml-1 px-3 sm:px-4">
            <RefreshIcon className="size-4" />
            New game
          </Button>
        </nav>
      </div>
    </header>
  )
}
