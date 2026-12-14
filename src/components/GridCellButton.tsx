'use client'

import { forwardRef } from 'react'

import ChancePips from '@/components/ChancePips'
import DoubleBadge from '@/components/DoubleBadge'
import { LockIcon } from '@/components/icons'
import { categoryName, chancesText } from '@/components/labels'
import VillagerPicture from '@/components/VillagerPicture'
import { cellPoints } from '@/lib/game/scoring'

import type { GridCell } from '@/types/grid'
import type { Villager } from '@/types/villager'

export type CellStatus = 'open' | 'answered' | 'out-of-chances' | 'nobody-fits'

export function cellStatus(cell: GridCell, answer: Villager | undefined): CellStatus {
  if (answer) return 'answered'
  if (cell.villagers.length === 0) return 'nobody-fits'
  if (cell.isComplete) return 'out-of-chances'
  return 'open'
}

/** The name a screen reader hears, e.g. "Cat, Lazy. 3 chances left". */
export function cellLabel(cell: GridCell, answer: Villager | undefined): string {
  const where = `${categoryName(cell.rowCategory)}, ${categoryName(cell.colCategory)}`
  switch (cellStatus(cell, answer)) {
    case 'answered':
      return `${where}: ${answer?.name}, ${cellPoints(cell)} points`
    case 'nobody-fits':
      return `${where}: nobody fits, locked`
    case 'out-of-chances':
      return `${where}: out of chances, locked`
    default:
      return `${where}. ${cell.villagers.length === 1 ? '2×: only one villager fits, double points. ' : ''}${chancesText(cell.currentScore)} left`
  }
}

type GridCellButtonProps = {
  cell: GridCell
  answer: Villager | undefined
  onOpen: () => void
}

const GridCellButton = forwardRef<HTMLButtonElement, GridCellButtonProps>(function GridCellButton(
  { cell, answer, onOpen },
  ref,
) {
  const status = cellStatus(cell, answer)
  const isOpen = status === 'open'
  const isDouble = cell.villagers.length === 1

  const surface = {
    open: isDouble ? 'bg-accent-soft hover:bg-accent-hover' : 'bg-surface-card hover:bg-primary-soft',
    answered: 'bg-surface-card',
    'out-of-chances': 'bg-surface-soft',
    'nobody-fits': 'bg-hatch',
  }[status]

  return (
    <button
      ref={ref}
      type="button"
      aria-label={cellLabel(cell, answer)}
      aria-disabled={isOpen ? undefined : true}
      onClick={() => {
        if (isOpen) onOpen()
      }}
      className={
        `group relative flex aspect-square w-full min-w-0 flex-col items-center justify-center overflow-hidden text-ink ` +
        `transition-[background-color] duration-150 focus-visible:z-10 focus-visible:outline-offset-[-3px] focus-visible:outline-[3px] ` +
        `${isOpen ? 'cursor-pointer' : 'cursor-default'} ${surface}`
      }
    >
      {status === 'open' && (
        <>
          {isDouble && <DoubleBadge className="absolute left-1.5 top-1.5" />}
          <ChancePips left={cell.currentScore} className="absolute bottom-2" />
        </>
      )}

      {status === 'answered' && answer && (
        <>
          <VillagerPicture src={answer.image_url} alt={answer.name} size={160} className="h-full w-full p-1.5 pb-7" />
          <span className="absolute inset-x-0 bottom-0 truncate bg-surface-dark px-1.5 py-1 text-center text-[13px] font-semibold leading-tight text-on-dark">
            {answer.name}
          </span>
          {/* The points are in the button's label; this chip repeats them visually */}
          <span
            aria-hidden="true"
            className="absolute right-1 top-1 rounded-sm bg-surface-dark px-1.5 text-xs font-bold leading-5 text-on-dark tabular-nums"
          >
            +{cellPoints(cell)}
          </span>
        </>
      )}

      {status === 'out-of-chances' && (
        <span className="flex flex-col items-center gap-1 px-1 text-center text-[13px] font-semibold leading-tight text-mute">
          <LockIcon className="size-5" />
          Out of chances
        </span>
      )}

      {status === 'nobody-fits' && (
        <span className="flex flex-col items-center gap-1 rounded-md bg-surface-soft/90 px-1.5 py-1 text-center text-[13px] font-semibold leading-tight text-mute">
          <LockIcon className="size-5" />
          Nobody fits
        </span>
      )}
    </button>
  )
})

export default GridCellButton
