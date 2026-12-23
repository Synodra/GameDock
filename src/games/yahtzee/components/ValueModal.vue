<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  playerName: string
  categoryLabel: string
  values: number[]
  /** True once the player has scored their first Yahtzee 50: subsequent
   *  Yahtzees are claimed manually via the toggle below. */
  bonusYahtzeeAvailable?: boolean
}>()

const emit = defineEmits<{
  (e: 'confirm', value: number, bonusYahtzee: boolean): void
  (e: 'cancel'): void
}>()

const selected = ref<number | null>(null)
const bonusClaimed = ref(false)
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="value-modal-title"
  >
    <div class="absolute inset-0 bg-black/40 backdrop-blur-md" @click="emit('cancel')"></div>

    <!-- Dialog chrome: hairline-free floating card, no shadow (DESIGN.md) -->
    <div class="relative w-full max-w-md rounded-lg bg-canvas p-6">
      <h2 id="value-modal-title" class="text-xl font-semibold tracking-display text-ink">
        {{ categoryLabel }}
      </h2>
      <p class="mt-1 text-sm text-ink-muted-48">
        Score for {{ playerName }} — pick the value that matches your roll
      </p>

      <div class="mt-5 grid grid-cols-5 gap-2 sm:grid-cols-6">
        <button
          v-for="value in values"
          :key="value"
          type="button"
          class="rounded-full border-2 py-2.5 text-sm font-normal transition-[background-color,border-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
          :class="
            selected === value
              ? 'border-primary bg-primary text-white'
              : 'border-hairline bg-canvas text-ink hover:border-primary-focus'
          "
          @click="selected = value"
        >
          {{ value }}
        </button>
      </div>

      <button
        v-if="bonusYahtzeeAvailable"
        type="button"
        class="mt-3 w-full rounded-full border-2 py-2.5 text-sm font-normal transition-[background-color,border-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        :class="
          bonusClaimed
            ? 'border-primary bg-primary text-white'
            : 'border-hairline bg-canvas text-ink hover:border-primary-focus'
        "
        @click="bonusClaimed = !bonusClaimed"
      >
        Bonus Yahtzee rolled? +100
      </button>

      <button
        type="button"
        class="mt-6 w-full rounded-full bg-primary py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="selected === null"
        @click="selected !== null && emit('confirm', selected, bonusClaimed)"
      >
        <template v-if="selected !== null">Score {{ selected }} for {{ playerName }}</template>
        <template v-else>Pick a value</template>
      </button>
      <button
        type="button"
        class="mt-2 w-full rounded-full py-2 text-sm font-normal text-ink-muted-48 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        @click="emit('cancel')"
      >
        Cancel
      </button>
    </div>
  </div>
</template>