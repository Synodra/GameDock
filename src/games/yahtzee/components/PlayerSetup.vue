<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GameMode } from '../game/types'
import YahtzeeIcon from '../YahtzeeIcon.vue'

const emit = defineEmits<{
  (e: 'start', names: string[], mode: GameMode, target: number): void
}>()

const names = ref<string[]>(['', ''])
const mode = ref<GameMode>('single')
const target = ref<number>(300)

function addPlayer(): void {
  names.value.push('')
}

function removePlayer(index: number): void {
  if (names.value.length <= 2) return
  names.value.splice(index, 1)
}

const trimmed = computed(() => names.value.map((n) => n.trim()))

const error = computed<string | null>(() => {
  if (trimmed.value.some((n) => !n)) return 'Please give every player a name.'
  if (trimmed.value.length < 2) return 'You need at least 2 players.'
  const seen = new Set<string>()
  for (const name of trimmed.value) {
    const key = name.toLowerCase()
    if (seen.has(key)) return 'Player names must be unique.'
    seen.add(key)
  }
  return null
})

function start(): void {
  if (error.value) return
  emit('start', trimmed.value, mode.value, Math.max(1, Math.round(target.value) || 300))
}
</script>

<template>
  <!-- Parchment tile; the setup card floats on it like the store utility
       cards (white, hairline, rounded-lg, no shadow). Height accounts for
       the 44px global nav so the card centers without extra scroll. -->
  <div
    class="flex min-h-[calc(100dvh-2.75rem)] items-center justify-center bg-parchment px-4 py-10 sm:py-14"
  >
    <div class="w-full max-w-xl rounded-lg border border-hairline bg-canvas p-6 sm:p-8">
      <div class="text-center">
        <span
          class="mx-auto flex size-12 items-center justify-center rounded-sm bg-parchment text-ink"
        >
          <YahtzeeIcon class="size-6" />
        </span>
        <h1 class="mt-3 text-[28px] font-semibold leading-tight tracking-display text-ink">
          Yahtzee
        </h1>
        <p class="mt-1 text-sm text-ink-muted-48">
          Pass &amp; play — define your players to begin
        </p>
      </div>

      <!-- Players -->
      <div class="mt-7 space-y-3">
        <div v-for="(name, index) in names" :key="index" class="flex items-center gap-2">
          <span
            class="flex size-9 shrink-0 items-center justify-center rounded-full bg-parchment text-sm font-semibold text-ink"
          >
            {{ index + 1 }}
          </span>
          <input
            v-model="names[index]"
            type="text"
            maxlength="20"
            placeholder="Player name"
            class="w-full rounded-sm border border-hairline bg-canvas px-3 py-2 text-ink placeholder:text-ink-muted-48 focus:outline-2 focus:outline-offset-2 focus:outline-primary-focus"
          />
          <button
            v-if="names.length > 2"
            type="button"
            class="flex size-9 shrink-0 items-center justify-center rounded-sm text-ink-muted-48 transition-colors hover:bg-parchment hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
            title="Remove player"
            @click="removePlayer(index)"
          >
            ✕
          </button>
        </div>
        <button
          type="button"
          class="w-full rounded-full border-2 border-dashed border-hairline py-2 text-sm font-normal text-ink-muted-48 transition-[border-color,color,transform] duration-150 hover:border-primary-focus hover:text-primary active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
          @click="addPlayer"
        >
          + Add player
        </button>
      </div>

      <!-- Game mode -->
      <div class="mt-7">
        <h2 class="text-sm font-semibold text-ink">Game mode</h2>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <label
            class="cursor-pointer rounded-lg border-2 p-4 transition-[border-color,background-color] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-focus"
            :class="
              mode === 'single'
                ? 'border-primary bg-primary/5'
                : 'border-hairline bg-canvas hover:border-primary/40'
            "
          >
            <input v-model="mode" type="radio" value="single" class="sr-only" />
            <div class="font-semibold text-ink">Single game</div>
            <div class="mt-1 text-xs text-ink-muted-48">
              13 turns each — highest score wins
            </div>
          </label>
          <label
            class="cursor-pointer rounded-lg border-2 p-4 transition-[border-color,background-color] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-focus"
            :class="
              mode === 'target'
                ? 'border-primary bg-primary/5'
                : 'border-hairline bg-canvas hover:border-primary/40'
            "
          >
            <input v-model="mode" type="radio" value="target" class="sr-only" />
            <div class="font-semibold text-ink">Play to target</div>
            <div class="mt-1 text-xs text-ink-muted-48">
              Keep playing rounds until someone reaches the target score
            </div>
          </label>
        </div>
      </div>

      <!-- Target score -->
      <div v-if="mode === 'target'" class="mt-4">
        <label for="target-score" class="text-sm font-normal text-ink">
          Target score
        </label>
        <div class="mt-2 flex items-center gap-2">
          <input
            id="target-score"
            v-model.number="target"
            type="number"
            min="1"
            step="1"
            class="w-32 rounded-sm border border-hairline bg-canvas px-3 py-2 text-ink focus:outline-2 focus:outline-offset-2 focus:outline-primary-focus"
          />
          <button
            v-for="preset in [250, 300, 500]"
            :key="preset"
            type="button"
            class="rounded-full px-3 py-1.5 text-xs font-normal transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
            :class="
              target === preset
                ? 'bg-primary text-white'
                : 'bg-parchment text-ink-muted-80 hover:bg-divider-soft'
            "
            @click="target = preset"
          >
            {{ preset }}
          </button>
        </div>
      </div>

      <p v-if="error" class="mt-4 text-sm font-normal text-danger">{{ error }}</p>

      <button
        type="button"
        class="mt-7 w-full rounded-full bg-primary py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="!!error"
        @click="start"
      >
        Start game
      </button>
    </div>
  </div>
</template>