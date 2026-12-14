import { formatNumber } from '@/components/labels'

import type { GameStats } from '@/types/villager'

/**
 * Games played, games finished and top score. Full size: a row of small cards (stats dialog).
 * Compact: label/value rows (side panel), so very large counts never squeeze.
 */
export default function StatTiles({ stats, compact = false }: { stats: GameStats; compact?: boolean }) {
  const tiles = [
    { label: 'Games played', value: stats.gamesPlayed },
    { label: 'Games finished', value: stats.gamesFinished },
    { label: 'Top score', value: stats.highScore },
  ]

  if (compact) {
    return (
      <dl className="divide-y divide-hairline-soft">
        {tiles.map((tile) => (
          <div key={tile.label} className="flex items-baseline justify-between gap-3 py-1.5">
            <dt className="text-sm text-body">{tile.label}</dt>
            <dd className="text-base font-bold whitespace-nowrap text-ink tabular-nums">{formatNumber(tile.value)}</dd>
          </div>
        ))}
      </dl>
    )
  }

  return (
    <dl className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-3">
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className="flex min-w-0 items-baseline justify-between gap-3 rounded-md border border-hairline bg-surface-card px-3 py-2.5 min-[400px]:flex-col-reverse min-[400px]:items-start min-[400px]:justify-start min-[400px]:gap-0"
        >
          <dt className="text-[13px] font-medium leading-tight text-mute">{tile.label}</dt>
          <dd className="text-xl font-bold leading-tight whitespace-nowrap text-ink tabular-nums sm:text-2xl">
            {formatNumber(tile.value)}
          </dd>
        </div>
      ))}
    </dl>
  )
}
