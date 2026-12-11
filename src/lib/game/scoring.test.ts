import { describe, expect, it } from 'vitest'

import { canAffordHint, cellPoints, initialChances, isGameComplete, loseChance } from '@/lib/game/scoring'
import { villager } from '@/test/helpers'

const one = [villager('Bob')]
const two = [villager('Bob'), villager('Bones')]

describe('initialChances', () => {
  it('gives 3 chances when anyone fits and none otherwise', () => {
    expect(initialChances(5)).toBe(3)
    expect(initialChances(1)).toBe(3)
    expect(initialChances(0)).toBe(0)
  })
})

describe('cellPoints', () => {
  it.each([
    [3, 30],
    [2, 20],
    [1, 10],
    [0, 0],
  ])('is 10 per remaining chance on multi-villager cells (%i → %i)', (currentScore, points) => {
    expect(cellPoints({ currentScore, villagers: two })).toBe(points)
  })

  it.each([
    [3, 60],
    [2, 40],
    [1, 20],
  ])('is 20 per remaining chance on single-villager cells (%i → %i)', (currentScore, points) => {
    expect(cellPoints({ currentScore, villagers: one })).toBe(points)
  })
})

describe('loseChance', () => {
  it('takes one chance and locks the cell at zero', () => {
    expect(loseChance(3)).toEqual({ currentScore: 2, isLocked: false })
    expect(loseChance(1)).toEqual({ currentScore: 0, isLocked: true })
  })

  it('never goes below zero', () => {
    expect(loseChance(0)).toEqual({ currentScore: 0, isLocked: true })
  })
})

describe('canAffordHint', () => {
  it('only allows a hint that leaves at least one chance', () => {
    expect(canAffordHint(3)).toBe(true)
    expect(canAffordHint(2)).toBe(true)
    expect(canAffordHint(1)).toBe(false)
    expect(canAffordHint(0)).toBe(false)
  })
})

describe('isGameComplete', () => {
  it('is true only when every cell is complete', () => {
    expect(isGameComplete([{ isComplete: true }, { isComplete: true }])).toBe(true)
    expect(isGameComplete([{ isComplete: true }, { isComplete: false }])).toBe(false)
    expect(isGameComplete([])).toBe(true)
  })
})
