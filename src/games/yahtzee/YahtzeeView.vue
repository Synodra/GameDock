<script setup lang="ts">
import { computed, ref } from 'vue'
import { useYahtzee } from './game/useYahtzee'
import type { CategoryId, GameMode } from './game/types'
import { CATEGORIES } from './game/types'
import { legalValues } from './game/scoring'
import PlayerSetup from './components/PlayerSetup.vue'
import TurnBanner from './components/TurnBanner.vue'
import Scorecard from './components/Scorecard.vue'
import ValueModal from './components/ValueModal.vue'
import ConfirmResetModal from './components/ConfirmResetModal.vue'
import WinnerModal from './components/WinnerModal.vue'

const {
  phase,
  mode,
  target,
  players,
  round,
  turnsInRound,
  turnScored,
  winnerNames,
  currentPlayer,
  currentPlayerIndex,
  totals,
  canAdvance,
  startGame,
  chooseCategory,
  nextPlayer,
  reset,
} = useYahtzee()

const modalCategory = ref<CategoryId | null>(null)
/** "New game" always confirms: current scores would be lost. */
const confirmReset = ref(false)

const standings = computed(() =>
  players.value
    .map((player, i) => ({ name: player.name, total: totals.value[i] }))
    .sort((a, b) => b.total - a.total),
)

const modalLabel = computed(
  () => CATEGORIES.find((c) => c.id === modalCategory.value)?.label ?? '',
)

const modalValues = computed<number[]>(() =>
  modalCategory.value === null ? [] : legalValues(modalCategory.value),
)

/** Manual bonus claim is available once the player's first Yahtzee 50 is in. */
const bonusYahtzeeAvailable = computed(
  () => (currentPlayer.value?.yahtzeeBonusCount ?? 0) > 0,
)

/** Label of the end-of-round button; turns switch automatically after each score. */
const advanceLabel = computed(() => {
  if (mode.value === 'single' || Math.max(...totals.value) >= target.value) {
    return 'Finish game'
  }
  return `Start round ${round.value + 2}`
})

function onStart(names: string[], gameMode: GameMode, targetScore: number): void {
  startGame(names, gameMode, targetScore)
}

function onConfirm(value: number, bonusYahtzee = false): void {
  if (modalCategory.value !== null) chooseCategory(modalCategory.value, value, bonusYahtzee)
  modalCategory.value = null
}

function onResetConfirmed(): void {
  confirmReset.value = false
  reset()
}
</script>

<template>
  <PlayerSetup v-if="phase === 'setup'" @start="onStart" />

  <template v-else>
    <!-- Hero tile: the product on a white wall — same rhythm as the sudoku page -->
    <section class="bg-canvas">
      <div
        class="mx-auto w-full max-w-[980px] px-4 pb-2 pt-14 text-center sm:px-6 sm:pb-4 sm:pt-20"
      >
        <h1
          class="text-[34px] font-semibold leading-[1.07] tracking-display text-ink sm:text-[40px] lg:text-[56px]"
        >
          Yahtzee
        </h1>
        <p
          class="mx-auto mt-3 max-w-2xl text-lg font-normal leading-snug text-ink-muted-48 sm:mt-4 sm:text-[24px] lg:text-[28px]"
        >
          Pass &amp; play — roll the dice for real, we keep the score.
        </p>
      </div>
    </section>

    <!-- Turn strip + scorecard on the parchment tile -->
    <section class="bg-parchment" aria-label="Scorecard">
      <div class="mx-auto w-full max-w-[980px] px-4 pb-32 pt-10 sm:px-6 sm:pb-24 sm:pt-12">
        <TurnBanner
          :player-name="currentPlayer?.name ?? ''"
          :mode="mode"
          :target="target"
          :round="round + 1"
          :turns-in-round="turnsInRound"
          :player-count="players.length"
          :can-advance="canAdvance"
          :advance-label="advanceLabel"
          :show-mobile-bar="phase === 'playing'"
          @next-player="nextPlayer()"
          @new-game="confirmReset = true"
        />

        <div class="mx-auto mt-6 max-w-3xl">
          <Scorecard
            :players="players"
            :current-player-index="currentPlayerIndex"
            :round="round"
            :locked="turnScored"
            @select="modalCategory = $event"
          />
        </div>
      </div>
    </section>
  </template>

  <ValueModal
    v-if="phase === 'playing' && modalCategory !== null && currentPlayer"
    :player-name="currentPlayer.name"
    :category-label="modalLabel"
    :values="modalValues"
    :bonus-yahtzee-available="bonusYahtzeeAvailable"
    @confirm="onConfirm"
    @cancel="modalCategory = null"
  />

  <ConfirmResetModal
    v-if="confirmReset"
    @confirm="onResetConfirmed"
    @cancel="confirmReset = false"
  />

  <WinnerModal
    v-if="phase === 'finished'"
    :winners="winnerNames"
    :standings="standings"
    @restart="reset()"
  />
</template>