import type { CategoryId } from '../src/games/yahtzee/game/types'
import { upperBonus, roundTotal, legalValues } from '../src/games/yahtzee/game/scoring'
import { emptyScores } from '../src/games/yahtzee/game/types'
import { useYahtzee } from '../src/games/yahtzee/game/useYahtzee'

let failures = 0
function check(name: string, actual: unknown, expected: unknown): void {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  if (!ok) failures++
  console.log(
    `${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ` — got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`,
  )
}

function playTurn(g: ReturnType<typeof useYahtzee>): void {
  const roundState = g.currentRoundState.value!
  const id = Object.keys(roundState.scores).find(
    (k) => roundState.scores[k as CategoryId] === null,
  )! as CategoryId
  const values = legalValues(id)
  g.chooseCategory(id, values[values.length - 1])
  // Scoring auto-passes the turn, except on the round's last turn, which must
  // be advanced explicitly to finish the game or start the next round.
  if (g.turnScored.value) g.nextPlayer()
}

// --- Legal values ---
check('ones values', legalValues('ones'), [0, 1, 2, 3, 4, 5])
check('sixes values', legalValues('sixes'), [0, 6, 12, 18, 24, 30])
check('full house values', legalValues('fullHouse'), [0, 25])
check('large straight values', legalValues('largeStraight'), [0, 40])
check('chance allows 17', legalValues('chance').includes(17), true)
check('chance rejects 4', legalValues('chance').includes(4), false)

// --- Round totals & upper bonus ---
const s = emptyScores()
s.ones = 10
s.twos = 20
check('round total', roundTotal({ scores: s }), 30)
s.threes = 33 // 63 total → +35 bonus
check('round total with upper bonus', roundTotal({ scores: s }), 98)
check('upper bonus at 63', upperBonus(s), 35)
s.threes = 0 // 30 total
check('no upper bonus below 63', upperBonus(s), 0)

// --- Single game flow: 2 players x 13 turns ---
const g = useYahtzee()
g.startGame(['Alice', 'Bob'], 'single', 0)
check('phase is playing', g.phase.value, 'playing')
check('Alice starts', g.currentPlayer.value?.name, 'Alice')

// Ending the round is only allowed once the last score has been entered.
g.nextPlayer()
check('cannot advance before scoring', g.currentPlayer.value?.name, 'Alice')

// Illegal scores are rejected.
g.chooseCategory('fullHouse', 30)
check('illegal value ignored', g.currentRoundState.value!.scores.fullHouse, null)

// Scoring switches to the next player automatically.
g.chooseCategory('ones', 1)
check('score recorded', g.players.value[0].rounds[0].scores.ones, 1)
check('turn auto-passed to Bob', g.currentPlayer.value?.name, 'Bob')
check('turn score reset after auto-pass', g.turnScored.value, false)

// Play the remaining turns, leaving only the round's last one.
for (let turn = 0; turn < 24; turn++) playTurn(g)

// The last turn of the round is not auto-passed: the banner button ends it.
const lastScores = g.currentRoundState.value!.scores
const lastId = Object.keys(lastScores).find(
  (k) => lastScores[k as CategoryId] === null,
)! as CategoryId
const lastValues = legalValues(lastId)
g.chooseCategory(lastId, lastValues[lastValues.length - 1])
check('last turn stays with the player', g.turnScored.value, true)

// One score per turn: a second pick in the same turn is ignored.
g.chooseCategory(lastId, lastValues[0])
check(
  'second pick ignored',
  g.currentRoundState.value!.scores[lastId],
  lastValues[lastValues.length - 1],
)

g.nextPlayer()
check('single game finished', g.phase.value, 'finished')
check('winner(s) declared', g.winnerNames.value.length >= 1, true)
check(
  'all categories filled',
  g.players.value.every((p) =>
    Object.values(p.rounds[0].scores).every((v) => v !== null),
  ),
  true,
)

// --- Target mode: game ends when target reached ---
const t = useYahtzee()
t.startGame(['A', 'B'], 'target', 1)
for (let turn = 0; turn < 26; turn++) playTurn(t)
check('target mode finished', t.phase.value, 'finished')

// --- Target mode: keeps playing rounds while below target ---
const m = useYahtzee()
m.startGame(['A', 'B'], 'target', 100000)
for (let turn = 0; turn < 26; turn++) playTurn(m)
check('still playing below target', m.phase.value, 'playing')
check('moved to round 2', m.round.value, 1)
check('Alice starts the new round', m.currentPlayer.value?.name, 'A')
check('turn score reset', m.turnScored.value, false)

// --- Yahtzee +100 bonus (per game) ---
const b = useYahtzee()
b.startGame(['A', 'B'], 'single', 0)
check('no bonus at start', b.players.value[0].yahtzeeBonusCount, 0)

// Scoring the first 50 in Yahtzee awards +100 automatically.
b.chooseCategory('yahtzee', 50)
check('first 50 awards the bonus', b.players.value[0].yahtzeeBonusCount, 1)
check('total includes the bonus', b.totalOf(b.players.value[0]), 150)

// A manual claim is rejected while the player has no bonus to build on…
b.chooseCategory('chance', 20, true) // now Bob's turn; he has no bonus yet
check('claim without a first 50 rejected', b.players.value[1].yahtzeeBonusCount, 0)

// …and each accepted claim increments it (Alice's turn again).
b.chooseCategory('ones', 3, true)
check('claim increments the bonus', b.players.value[0].yahtzeeBonusCount, 2)
check('total counts both bonuses', b.totalOf(b.players.value[0]), 253)

// The bonus is game-level: it survives the round reset in target mode.
const p = useYahtzee()
p.startGame(['A', 'B'], 'target', 100000)
p.chooseCategory('yahtzee', 50) // Alice scores her first 50; turn passes to Bob
for (let turn = 0; turn < 25; turn++) playTurn(p)
check('moved to round 2 with the bonus', p.round.value, 1)
check('bonus survives the round reset', p.players.value[0].yahtzeeBonusCount, 1)
const roundSum = p.players.value[0].rounds.reduce((acc, r) => acc + roundTotal(r), 0)
check('total keeps the bonus across rounds', p.totalOf(p.players.value[0]) - roundSum, 100)

// reset() clears the bonus along with the rest of the game state.
b.reset()
check('reset returns to setup', b.phase.value, 'setup')
b.startGame(['A', 'B'], 'single', 0)
check('reset clears the bonus', b.players.value[0].yahtzeeBonusCount, 0)

console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) failed.`)
process.exit(failures === 0 ? 0 : 1)