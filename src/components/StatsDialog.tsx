'use client'

import Dialog from '@/components/Dialog'
import { formatNumber } from '@/components/labels'
import StatTiles from '@/components/StatTiles'
import { useAppSelector } from '@/redux/hooks'

/** Stats saved in this browser: totals and the 10 most-used villagers. */
export default function StatsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const stats = useAppSelector((state) => state.villagers.gameStats)
  const top = stats.villagers.filter((v) => v.count > 0).slice(0, 10)
  const most = top[0]?.count ?? 0

  return (
    <Dialog open={open} onClose={onClose} layout="sheet" eyebrow="Saved in this browser" title="Your stats">
      <div className="flex flex-col gap-5">
        <StatTiles stats={stats} />

        <section aria-labelledby="stats-top">
          <h3 id="stats-top" className="mb-2 text-base font-bold text-ink">
            Most-used villagers
          </h3>
          {top.length === 0 ? (
            <p role="status" className="rounded-md border border-hairline-soft bg-surface-doc px-4 py-5 text-center text-sm">
              No villagers picked yet. Answer a square and your favourites will show up here.
            </p>
          ) : (
            <ol className="flex flex-col gap-1.5">
              {top.map((villager, i) => (
                <li key={villager.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2 text-sm">
                  <span className="text-right text-mute tabular-nums">{i + 1}</span>
                  <span className="relative min-w-0 overflow-hidden rounded-sm bg-surface-soft">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 bg-primary-soft"
                      style={{ width: `${Math.max(8, (villager.count / most) * 100)}%` }}
                    />
                    <span className="relative block truncate px-2 py-1 font-semibold text-ink">{villager.name}</span>
                  </span>
                  <span className="min-w-10 text-right font-semibold text-ink tabular-nums">
                    {formatNumber(villager.count)}
                    <span className="sr-only"> {villager.count === 1 ? 'pick' : 'picks'}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        {stats.gamesPlayed === 0 && (
          <p className="text-sm">
            A game counts as played at its first guess, and as finished when every square is answered or locked.
          </p>
        )}
      </div>
    </Dialog>
  )
}
