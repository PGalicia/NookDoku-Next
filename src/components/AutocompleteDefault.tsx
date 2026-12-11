/**
 * Imports
 */
// Redux
import { useDispatch, useSelector } from 'react-redux'
import { AppDispatch } from '@/redux/store'
import {
  getGridObjectBasedOnCellIndex,
  decreaseScoreOnCurrentSelectedCell,
  addToSelectedAnswers,
  markGameHasStarted,
  markThatTheTargetGridObjectIsComplete
} from '@/redux/features/gridObjectSlice'
import { increaseGamesPlayedStat, increaseVillagerStat } from '@/redux/features/villagersSlice'
import { closePickAVillagerModal } from '@/redux/features/modalSlice'

// Types
import type { RootState } from '@/redux/store'

// Game logic
import { resolveAnswer, searchVillagers, splitOnMatch } from '@/lib/game/search'

// React
import { useEffect, useMemo, useRef, useState } from 'react'

export default function AutocompleteDefault() {
  /**
   * State
   */
  const [inputText, setInputText] = useState('');
  const [chosenIndex, setChosenIndex] = useState(0);
  const inputField = useRef<HTMLInputElement | null>(null);

  /**
   * Redux
   */
  const allVillagersData = useSelector((state: RootState) => state.villagersReducer.allVillagersData)
  const gridObject = useSelector((state: RootState) => state.gridObjectReducer.gridObject)
  const hasGameStarted = useSelector((state: RootState) => state.gridObjectReducer.hasGameStarted)
  const currentlySelectedCell = useSelector((state: RootState) => state.gridObjectReducer.currentlySelectedCell)
  const selectedAnswers = useSelector((state: RootState) => state.gridObjectReducer.selectedAnswers)
  const dispatch = useDispatch<AppDispatch>()

  // Each villager can be used once per grid, so used villagers are not suggested
  const usedVillagerIds = useMemo(
    () => new Set(selectedAnswers.map((answer) => answer.villager.id)),
    [selectedAnswers]
  )
  const suggestions = searchVillagers(allVillagersData, inputText, usedVillagerIds)

  /**
   * Hooks
   */
  useEffect(() => {
    // If the inputValue element exists, then focus on that input
    if (inputField.current) {
      inputField.current.focus()
    }
  }, [])

  /**
   * Actions
   */
  // Update the chosen index based on where the user hovers to
  function onMouseEnter (index: number) {
    setChosenIndex(index)
  }

  // Reset chosen index when input is updated
  function onInputUpdate (event: React.ChangeEvent<HTMLInputElement>) {
    setInputText(event.target.value)
    setChosenIndex(0)
  }

  function onKeyPressEvent(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowUp') {
      setChosenIndex(Math.max(chosenIndex - 1, 0))
    } else if ((event.key === 'ArrowDown')) {
      setChosenIndex(Math.max(Math.min(chosenIndex + 1, suggestions.length - 1), 0))
    } else if ((event.key === 'Enter')) {
      onVillagerClick()
    }
  }

  // Determine what happens when users click on a villager
  function onVillagerClick (index: number = chosenIndex) {
    // Nothing to pick when there are no suggestions
    const suggestion = suggestions[index]
    if (!suggestion) {
      return
    }

    // Grab the target gridObject
    const targetGridObject = getGridObjectBasedOnCellIndex(currentlySelectedCell)(gridObject)!

    // The villager with this name who fits the cell, or null for a wrong answer
    const targetVillager = resolveAnswer(suggestion, targetGridObject?.villagers)

    if (targetVillager) {
      // Add the villager to 'selectedAnswers' list. This is to prevent user from accessing an already answered cell
      dispatch(addToSelectedAnswers({
        cellIndex: currentlySelectedCell,
        villager: targetVillager
      }))

      // Increase the villager count
      dispatch(increaseVillagerStat(targetVillager.id))

      // Perform actions needed to close the modal
      closeModalActions()
    } else {
      // If the user chose a wrong answer then decrease their points
      dispatch(decreaseScoreOnCurrentSelectedCell())

      // If the currentScore reaches zero, perform actions needed to close the modal
      if ((targetGridObject?.currentScore - 1) <= 0) {
        closeModalActions();
      }
    }

    // Increase games played count at the beginning of the game
    if (!hasGameStarted) {
      dispatch(markGameHasStarted())
      dispatch(increaseGamesPlayedStat())
    }
  }

  // Actions needed when closing the modal
  function closeModalActions () {
    // Mark that the currently selected cell is completed
    dispatch(markThatTheTargetGridObjectIsComplete());

    // Close Pick a villager modal
    dispatch(closePickAVillagerModal());
  }

  return (
    <>
      <input
        ref={inputField}
        value={inputText}
        className="h-12 text-base rounded py-4 px-2 border-black/10 border-2 border-solid mx-4"
        placeholder="Villager name"
        onChange={onInputUpdate}
        onKeyDown={onKeyPressEvent}
      />

      {/* Suggestion list */}
      <ul className="h-full rounded-lg bg-white text-black py-4 px-0 overflow-y-scroll list-none font-mono mx-4">
        {suggestions.map((suggestion, index) => (
          <li
            key={suggestion.key}
            className={`rounded-lg cursor-pointer py-1 px-2 ${index === chosenIndex ? 'font-bold bg-black/10' : ''}`}
            onClick={() => onVillagerClick(index)}
            onMouseEnter={() => onMouseEnter(index)}
          >
            {splitOnMatch(suggestion.label, inputText).map((part, partIndex) => (
              <span
                key={partIndex}
                className={part.isMatch ? 'underline' : ''}
              >
                {part.text}
              </span>
            ))}
          </li>
        ))}
      </ul>
    </>
  )
}