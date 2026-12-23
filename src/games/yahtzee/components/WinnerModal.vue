<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  winners: string[]
  standings: { name: string; total: number }[]
}>()

const emit = defineEmits<{ (e: 'restart'): void }>()

const dismissed = ref(false)

function restart(): void {
  dismissed.value = false
  emit('restart')
}
</script>

<template>
  <!-- Floating button to bring the results back after dismissing -->
  <button
    v-if="dismissed"
    type="button"
    class="fixed bottom-5 right-5 z-50 rounded-full bg-primary px-5 py-3 text-sm font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
    @click="dismissed = false"
  >
    🏆 Results
  </button>

  <div
    v-if="!dismissed"
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="winner-title"
  >
    <div class="absolute inset-0 bg-black/40 backdrop-blur-md"></div>

    <div class="relative w-full max-w-md rounded-lg bg-canvas p-6 text-center">
      <!-- Trophy chip mirrors the sudoku win overlay -->
      <div
        class="mx-auto flex size-14 items-center justify-center rounded-full bg-parchment"
      >
        <svg
          class="size-7 text-primary"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
          <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
          <path d="M4 22h16" />
          <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
          <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
          <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
      </div>
      <h2
        id="winner-title"
        class="mt-5 text-[28px] font-semibold leading-tight tracking-display text-ink"
      >
        {{ winners.length > 1 ? "It's a tie!" : 'Winner!' }}
      </h2>
      <p class="mt-1 text-[17px] text-ink-muted-80">
        <span v-for="(winner, i) in winners" :key="winner">
          <span class="font-semibold text-primary">{{ winner }}</span>
          <span v-if="i < winners.length - 1"> &amp; </span>
        </span>
        {{ winners.length > 1 ? 'share the victory!' : 'wins the game!' }}
      </p>

      <div class="mt-5 overflow-hidden rounded-lg border border-hairline">
        <table class="w-full text-sm">
          <tbody class="divide-y divide-hairline">
            <tr
              v-for="(row, i) in standings"
              :key="row.name"
              :class="winners.includes(row.name) ? 'bg-primary/5' : ''"
            >
              <td class="px-3 py-2 text-left text-ink-muted-48">#{{ i + 1 }}</td>
              <td class="px-3 py-2 text-left font-medium text-ink">
                {{ row.name }}
              </td>
              <td class="px-3 py-2 text-right font-semibold text-ink">
                {{ row.total }} pts
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <button
        type="button"
        class="mt-6 w-full rounded-full bg-primary py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        @click="restart"
      >
        Play again
      </button>
      <button
        type="button"
        class="mt-2 text-sm font-normal text-ink-muted-48 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        @click="dismissed = true"
      >
        View final board
      </button>
    </div>
  </div>
</template>