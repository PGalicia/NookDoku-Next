/**
 * Imports
 */
// Redux hooks
import { useAppDispatch, useAppSelector } from '@/redux/hooks'

// Redux
import {
  selectSelectedCell,
  selectCell,
  showImageHint,
  spendChance,
  showNameHint
} from '@/redux/features/gridSlice'
import { closePickAVillagerModal } from '@/redux/features/modalSlice'

// Components
import Image from 'next/image'
import AutocompleteDefault from '@/components/AutocompleteDefault'
import ScoreContainer from '@/components/ScoreContainer'
import ButtonDefault from '@/components/ButtonDefault'
import ModalDefault from '@/components/ModalDefault'

// Utilities
import parsedCategory from '@/utilities/parsedCategory'

// Game logic
import { maskName } from '@/lib/game/search'
import { canAffordHint } from '@/lib/game/scoring'

export default function ModalPickAVillager () {
  /**
   * Redux
   */
  const cell = useAppSelector(selectSelectedCell)
  const dispatch = useAppDispatch()

  // The modal is only opened for a selected cell
  if (!cell) {
    return null
  }

  // A hint costs a chance, so it is only offered while it cannot use up the last one
  const canUseHint = canAffordHint(cell.currentScore)
  const isImageHintShowing = cell.isShowingHintImages
  const isNameHintShowing = cell.isShowingHintName

  /**
   * Events
   */
  // Determines what happens when user closes the modal
  function onCloseClick () {
    // Reset selected cell
    dispatch(selectCell(-1))

    // Close modal
    dispatch(closePickAVillagerModal())
  }

  // Show the possible villagers' images, for one chance
  function onShowImageHint () {
    dispatch(showImageHint())
    dispatch(spendChance())
  }

  // Show the first letter of each possible villager's name, for one chance
  function onShowNameHint () {
    dispatch(showNameHint())
    dispatch(spendChance())
  }

  return (
    <ModalDefault
      name="Pick a villager"
      onCloseClick={onCloseClick}
    >
        {/* Modal main */}
        <div className="p-4 font-mono text-sm flex flex-col gap-2">
          {/* Modal category */}
          {
            (cell.rowCategory.value || cell.colCategory.value) &&
            <div>
              Category: <span className="font-bold">{parsedCategory(cell.rowCategory.value)}</span> / <span className="font-bold">{parsedCategory(cell.colCategory.value)}</span>
            </div>
          }

          {/* Score counter */}
          <div className="flex">
            <div className="mr-4">
              Counter:
            </div>

            <div className="flex gap-1 items-center">
              <ScoreContainer
                maxScore={cell.maxScore}
                currentScore={cell.currentScore}
              />
            </div>
          </div>

          {/* Hint buttons */}
          <div className="flex flex-col gap-2 px-0 py-2">
            <div>
              Hint:
            </div>
            <ButtonDefault
              buttonText="Show possible villagers"
              onClick={onShowImageHint}
              isDisabled={isImageHintShowing || !canUseHint}
            />
            {
              isImageHintShowing &&
              <ButtonDefault
                buttonText="Show name hint"
                onClick={onShowNameHint}
                isDisabled={isNameHintShowing || !canUseHint}
              />
            }
          </div>

          {/* Villager image/name hint */}
          {
            isImageHintShowing &&
            <div className="max-h-[200px] flex overflow-x-auto overflow-y-hidden gap-2 flex-shrink-0 py-4 px-0">
              {cell.villagers.map((villager) => {
                return (
                  <div
                    key={villager.id}
                    className="flex flex-col"
                  >
                    {/* Villager image hint */}
                    <div className="w-[80px] h-[100px] bg-white border-2 border-primary flex basis-[100px] flex-shrink-0 flex-grow-0 rounded-lg justify-center">
                      <Image
                        src={villager.image_url}
                        alt="villager image"
                        className="h-full w-auto p-2 object-contain"
                        width={130}
                        height={130}
                      />
                    </div>
                    {/* Villager name hint */}
                    {
                      isNameHintShowing &&
                      <div className="text-center flex-grow-0 mt-2 tracking-widest font-mono">
                        {maskName(villager.name)}
                      </div>
                    }
                  </div>
                )
              })}
            </div>
          }

        </div>

        {/* Villager name input */}
        <AutocompleteDefault />
    </ModalDefault>
  )
}