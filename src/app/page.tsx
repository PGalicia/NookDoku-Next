'use client'

/**
 * Imports
 */
// React
import React, { useEffect } from 'react'

// Redux
import { useAppDispatch, useAppSelector } from '@/redux/hooks'
import { setupGame } from '@/redux/features/villagersSlice'

// Components
import GameStats from '@/components/GameStats'
import ModalPickAVillager from '@/components/ModalPickAVillager'
import GameGrid from '@/components/GameGrid'
import ModalHowToPlay from '@/components/ModalHowToPlay'
import ButtonDefault from '@/components/ButtonDefault'

export default function Home() {
  /**
   * Redux
   */
  const isReady = useAppSelector((state) => state.grid.isReady);
  const isGameOver = useAppSelector((state) => state.grid.isGameOver);
  const score = useAppSelector((state) => state.grid.score);
  const isPickAVillagerModalActive = useAppSelector((state) => state.modal.isPickAVillagerModalActive);
  const isHowToPlayModalActive = useAppSelector((state) => state.modal.isHowToPlayModalActive);
  const dispatch = useAppDispatch();

  /**
   * Hooks
   */
  useEffect(
    () => {
      dispatch(setupGame());
    },
    [dispatch]
  );

  // Update body overflow based on if any modals are active
  useEffect(
    () => {
      if (isHowToPlayModalActive || isPickAVillagerModalActive) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = 'auto';
      }

    },
    [isPickAVillagerModalActive, isHowToPlayModalActive]
  )

  /**
   * Methods
   */
  function handleReload () {
    location.reload();
  }

  return (
    <main>
      {/* Game grid */}
      <div className="p-4">
        <GameGrid />
      </div>

      {!isReady &&
        <div className="text-sm text-center mt-4 font-mono uppercase text-white">Setting up Game</div>
      }

      {isGameOver &&
        <div className="mb-8 flex flex-col gap-2">
          <div className="font-mono text-white text-xl font-bold uppercase text-center">
            Final score: {score}
          </div>
          <div className="font-mono text-white text-[10px] italic uppercase text-center px-4">
            Checkout your stats below or refresh the page to play again!
          </div>
        </div>
      }

      {/* Current player score */}
      {isReady && !isGameOver &&
        <div className="font-mono text-white font-bold uppercase mb-8 text-center">
          <span className="text-sm">Score:</span> {score}
        </div>
      }

      {isReady &&
        <div className="flex flex-col gap-2 items-center mt-4 mb-8 mx-4 w-100">
          {/* Reset button */}
          <ButtonDefault
            buttonText="Reset game"
            extraClasses="w-full"
            onClick={handleReload}
            isSecondary={true}
          />

          <div className="font-mono text-xs text-white uppercase italic text-center">
            You can also just refresh the page to reset the game
          </div>
        </div>
      }

      {/* Villager stats */}
      {isReady && 
        <GameStats />
      }

      {/* Modals */}
      {isPickAVillagerModalActive && <ModalPickAVillager />}
      {isHowToPlayModalActive && <ModalHowToPlay />}
    </main>
  )
}
