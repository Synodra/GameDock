import type { CategoryId, GameMode, Phase, PlayerState, RoundState } from './types'
import { CATEGORIES, newRound } from './types'
import { legalValues, roundTotal } from './scoring'

/**
 * Yahtzee game state machine — plain state, no framework reactivity.
 *
 * State fields are mutated in place; derived values (`currentPlayer`,
 * `canAdvance`, …) are methods that read the current state. Views re-render
 * after calling an action.
 */
export interface YahtzeeGame {
  // --- State ---
  phase: Phase
  mode: GameMode
  target: number
  players: PlayerState[]
  round: number
  turnInRound: number
  /** Total turns (category picks) completed in the current round. */
  turnsInRound: number
  /** True once the current player has entered this turn's score. */
  turnScored: boolean
  winnerNames: string[]

  // --- Derived ---
  currentPlayer(): PlayerState | null
  currentPlayerIndex(): number
  currentRoundState(): RoundState | null
  /** True once the round's last score is in: the banner button then ends the
   *  round, since turns otherwise switch automatically after each score. */
  canAdvance(): boolean
  /** True when the current turn is the last one of the round. */
  lastTurnOfRound(): boolean
  totals(): number[]

  // --- Actions ---
  startGame(names: string[], gameMode: GameMode, targetScore: number): void
  chooseCategory(id: CategoryId, value: number, bonusYahtzee?: boolean): void
  nextPlayer(): void
  totalOf(player: PlayerState): number
  reset(): void
}

export function useYahtzee(): YahtzeeGame {
  const game: YahtzeeGame = {
    phase: 'setup',
    mode: 'single',
    target: 300,
    players: [],
    round: 0,
    turnInRound: 0,
    turnsInRound: 0,
    turnScored: false,
    winnerNames: [],

    currentPlayer() {
      return game.players[game.turnInRound] ?? null
    },
    currentPlayerIndex() {
      return game.turnInRound
    },
    currentRoundState() {
      const player = game.currentPlayer()
      return player ? player.rounds[game.round] ?? null : null
    },
    canAdvance() {
      return game.phase === 'playing' && game.turnScored
    },
    lastTurnOfRound() {
      return game.turnsInRound + 1 >= game.players.length * CATEGORIES.length
    },
    totals() {
      return game.players.map((p) => game.totalOf(p))
    },

    startGame(names, gameMode, targetScore) {
      game.mode = gameMode
      game.target = targetScore
      game.players = names.map((name) => ({
        name,
        rounds: [newRound()],
        yahtzeeBonusCount: 0,
      }))
      game.round = 0
      game.turnInRound = 0
      game.turnsInRound = 0
      game.turnScored = false
      game.phase = 'playing'
    },

    chooseCategory(id, value, bonusYahtzee = false) {
      if (game.phase !== 'playing' || game.turnScored) return
      const roundState = game.currentRoundState()
      if (!roundState || roundState.scores[id] !== null) return
      if (!legalValues(id).includes(value)) return
      roundState.scores[id] = value
      const player = game.currentPlayer()
      if (player) {
        // The dice are rolled outside the app, so bonus Yahtzees can't be
        // detected: the first 50 in Yahtzee awards +100 automatically, any
        // later one must be claimed via the score modal's toggle.
        if (id === 'yahtzee' && value === 50 && player.yahtzeeBonusCount === 0) {
          player.yahtzeeBonusCount += 1
        }
        if (bonusYahtzee && player.yahtzeeBonusCount >= 1) {
          player.yahtzeeBonusCount += 1
        }
      }
      game.turnScored = true
      // Switch to the next player automatically. The last turn of the round is
      // left pending so the banner button can finish the game or start a new round.
      if (!game.lastTurnOfRound()) game.nextPlayer()
    },

    nextPlayer() {
      if (!game.canAdvance()) return
      game.turnsInRound += 1
      const turnsPerRound = game.players.length * CATEGORIES.length

      if (game.turnsInRound < turnsPerRound) {
        game.turnInRound = (game.turnInRound + 1) % game.players.length
        game.turnScored = false
        return
      }

      // Every player has filled all 13 categories: the round is complete.
      if (game.mode === 'single') {
        finishGame()
        return
      }
      if (Math.max(...game.totals()) >= game.target) {
        finishGame()
        return
      }
      // Start a new round for every player.
      for (const player of game.players) player.rounds.push(newRound())
      game.round += 1
      game.turnsInRound = 0
      game.turnInRound = 0
      game.turnScored = false
    },

    totalOf(player) {
      return (
        player.rounds.reduce((acc, r) => acc + roundTotal(r), 0) +
        100 * player.yahtzeeBonusCount
      )
    },

    reset() {
      game.phase = 'setup'
      game.players = []
      game.round = 0
      game.turnInRound = 0
      game.turnsInRound = 0
      game.turnScored = false
      game.winnerNames = []
    },
  }

  /** Private: move to the finished phase and declare the winners. */
  function finishGame(): void {
    game.phase = 'finished'
    const totals = game.totals()
    const best = Math.max(...totals)
    game.winnerNames = game.players.filter((_, i) => totals[i] === best).map((p) => p.name)
  }

  return game
}