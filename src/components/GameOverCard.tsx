import Button from '@/components/Button'
import { RefreshIcon, StarIcon } from '@/components/icons'
import { formatNumber } from '@/components/labels'

type GameOverCardProps = {
  score: number
  answered: number
  total: number
  isTopScore: boolean
  onPlayAgain: () => void
}

/** End of the game: final score and how to play again. */
export default function GameOverCard({ score, answered, total, isTopScore, onPlayAgain }: GameOverCardProps) {
  return (
    <section
      aria-labelledby="game-over-title"
      className="overflow-hidden rounded-lg border border-hairline bg-surface-card"
    >
      <div aria-hidden="true" className="h-1.5 bg-accent" />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3 lg:flex-col lg:items-stretch lg:px-5 lg:py-4">
        <div className="min-w-0 flex-1">
          <h2 id="game-over-title" className="text-xs font-bold uppercase tracking-wide text-mute">
            Game over
          </h2>
          <p className="flex flex-wrap items-baseline gap-x-2.5">
            <span className="text-base font-semibold text-ink">Final score</span>
            <span className="text-[28px] font-bold leading-tight text-ink tabular-nums">{formatNumber(score)}</span>
            {isTopScore && score > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-accent px-2 text-xs font-bold leading-5 text-on-accent">
                <StarIcon className="size-3 fill-current" strokeWidth={1.5} />
                New top score
              </span>
            )}
          </p>
          <p className="text-sm">
            {answered} of {total} squares answered.
          </p>
        </div>
        <Button variant="primary" onClick={onPlayAgain}>
          <RefreshIcon className="size-4" />
          Play again
        </Button>
      </div>
    </section>
  )
}
