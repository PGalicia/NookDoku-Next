'use client'

import { useMemo, useRef, useState } from 'react'

import Button from '@/components/Button'
import ChancePips from '@/components/ChancePips'
import Dialog from '@/components/Dialog'
import DoubleBadge from '@/components/DoubleBadge'
import { AlertIcon, BulbIcon, CheckIcon } from '@/components/icons'
import { categoryKind, categoryName, chancesText } from '@/components/labels'
import VillagerPicture from '@/components/VillagerPicture'
import VillagerSearch from '@/components/VillagerSearch'
import { canAffordHint, cellPoints } from '@/lib/game/scoring'
import { maskName, resolveAnswer, type Suggestion } from '@/lib/game/search'
import {
  addAnswer,
  completeSelectedCell,
  selectCell,
  selectSelectedCell,
  showImageHint,
  showNameHint,
  spendChance,
  startGame,
} from '@/redux/features/gridSlice'
import { closePickAVillagerModal } from '@/redux/features/modalSlice'
import { countGamePlayed, recordPick } from '@/redux/features/villagersSlice'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'

/** A hint already used on this square. */
function UsedHint({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-success-soft px-3 text-sm font-semibold text-success">
      <CheckIcon className="size-4" />
      {children}
    </span>
  )
}

type PickVillagerDialogProps = {
  /** Say something in the page's live region (the dialog may have closed). */
  announce: (message: string) => void
}

/** Pick a villager for the selected cell: search, guess, and hints. */
export default function PickVillagerDialog({ announce }: PickVillagerDialogProps) {
  const dispatch = useAppDispatch()
  const isOpen = useAppSelector((state) => state.modal.isPickAVillagerModalActive)
  const cell = useAppSelector(selectSelectedCell)
  const selectedCellIndex = useAppSelector((state) => state.grid.selectedCellIndex)
  const answers = useAppSelector((state) => state.grid.answers)
  const hasGameStarted = useAppSelector((state) => state.grid.hasGameStarted)
  const allVillagers = useAppSelector((state) => state.villagers.allVillagers)

  // The last wrong guess, for the cell it was made in
  const [wrong, setWrong] = useState<{ cellIndex: number; name: string } | null>(null)

  const focusHints = useRef(false)
  const usedIds = useMemo(() => new Set(answers.map((answer) => answer.villager.id)), [answers])

  const open = isOpen && cell !== null
  const where = cell ? `${categoryName(cell.rowCategory)} · ${categoryName(cell.colCategory)}` : ''

  function close() {
    setWrong(null)
    dispatch(selectCell(-1))
    dispatch(closePickAVillagerModal())
  }

  function onPick(suggestion: Suggestion) {
    if (!cell) {
      return
    }
    const villager = resolveAnswer(suggestion, cell.villagers)

    if (villager) {
      const points = cellPoints(cell)
      dispatch(addAnswer({ cellIndex: selectedCellIndex, villager }))
      dispatch(recordPick(villager.id))
      dispatch(completeSelectedCell())
      setWrong(null)
      dispatch(closePickAVillagerModal())
      announce(`Correct! ${villager.name} fits ${where}. Plus ${points} points.`)
    } else {
      dispatch(spendChance())
      if (cell.currentScore - 1 <= 0) {
        // Out of chances: the cell locks with no points
        dispatch(completeSelectedCell())
        setWrong(null)
        dispatch(closePickAVillagerModal())
        announce(`${suggestion.label} isn’t right either. Out of chances: ${where} is locked.`)
      } else {
        setWrong({ cellIndex: selectedCellIndex, name: suggestion.label })
      }
    }

    // A game counts as played from its first guess
    if (!hasGameStarted) {
      dispatch(startGame())
      dispatch(countGamePlayed())
    }
  }

  const lastWrong = wrong && wrong.cellIndex === selectedCellIndex ? wrong.name : null
  const affordable = cell ? canAffordHint(cell.currentScore) : false
  const isDouble = cell?.villagers.length === 1

  return (
    <Dialog
      open={open}
      onClose={close}
      layout="top"
      eyebrow="Pick a villager"
      title={
        cell ? (
          <>
            <span className="sr-only">
              {categoryKind(cell.rowCategory)} {categoryName(cell.rowCategory)} and {categoryKind(cell.colCategory)}{' '}
              {categoryName(cell.colCategory)}
            </span>
            <span aria-hidden="true">{where}</span>
          </>
        ) : (
          ''
        )
      }
    >
      {cell && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-2 font-semibold text-ink">
              <ChancePips left={cell.currentScore} />
              {chancesText(cell.currentScore)} left
            </span>
            {isDouble && (
              <span className="inline-flex items-center gap-1.5 text-body">
                <DoubleBadge />
                Only one villager fits: double points
              </span>
            )}
          </div>

          {lastWrong && (
            <div role="alert" className="flex gap-2.5 rounded-md bg-danger-soft px-3 py-2.5 text-sm text-ink">
              <AlertIcon className="mt-px size-5 shrink-0 text-danger" />
              <p>
                <strong className="font-bold text-danger">Wrong:</strong> {lastWrong} doesn’t fit {where}. You have{' '}
                {chancesText(cell.currentScore)} left.
              </p>
            </div>
          )}

          <VillagerSearch key={selectedCellIndex} villagers={allVillagers} usedIds={usedIds} onPick={onPick} />

          <section aria-labelledby="hints-title" className="rounded-md border border-hairline-soft bg-surface-doc p-3">
            <div className="flex items-center gap-2">
              <BulbIcon className="size-5 text-primary" />
              <h3 id="hints-title" className="text-sm font-bold text-ink">
                Hints
              </h3>
              <span className="text-[13px] text-mute">each costs 1 chance</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {cell.isShowingHintImages ? (
                <UsedHint>Possible villagers shown</UsedHint>
              ) : (
                <Button
                  onClick={() => {
                    focusHints.current = true
                    dispatch(showImageHint())
                    dispatch(spendChance())
                  }}
                  disabled={!affordable}
                >
                  Show possible villagers
                </Button>
              )}
              {cell.isShowingHintName ? (
                <UsedHint>Name hint shown</UsedHint>
              ) : (
                <Button
                  onClick={() => {
                    focusHints.current = true
                    dispatch(showNameHint())
                    dispatch(spendChance())
                  }}
                  disabled={!cell.isShowingHintImages || !affordable}
                >
                  Show name hint
                </Button>
              )}
            </div>
            {!affordable && !cell.isShowingHintName && (
              <p className="mt-2 text-[13px] text-mute">Hints need at least 2 chances left, so they never lock a cell.</p>
            )}
            {affordable && !cell.isShowingHintImages && (
              <p className="mt-2 text-[13px] text-mute">The name hint opens after the first hint.</p>
            )}

            {cell.isShowingHintImages && (
              <ul
                ref={(list) => {
                  // The used hint button is replaced by a label; keep keyboard focus on the result
                  if (list && focusHints.current) {
                    focusHints.current = false
                    list.focus()
                  }
                }}
                tabIndex={-1}
                aria-label={`${cell.villagers.length} possible ${cell.villagers.length === 1 ? 'villager' : 'villagers'}`}
                className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5"
              >
                {cell.villagers.map((villager, i) => {
                  const masked = cell.isShowingHintName ? maskName(villager.name) : null
                  return (
                    <li key={villager.id} className="flex min-w-0 flex-col items-center gap-1">
                      <VillagerPicture
                        src={villager.image_url}
                        alt={
                          masked
                            ? `Possible villager ${i + 1}: ${masked}`
                            : `Possible villager ${i + 1} of ${cell.villagers.length}`
                        }
                        size={72}
                        className="w-full rounded-md border border-hairline-soft bg-surface-card p-1"
                      />
                      {masked && (
                        <span aria-hidden="true" className="font-mono text-[13px] font-semibold tracking-wider text-ink">
                          {masked}
                        </span>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </Dialog>
  )
}
