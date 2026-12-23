<script setup lang="ts">
import type { CategoryId, PlayerState, RoundState } from '../game/types'
import { UPPER_CATEGORIES, LOWER_CATEGORIES } from '../game/types'
import { upperBonus } from '../game/scoring'
import InfoTooltip from './InfoTooltip.vue'

const props = defineProps<{
  players: PlayerState[]
  currentPlayerIndex: number
  round: number
  /** True once the current player has entered this turn's score. */
  locked: boolean
}>()

const emit = defineEmits<{ (e: 'select', id: CategoryId): void }>()

function roundOf(player: PlayerState) {
  return player.rounds[props.round]
}

function cellScore(player: PlayerState, id: CategoryId): number | null {
  return roundOf(player)?.scores[id] ?? null
}

function subtotal(player: PlayerState, section: 'upper' | 'lower'): number {
  const categories = section === 'upper' ? UPPER_CATEGORIES : LOWER_CATEGORIES
  return categories.reduce((acc, c) => acc + (cellScore(player, c.id) ?? 0), 0)
}

function roundTotal(player: PlayerState): number {
  const round = roundOf(player)
  if (!round) return 0
  return (
    subtotal(player, 'upper') +
    upperBonus(round.scores) +
    subtotal(player, 'lower')
  )
}

function gameTotal(player: PlayerState): number {
  return (
    player.rounds.reduce((acc, r) => acc + roundTotalOf(r), 0) +
    100 * player.yahtzeeBonusCount
  )
}

function hasUpperBonus(player: PlayerState): boolean {
  const round = roundOf(player)
  return round !== undefined && upperBonus(round.scores) > 0
}

function roundTotalOf(round: RoundState): number {
  const scores = round.scores
  const upper = UPPER_CATEGORIES.reduce((acc, c) => acc + (scores[c.id] ?? 0), 0)
  const lower = LOWER_CATEGORIES.reduce((acc, c) => acc + (scores[c.id] ?? 0), 0)
  return upper + upperBonus(scores) + lower
}

function isSelectable(id: CategoryId, playerIndex: number): boolean {
  return (
    playerIndex === props.currentPlayerIndex &&
    !props.locked &&
    cellScore(props.players[playerIndex]!, id) === null
  )
}
</script>

<template>
  <!-- store-utility-card grammar: white, 1px hairline, rounded-lg, no shadow -->
  <section class="overflow-x-auto rounded-lg border border-hairline bg-canvas">
    <table class="w-full min-w-[560px] text-sm">
      <thead>
        <tr class="border-b border-hairline">
          <th
            class="sticky left-0 z-10 border-r border-hairline bg-canvas px-3 py-3 text-left font-semibold text-ink"
          >
            Category
          </th>
          <th
            v-for="(player, index) in players"
            :key="index"
            class="min-w-[88px] px-3 py-3 text-center"
            :class="index === currentPlayerIndex ? 'border-t-2 border-primary bg-primary/5' : ''"
          >
            <div class="font-semibold text-ink">{{ player.name }}</div>
            <div class="text-xs font-normal tabular-nums text-ink-muted-48">
              {{ gameTotal(player) }} pts
              <span
                v-if="player.yahtzeeBonusCount > 0"
                class="ml-1 rounded-full bg-primary/10 px-1.5 text-xs font-semibold text-primary"
              >
                +{{ 100 * player.yahtzeeBonusCount }}
              </span>
            </div>
          </th>
        </tr>
      </thead>

      <tbody class="divide-y divide-hairline">
        <!-- Upper section header -->
        <tr class="bg-parchment text-xs font-semibold text-ink-muted-48">
          <td
            class="sticky left-0 z-10 border-r border-hairline bg-parchment px-3 py-1.5"
          >
            Upper section
          </td>
        </tr>

        <!-- Upper section -->
        <tr
          v-for="category in UPPER_CATEGORIES"
          :key="category.id"
          class="transition-colors hover:bg-parchment/60"
        >
          <td
            class="sticky left-0 z-10 border-r border-hairline bg-canvas px-3 py-2"
          >
            <InfoTooltip :text="category.description">
              {{ category.label }}
            </InfoTooltip>
          </td>
          <td
            v-for="(player, index) in players"
            :key="index"
            class="px-3 py-3 text-center transition-colors sm:py-2"
            :class="[
              index === currentPlayerIndex ? 'bg-primary/5' : '',
              isSelectable(category.id, index)
                ? 'cursor-pointer hover:bg-primary/10'
                : '',
            ]"
            :title="
              isSelectable(category.id, index)
                ? 'Click to enter a score'
                : undefined
            "
            @click="isSelectable(category.id, index) && emit('select', category.id)"
          >
            <span
              v-if="cellScore(player, category.id) !== null"
              class="font-semibold tabular-nums text-ink"
            >
              {{ cellScore(player, category.id) }}
            </span>
            <span v-else class="text-hairline">—</span>
          </td>
        </tr>

        <!-- Upper subtotal -->
        <tr>
          <td
            class="sticky left-0 z-10 border-r border-hairline bg-canvas px-3 py-2 text-ink"
          >
            Upper subtotal
          </td>
          <td
            v-for="(player, index) in players"
            :key="index"
            class="px-3 py-2 text-center tabular-nums text-ink"
            :class="index === currentPlayerIndex ? 'bg-primary/5' : ''"
          >
            <div>
              {{ subtotal(player, 'upper') }}
              <span
                v-if="hasUpperBonus(player)"
                class="ml-1 rounded-full bg-primary/10 px-1.5 text-xs font-semibold text-primary"
              >
                +35
              </span>
            </div>
            <!-- Progress toward the 63-point upper bonus -->
            <div class="mt-1 h-1 w-full overflow-hidden rounded-full bg-hairline">
              <div
                class="h-full rounded-full bg-primary transition-[width] duration-300"
                :style="{ width: `${Math.min(subtotal(player, 'upper') / 63, 1) * 100}%` }"
              ></div>
            </div>
          </td>
        </tr>

        <!-- Lower section header -->
        <tr class="bg-parchment text-xs font-semibold text-ink-muted-48">
          <td
            class="sticky left-0 z-10 border-r border-hairline bg-parchment px-3 py-1.5"
          >
            Lower section
          </td>
        </tr>

        <!-- Lower section -->
        <tr
          v-for="category in LOWER_CATEGORIES"
          :key="category.id"
          class="transition-colors hover:bg-parchment/60"
        >
          <td
            class="sticky left-0 z-10 border-r border-hairline bg-canvas px-3 py-2"
          >
            <InfoTooltip :text="category.description">
              {{ category.label }}
            </InfoTooltip>
          </td>
          <td
            v-for="(player, index) in players"
            :key="index"
            class="px-3 py-3 text-center transition-colors sm:py-2"
            :class="[
              index === currentPlayerIndex ? 'bg-primary/5' : '',
              isSelectable(category.id, index)
                ? 'cursor-pointer hover:bg-primary/10'
                : '',
            ]"
            :title="
              isSelectable(category.id, index)
                ? 'Click to enter a score'
                : undefined
            "
            @click="isSelectable(category.id, index) && emit('select', category.id)"
          >
            <span
              v-if="cellScore(player, category.id) !== null"
              class="font-semibold tabular-nums text-ink"
            >
              {{ cellScore(player, category.id) }}
            </span>
            <span v-else class="text-hairline">—</span>
          </td>
        </tr>

        <!-- Lower subtotal -->
        <tr>
          <td
            class="sticky left-0 z-10 border-r border-hairline bg-canvas px-3 py-2 text-ink"
          >
            Lower subtotal
          </td>
          <td
            v-for="(player, index) in players"
            :key="index"
            class="px-3 py-2 text-center tabular-nums text-ink"
            :class="index === currentPlayerIndex ? 'bg-primary/5' : ''"
          >
            {{ subtotal(player, 'lower') }}
          </td>
        </tr>

        <!-- Round total -->
        <tr class="bg-parchment font-semibold">
          <td
            class="sticky left-0 z-10 border-r border-hairline bg-parchment px-3 py-2.5 text-ink"
          >
            Round total
          </td>
          <td
            v-for="(player, index) in players"
            :key="index"
            class="px-3 py-2.5 text-center tabular-nums text-ink"
            :class="index === currentPlayerIndex ? 'bg-primary/10' : ''"
          >
            {{ roundTotal(player) }}
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>