import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'

import ModalPickAVillager from '@/components/ModalPickAVillager'
import { addToGridObject, updateSelectedCell } from '@/redux/features/gridObjectSlice'
import { openPickAVillagerModal } from '@/redux/features/modalSlice'
import { cell, loadVillagers, makeTestStore, villager } from '@/test/helpers'

import type { GridObjectType } from '@/types/GridObjectType'

function renderModal(target: GridObjectType) {
  const store = makeTestStore()
  loadVillagers(store)
  store.dispatch(addToGridObject([target]))
  store.dispatch(updateSelectedCell(0))
  store.dispatch(openPickAVillagerModal())
  render(
    <Provider store={store}>
      <ModalPickAVillager />
    </Provider>,
  )
  return { store, current: () => store.getState().gridObjectReducer.gridObject[0] }
}

const imagesButton = () => screen.getByRole('button', { name: 'Show possible villagers' }) as HTMLButtonElement
const nameButton = () => screen.queryByRole('button', { name: 'Show name hint' }) as HTMLButtonElement | null

const bob = villager('Bob')
const bones = villager('Bones')

describe('ModalPickAVillager', () => {
  it('shows the cell categories with display names', () => {
    renderModal(cell({ villagers: [bob] }))
    expect(screen.getByText('Cat')).toBeTruthy()
    expect(screen.getByText('Lazy')).toBeTruthy()
  })

  it('costs one chance to show the possible villagers, then disables that hint', () => {
    const { current } = renderModal(cell({ villagers: [bob, bones] }))
    expect(nameButton()).toBeNull()

    fireEvent.click(imagesButton())

    expect(current()).toMatchObject({ currentScore: 2, isShowingHintImages: true })
    expect(screen.getAllByAltText('villager image').map((img) => img.getAttribute('src')))
      .toEqual([bob.image_url, bones.image_url])
    expect(imagesButton().disabled).toBe(true)
    expect(nameButton()).not.toBeNull()
  })

  it('costs one more chance to show the first letter of each name', () => {
    const { current } = renderModal(cell({ villagers: [bob, bones] }))
    fireEvent.click(imagesButton())
    fireEvent.click(nameButton()!)

    expect(current()).toMatchObject({ currentScore: 1, isShowingHintName: true })
    expect(screen.getByText('B--')).toBeTruthy()
    expect(screen.getByText('B----')).toBeTruthy()
    expect(nameButton()!.disabled).toBe(true)
  })

  it('keeps spaces when masking a name', () => {
    const bigTop = villager('Big Top')
    renderModal(cell({ villagers: [bigTop], isShowingHintImages: true, isShowingHintName: true, currentScore: 1 }))
    expect(screen.getByText('B-- ---')).toBeTruthy()
  })

  it('disables both hints when only one chance is left, so a hint can never lock the cell', () => {
    renderModal(cell({ villagers: [bob], currentScore: 1, isShowingHintImages: false }))
    expect(imagesButton().disabled).toBe(true)
  })

  it('clears the selected cell and closes when the close control is clicked', () => {
    const { store } = renderModal(cell({ villagers: [bob] }))
    fireEvent.click(screen.getByText('x'))

    expect(store.getState().gridObjectReducer.currentlySelectedCell).toBe(-1)
    expect(store.getState().modalReducer.isPickAVillagerModalActive).toBe(false)
  })
})
