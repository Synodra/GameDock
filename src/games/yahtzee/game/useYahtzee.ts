import { computed, ref } from 'vue'
import type { CategoryId, GameMode, Phase, PlayerState, RoundState } from './types'
import { CATEGORIES, newRound } from './types'
import { legalValues, roundTotal } from './scoring'

export function useYahtzee() {
  const phase = ref<Phase>('setup')
  const mode = ref<GameMode>('single')
  const target = ref(300)
  const players = ref<PlayerState[]>([])
  const round = ref(0)
  const turnInRound = ref(0)
  /** Total turns (category picks) completed in the current round. */
  const turnsInRound = ref(0)
  /** True once the current player has entered this turn's score. */
  const turnScored = ref(false)
  const winnerNames = ref<string[]>([])

  const currentPlayer = computed<PlayerState | null>(
    () => players.value[turnInRound.value] ?? null,
  )
  const currentPlayerIndex = computed(() => turnInRound.value)
  const currentRoundState = computed<RoundState | null>(() => {
    const player = currentPlayer.value
    return player ? (player.rounds[round.value] ?? null) : null
  })
  /** True once the round's last score is in: the banner button then ends the
   *  round, since turns otherwise switch automatically after each score. */
  const canAdvance = computed(() => phase.value === 'playing' && turnScored.value)
  /** True when the current turn is the last one of the round. */
  const lastTurnOfRound = computed(
    () => turnsInRound.value + 1 >= players.value.length * CATEGORIES.length,
  )

  function totalOf(player: PlayerState): number {
    return player.rounds.reduce((acc, r) => acc + roundTotal(r), 0) + 100 * player.yahtzeeBonusCount
  }

  const totals = computed(() => players.value.map(totalOf))

  function startGame(names: string[], gameMode: GameMode, targetScore: number): void {
    mode.value = gameMode
    target.value = targetScore
    players.value = names.map((name) => ({ name, rounds: [newRound()], yahtzeeBonusCount: 0 }))
    round.value = 0
    turnInRound.value = 0
    turnsInRound.value = 0
    turnScored.value = false
    phase.value = 'playing'
  }

  function chooseCategory(id: CategoryId, value: number, bonusYahtzee = false): void {
    if (phase.value !== 'playing' || turnScored.value) return
    const roundState = currentRoundState.value
    if (!roundState || roundState.scores[id] !== null) return
    if (!legalValues(id).includes(value)) return
    roundState.scores[id] = value
    const player = currentPlayer.value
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
    turnScored.value = true
    // Switch to the next player automatically. The last turn of the round is
    // left pending so the banner button can finish the game or start a new round.
    if (!lastTurnOfRound.value) nextPlayer()
  }

  function nextPlayer(): void {
    if (!canAdvance.value) return
    turnsInRound.value += 1
    const turnsPerRound = players.value.length * CATEGORIES.length

    if (turnsInRound.value < turnsPerRound) {
      turnInRound.value = (turnInRound.value + 1) % players.value.length
      turnScored.value = false
      return
    }

    // Every player has filled all 13 categories: the round is complete.
    if (mode.value === 'single') {
      finishGame()
      return
    }
    if (Math.max(...totals.value) >= target.value) {
      finishGame()
      return
    }
    // Start a new round for every player.
    for (const player of players.value) player.rounds.push(newRound())
    round.value += 1
    turnsInRound.value = 0
    turnInRound.value = 0
    turnScored.value = false
  }

  function finishGame(): void {
    phase.value = 'finished'
    const best = Math.max(...totals.value)
    winnerNames.value = players.value
      .filter((_, i) => totals.value[i] === best)
      .map((p) => p.name)
  }

  function reset(): void {
    phase.value = 'setup'
    players.value = []
    round.value = 0
    turnInRound.value = 0
    turnsInRound.value = 0
    turnScored.value = false
    winnerNames.value = []
  }

  return {
    phase,
    mode,
    target,
    players,
    round,
    turnInRound,
    turnsInRound,
    turnScored,
    winnerNames,
    currentPlayer,
    currentPlayerIndex,
    currentRoundState,
    canAdvance,
    lastTurnOfRound,
    totals,
    startGame,
    chooseCategory,
    nextPlayer,
    totalOf,
    reset,
  }
}