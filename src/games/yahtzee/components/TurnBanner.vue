<script setup lang="ts">
import { computed } from 'vue'
import type { GameMode } from '../game/types'
import { CATEGORIES } from '../game/types'

const props = defineProps<{
  playerName: string
  mode: GameMode
  target: number
  round: number
  /** Turns completed in the current round; the current turn is turnsInRound + 1. */
  turnsInRound: number
  playerCount: number
  canAdvance: boolean
  advanceLabel: string
  /** Show the mobile bottom bar — only while a game is in progress. */
  showMobileBar: boolean
}>()

const emit = defineEmits<{
  (e: 'newGame'): void
  (e: 'nextPlayer'): void
}>()

/** Mode-aware turn info, shared by the banner and the mobile bottom bar. */
const turnInfo = computed(() => {
  if (props.mode === 'single') {
    const totalTurns = props.playerCount * CATEGORIES.length
    return `Round ${props.round} · turn ${props.turnsInRound + 1}/${totalTurns}`
  }
  return `Round ${props.round} — first to reach ${props.target} points wins`
})

/** Primary CTA pill, shared by the banner (sm+) and the mobile bottom bar. */
const ctaClasses =
  'rounded-full bg-primary px-5 py-2 text-sm font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:cursor-not-allowed disabled:opacity-40'

</script>

<template>
  <header class="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h2 class="text-[21px] font-semibold tracking-display text-ink">
        {{ playerName }}'s turn
      </h2>
      <p class="mt-1 text-sm text-ink-muted-48">{{ turnInfo }}</p>
    </div>
    <div class="flex items-center gap-2">
      <!-- CTA moves to the mobile bottom bar; New game stays in the banner at
           all sizes (rarely used, and the confirm dialog fixes mis-taps). -->
      <button
        type="button"
        :class="[ctaClasses, 'hidden sm:inline-block']"
        :disabled="!canAdvance"
        :title="
          canAdvance
            ? undefined
            : 'Turns switch automatically after each score; use this button to end the round'
        "
        @click="emit('nextPlayer')"
      >
        {{ canAdvance ? advanceLabel : 'Next player' }} →
      </button>
      <button
        type="button"
        class="rounded-full border-2 border-transparent bg-canvas px-4 py-2 text-sm font-normal text-ink transition-[transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        @click="emit('newGame')"
      >
        New game
      </button>
    </div>
  </header>

  <!-- Mobile bottom bar: the primary CTA within thumb reach, above the
       safe area. Parchment at 80% + blur, hairline edge — no shadow. -->
  <div
    v-if="showMobileBar"
    class="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-parchment/80 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
  >
    <div class="flex items-center justify-between gap-3 px-4 py-3">
      <div class="min-w-0">
        <div class="truncate text-sm font-semibold text-ink">{{ playerName }}</div>
        <div class="truncate text-xs text-ink-muted-48">{{ turnInfo }}</div>
      </div>
      <button
        type="button"
        :class="ctaClasses"
        :disabled="!canAdvance"
        :title="
          canAdvance
            ? undefined
            : 'Turns switch automatically after each score; use this button to end the round'
        "
        @click="emit('nextPlayer')"
      >
        {{ canAdvance ? advanceLabel : 'Next player' }} →
      </button>
    </div>
  </div>
</template>