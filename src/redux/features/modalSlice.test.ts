import { describe, expect, it } from 'vitest'

import reducer, {
  openPickAVillagerModal,
  closePickAVillagerModal,
  openHowToPlayModal,
  closeHowToPlayModal,
} from '@/redux/features/modalSlice'

describe('modalSlice', () => {
  const initial = reducer(undefined, { type: '@@init' })

  it('starts with every modal closed', () => {
    expect(initial).toEqual({
      isPickAVillagerModalActive: false,
      isHowToPlayModalActive: false,
      isEndOfGameModalActive: false,
    })
  })

  it('opens and closes the Pick a villager modal', () => {
    const opened = reducer(initial, openPickAVillagerModal())
    expect(opened.isPickAVillagerModalActive).toBe(true)
    expect(reducer(opened, closePickAVillagerModal()).isPickAVillagerModalActive).toBe(false)
  })

  it('opens and closes the How to play modal', () => {
    const opened = reducer(initial, openHowToPlayModal())
    expect(opened.isHowToPlayModalActive).toBe(true)
    expect(reducer(opened, closeHowToPlayModal()).isHowToPlayModalActive).toBe(false)
  })

  it('keeps the two modals independent', () => {
    const both = reducer(reducer(initial, openHowToPlayModal()), openPickAVillagerModal())
    const oneClosed = reducer(both, closeHowToPlayModal())
    expect(oneClosed.isPickAVillagerModalActive).toBe(true)
  })
})
