'use client'

import GridCellButton from '@/components/GridCellButton'
import { categoryKind, categoryName } from '@/components/labels'
import { GRID_SIZE } from '@/constants/GridSettings'
import { toCellIndex } from '@/lib/game/cellIndex'
import { findCell } from '@/lib/game/grid'

import type { Answer, Category, GridCell } from '@/types/grid'

function Heading({ category, align }: { category: Category; align: 'column' | 'row' }) {
  return (
    <div
      className={
        'flex min-w-0 flex-col justify-center ' +
        (align === 'column' ? 'items-center px-1 pb-2 text-center' : 'items-center pr-2 text-center sm:items-end sm:text-right')
      }
    >
      <span className="text-[11px] font-bold uppercase leading-4 tracking-wide text-mute sm:text-xs">
        {categoryKind(category)}
      </span>
      <span className="text-sm font-semibold leading-tight text-ink [overflow-wrap:anywhere] sm:text-base">
        {categoryName(category)}
      </span>
    </div>
  )
}

type GameBoardProps = {
  cells: GridCell[]
  answers: Answer[]
  onOpenCell: (index: number) => void
}

/** The 3x3 board with its column headings on top and row headings on the left. */
export default function GameBoard({ cells, answers, onOpenCell }: GameBoardProps) {
  const range = Array.from({ length: GRID_SIZE }, (_, i) => i)
  const rowCategories = range.map((row) => findCell(cells, row, 0)?.rowCategory)
  const colCategories = range.map((col) => findCell(cells, 0, col)?.colCategory)

  return (
    <div className="grid grid-cols-[minmax(0,22%)_minmax(0,1fr)] sm:grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)]">
      <div aria-hidden="true" />
      <div className="grid grid-cols-3">
        {colCategories.map((category, col) =>
          category ? <Heading key={col} category={category} align="column" /> : <div key={col} />,
        )}
      </div>

      <div className="grid grid-rows-3">
        {rowCategories.map((category, row) =>
          category ? <Heading key={row} category={category} align="row" /> : <div key={row} />,
        )}
      </div>
      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-hairline bg-hairline">
        {range.map((row) =>
          range.map((col) => {
            const cell = findCell(cells, row, col)
            if (!cell) {
              return <div key={`${row}-${col}`} className="aspect-square bg-surface-soft" />
            }
            const index = toCellIndex(row, col)
            const answer = answers.find((a) => a.cellIndex === index)?.villager
            return <GridCellButton key={index} cell={cell} answer={answer} onOpen={() => onOpenCell(index)} />
          }),
        )}
      </div>
    </div>
  )
}
