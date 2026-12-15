import { formatNumber } from '@/components/labels'

type ScorePanelProps = {
  score: number
  openSquares: number
  /** While the game is dealt, show placeholders instead of zeros. */
  loading?: boolean
}

function Figure({ loading, className, children }: { loading: boolean; className: string; children: React.ReactNode }) {
  return (
    <dd className={`font-bold leading-tight tabular-nums text-2xl lg:text-[28px] ${className}`}>
      {loading ? <span aria-hidden="true" className="my-1 block h-6 w-12 rounded-sm bg-hairline-soft motion-safe:animate-pulse" /> : children}
    </dd>
  )
}

/** The running score, always visible during play: a strip above the board on phones, a card beside it on desktop. */
export default function ScorePanel({ score, openSquares, loading = false }: ScorePanelProps) {
  return (
    <section aria-label="Score" className="rounded-lg border border-hairline bg-surface-card">
      <dl className="grid grid-cols-2 divide-x divide-hairline-soft">
        <div className="flex min-w-0 flex-col-reverse px-4 py-2 lg:py-3">
          <dt className="text-xs font-bold uppercase tracking-wide text-mute">Score</dt>
          <Figure loading={loading} className="text-primary">
            {formatNumber(score)}
          </Figure>
        </div>
        <div className="flex min-w-0 flex-col-reverse px-4 py-2 lg:py-3">
          <dt className="text-xs font-bold uppercase tracking-wide text-mute">Squares open</dt>
          <Figure loading={loading} className="text-ink">
            {openSquares}
            <span className="text-base font-semibold text-mute"> of 9</span>
          </Figure>
        </div>
      </dl>
    </section>
  )
}
