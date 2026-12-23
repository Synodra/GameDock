import type { CategoryId, RoundState, Scores } from './types'
import { UPPER_CATEGORIES, LOWER_CATEGORIES } from './types'

/** Sum of the filled upper-section scores of a round (nulls count as 0). */
export function upperSubtotal(scores: Scores): number {
  return UPPER_CATEGORIES.reduce((acc, c) => acc + (scores[c.id] ?? 0), 0)
}

/** Sum of the filled lower-section scores of a round (nulls count as 0). */
export function lowerSubtotal(scores: Scores): number {
  return LOWER_CATEGORIES.reduce((acc, c) => acc + (scores[c.id] ?? 0), 0)
}

/** +35 upper-section bonus when the upper subtotal reaches 63. */
export function upperBonus(scores: Scores): number {
  return upperSubtotal(scores) >= 63 ? 35 : 0
}

/** Total score of a single round, bonuses included. */
export function roundTotal(round: RoundState): number {
  return (
    upperSubtotal(round.scores) +
    upperBonus(round.scores) +
    lowerSubtotal(round.scores)
  )
}

/**
 * Every score a player may legitimately enter for a category (dice are rolled
 * outside the app, so the player picks the value that matches their roll).
 */
export function legalValues(id: CategoryId): number[] {
  const faces: Partial<Record<CategoryId, number>> = {
    ones: 1,
    twos: 2,
    threes: 3,
    fours: 4,
    fives: 5,
    sixes: 6,
  }
  const face = faces[id]
  if (face !== undefined) {
    // 0 plus every multiple of the face value up to five dice.
    return Array.from({ length: 6 }, (_, i) => i * face)
  }
  if (id === 'fullHouse') return [0, 25]
  if (id === 'smallStraight') return [0, 30]
  if (id === 'largeStraight') return [0, 40]
  if (id === 'yahtzee') return [0, 50]
  // 3 of a kind, 4 of a kind and chance: 0, or any sum of five dice (5–30).
  return [0, ...Array.from({ length: 26 }, (_, i) => i + 5)]
}