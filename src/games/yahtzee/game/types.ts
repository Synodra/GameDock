export type CategoryId =
  | 'ones'
  | 'twos'
  | 'threes'
  | 'fours'
  | 'fives'
  | 'sixes'
  | 'threeOfAKind'
  | 'fourOfAKind'
  | 'fullHouse'
  | 'smallStraight'
  | 'largeStraight'
  | 'yahtzee'
  | 'chance'

export type Section = 'upper' | 'lower'

export interface Category {
  id: CategoryId
  label: string
  section: Section
  /** Short explanation of how the category is scored (shown as a tooltip). */
  description: string
}

export const CATEGORIES: Category[] = [
  { id: 'ones', label: 'Ones', section: 'upper', description: 'Sum of dice showing 1s' },
  { id: 'twos', label: 'Twos', section: 'upper', description: 'Sum of dice showing 2s' },
  { id: 'threes', label: 'Threes', section: 'upper', description: 'Sum of dice showing 3s' },
  { id: 'fours', label: 'Fours', section: 'upper', description: 'Sum of dice showing 4s' },
  { id: 'fives', label: 'Fives', section: 'upper', description: 'Sum of dice showing 5s' },
  { id: 'sixes', label: 'Sixes', section: 'upper', description: 'Sum of dice showing 6s' },
  {
    id: 'threeOfAKind',
    label: '3 of a Kind',
    section: 'lower',
    description: 'Three or more dice of the same value. Score the sum of all five dice.',
  },
  {
    id: 'fourOfAKind',
    label: '4 of a Kind',
    section: 'lower',
    description: 'Four or more dice of the same value. Score the sum of all five dice.',
  },
  {
    id: 'fullHouse',
    label: 'Full House',
    section: 'lower',
    description: 'Three of one value and two of another. Score 25 (five of a kind does not count).',
  },
  {
    id: 'smallStraight',
    label: 'Small Straight',
    section: 'lower',
    description: 'Four consecutive values, e.g. 2-3-4-5. Score 30.',
  },
  {
    id: 'largeStraight',
    label: 'Large Straight',
    section: 'lower',
    description: 'Five consecutive values: 1-2-3-4-5 or 2-3-4-5-6. Score 40.',
  },
  {
    id: 'yahtzee',
    label: 'Yahtzee',
    section: 'lower',
    description: 'Five dice of the same value. Score 50.',
  },
  {
    id: 'chance',
    label: 'Chance',
    section: 'lower',
    description: 'Any combination. Score the sum of all five dice.',
  },
]

export const UPPER_CATEGORIES = CATEGORIES.filter((c) => c.section === 'upper')
export const LOWER_CATEGORIES = CATEGORIES.filter((c) => c.section === 'lower')

export type Scores = Record<CategoryId, number | null>

export function emptyScores(): Scores {
  return CATEGORIES.reduce((acc, c) => {
    acc[c.id] = null
    return acc
  }, {} as Scores)
}

export interface RoundState {
  scores: Scores
}

export function newRound(): RoundState {
  return { scores: emptyScores() }
}

export interface PlayerState {
  name: string
  rounds: RoundState[]
  /** +100 bonuses earned in this game: the first Yahtzee 50 is automatic,
   *  subsequent ones are claimed manually (persists across rounds). */
  yahtzeeBonusCount: number
}

export type GameMode = 'single' | 'target'

export type Phase = 'setup' | 'playing' | 'finished'