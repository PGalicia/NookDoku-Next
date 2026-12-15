'use client'

import { useEffect, useRef, useState } from 'react'

import AppHeader from '@/components/AppHeader'
import BoardSkeleton from '@/components/BoardSkeleton'
import Button from '@/components/Button'
import ChancePips from '@/components/ChancePips'
import Dialog from '@/components/Dialog'
import DoubleBadge from '@/components/DoubleBadge'
import GameBoard from '@/components/GameBoard'
import GameOverCard from '@/components/GameOverCard'
import HowToPlayDialog from '@/components/HowToPlayDialog'
import { CheckIcon, LockIcon } from '@/components/icons'
import PickVillagerDialog from '@/components/PickVillagerDialog'
import ScorePanel from '@/components/ScorePanel'
import SetupError from '@/components/SetupError'
import SiteFooter from '@/components/SiteFooter'
import StatsDialog from '@/components/StatsDialog'
import StatTiles from '@/components/StatTiles'
import { selectCell } from '@/redux/features/gridSlice'
import { closeHowToPlayModal, openHowToPlayModal, openPickAVillagerModal } from '@/redux/features/modalSlice'
import { setupGame } from '@/redux/features/villagersSlice'
import { useAppDispatch, useAppSelector } from '@/redux/hooks'

type GameScreenProps = {
  /** Deal a fresh grid. */
  onNewGame: () => void
  /** Deal the game when the screen mounts (off for forced preview states). */
  setupOnMount?: boolean
  /** Preview the setup error (development ?uiState=error); Retry calls onRetry. */
  forcedError?: boolean
  onRetry?: () => void
  /** Open the stats dialog straight away (development ?uiState=empty). */
  openStatsOnMount?: boolean
}

function Legend() {
  return (
    <section aria-labelledby="legend-title" className="px-1 py-1 text-body lg:px-0">
      <h2 id="legend-title" className="mb-2 text-xs font-bold uppercase tracking-wide text-mute">
        Reading the board
      </h2>
      <ul className="flex flex-col gap-2 text-sm">
        <li className="flex items-start gap-2.5">
          <span className="flex h-5 w-11 shrink-0 items-center justify-center">
            <ChancePips left={2} />
          </span>
          Chances left in a square (3 to start)
        </li>
        <li className="flex items-start gap-2.5">
          <span className="flex h-5 w-11 shrink-0 items-center justify-center">
            <DoubleBadge />
          </span>
          Only one villager fits: double points
        </li>
        <li className="flex items-start gap-2.5">
          <span className="flex h-5 w-11 shrink-0 items-center justify-center text-mute">
            <LockIcon className="size-5" />
          </span>
          Locked: nobody fits, or out of chances
        </li>
      </ul>
    </section>
  )
}

/** The whole game screen: header, score, board, dialogs and footer. */
export default function GameScreen({
  onNewGame,
  setupOnMount = false,
  forcedError = false,
  onRetry,
  openStatsOnMount = false,
}: GameScreenProps) {
  const dispatch = useAppDispatch()
  const cells = useAppSelector((state) => state.grid.cells)
  const answers = useAppSelector((state) => state.grid.answers)
  const isReady = useAppSelector((state) => state.grid.isReady)
  const isGameOver = useAppSelector((state) => state.grid.isGameOver)
  const hasGameStarted = useAppSelector((state) => state.grid.hasGameStarted)
  const score = useAppSelector((state) => state.grid.score)
  const stats = useAppSelector((state) => state.villagers.gameStats)
  const isHowToPlayOpen = useAppSelector((state) => state.modal.isHowToPlayModalActive)

  const [setupFailed, setSetupFailed] = useState(false)
  const [isStatsOpen, setStatsOpen] = useState(openStatsOnMount)
  const [isConfirmOpen, setConfirmOpen] = useState(false)
  const [message, setMessage] = useState<{ text: string; tone: 'success' | 'info' } | null>(null)
  const messageTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  async function runSetup() {
    setSetupFailed(false)
    const result = await dispatch(setupGame())
    // A skipped duplicate dispatch (strict mode) is not a failure
    if (setupGame.rejected.match(result) && !result.meta.condition) {
      setSetupFailed(true)
    }
  }

  useEffect(() => {
    if (setupOnMount) {
      // Deal the game once the page is interactive (setup reads localStorage)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void runSetup()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setupOnMount])

  useEffect(() => () => clearTimeout(messageTimer.current), [])

  function announce(text: string) {
    clearTimeout(messageTimer.current)
    setMessage({ text, tone: /^Correct/.test(text) ? 'success' : 'info' })
    messageTimer.current = setTimeout(() => setMessage(null), 8000)
  }

  function requestNewGame() {
    if (hasGameStarted && !isGameOver) {
      setConfirmOpen(true)
    } else {
      onNewGame()
    }
  }

  const openCount = cells.filter((cell) => !cell.isComplete).length
  const showError = forcedError || setupFailed
  const showBoard = isReady && !showError

  return (
    <>
      <AppHeader
        onHowToPlay={() => dispatch(openHowToPlayModal())}
        onStats={() => setStatsOpen(true)}
        onNewGame={requestNewGame}
        disabled={!showBoard}
      />

      <main className="mx-auto w-full max-w-[1120px] px-3 pt-4 sm:px-6 sm:pt-6">
        {showError ? (
          <SetupError onRetry={forcedError && onRetry ? onRetry : () => void runSetup()} />
        ) : (
          <div
            aria-busy={!showBoard}
            className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-10"
          >
            {!(showBoard && isGameOver) && (
              <div className="lg:col-start-2">
                <ScorePanel score={score} openSquares={openCount} loading={!showBoard} />
              </div>
            )}

            {showBoard && isGameOver && (
              <div className="lg:col-start-2">
                <GameOverCard
                  score={score}
                  answered={answers.length}
                  total={cells.length}
                  isTopScore={score >= stats.highScore}
                  onPlayAgain={onNewGame}
                />
              </div>
            )}

            <section aria-labelledby="board-title" className="lg:col-start-1 lg:row-span-4 lg:row-start-1">
              <h2 id="board-title" className="sr-only">
                Grid
              </h2>
              <div className="mx-auto max-w-[640px] lg:mx-0">
                {showBoard ? (
                  <GameBoard
                    cells={cells}
                    answers={answers}
                    onOpenCell={(index) => {
                      dispatch(selectCell(index))
                      dispatch(openPickAVillagerModal())
                    }}
                  />
                ) : (
                  <>
                    <p className="sr-only">Loading the game…</p>
                    <BoardSkeleton />
                  </>
                )}
                {/* Lined up with the grid, not the row headings */}
                <div role="status" className="mt-3 ml-[22%] sm:ml-[9.5rem]">
                  {message && (
                    <p
                      className={`flex items-start gap-2 rounded-md px-3 py-2.5 text-sm text-ink ${message.tone === 'success' ? 'bg-success-soft' : 'bg-info-soft'}`}
                    >
                      {message.tone === 'success' ? (
                        <CheckIcon className="size-5 shrink-0 text-success" />
                      ) : (
                        <LockIcon className="size-5 shrink-0 text-primary" />
                      )}
                      {message.text}
                    </p>
                  )}
                </div>
                {showBoard && !isGameOver && (
                  <p className="mt-1 ml-[22%] text-center text-sm text-mute sm:ml-[9.5rem]">
                    Tap a square to pick a villager who fits its row and column.
                  </p>
                )}
              </div>
            </section>

            <div className="lg:col-start-2">
              <Legend />
            </div>

            <section
              aria-labelledby="summary-title"
              className="rounded-lg border border-hairline bg-surface-doc px-4 py-3 lg:col-start-2 lg:self-start"
            >
              <h2 id="summary-title" className="mb-2 text-xs font-bold uppercase tracking-wide text-mute">
                Your record
              </h2>
              <StatTiles stats={stats} compact />
              {stats.gamesPlayed === 0 && (
                <p className="mt-2 text-[13px] text-mute">No games yet. Your record starts at your first guess.</p>
              )}
            </section>
          </div>
        )}
      </main>

      <SiteFooter />

      <PickVillagerDialog announce={announce} />
      <HowToPlayDialog open={isHowToPlayOpen} onClose={() => dispatch(closeHowToPlayModal())} />
      <StatsDialog open={isStatsOpen} onClose={() => setStatsOpen(false)} />
      <Dialog
        open={isConfirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Start a new game?"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button onClick={() => setConfirmOpen(false)}>Keep playing</Button>
            <Button
              variant="primary"
              onClick={() => {
                setConfirmOpen(false)
                onNewGame()
              }}
            >
              Deal a new grid
            </Button>
          </div>
        }
      >
        <p>This grid will be cleared. It still counts as played, and your stats are kept.</p>
      </Dialog>
    </>
  )
}
