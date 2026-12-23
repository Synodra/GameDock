<script setup>
import { onMounted, onUnmounted, watch } from 'vue';
import SudokuGrid from './components/SudokuGrid.vue';
import { useGame, formatTime } from './composables/useGame.js';
import { DIFFICULTIES } from './lib/sudoku.js';

const {
  difficulty,
  board,
  givens,
  notes,
  selected,
  notesMode,
  conflictHighlight,
  won,
  newBest,
  elapsed,
  bestTime,
  conflicts,
  newGame,
  reset,
  selectCell,
  moveSelection,
  inputDigit,
  clearCell,
  toggleNotesMode,
  toggleConflictHighlight,
} = useGame();

// Picking a difficulty deals a fresh puzzle at that level right away.
watch(difficulty, () => newGame());

function onKeydown(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const { key } = event;
  if (key >= '1' && key <= '9') {
    event.preventDefault();
    inputDigit(Number(key));
  } else if (key === 'Backspace' || key === 'Delete' || key === '0') {
    event.preventDefault();
    clearCell();
  } else if (key === 'ArrowUp') {
    event.preventDefault();
    moveSelection(-1, 0);
  } else if (key === 'ArrowDown') {
    event.preventDefault();
    moveSelection(1, 0);
  } else if (key === 'ArrowLeft') {
    event.preventDefault();
    moveSelection(0, -1);
  } else if (key === 'ArrowRight') {
    event.preventDefault();
    moveSelection(0, 1);
  }
}

onMounted(() => {
  newGame();
  window.addEventListener('keydown', onKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
});
</script>

<template>
  <div class="min-h-screen bg-canvas font-sans text-ink antialiased">
    <!-- Global nav: ultra-thin black bar pinned to the top of every page -->
    <header class="sticky top-0 z-40 hidden bg-surface-black sm:block">
      <div class="mx-auto flex h-11 w-full max-w-[1440px] items-center px-4 sm:px-6">
        <span class="flex items-center gap-2 text-white" aria-label="Sudoku">
          <svg
            class="size-[18px]"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
          </svg>
          <span class="text-xs font-semibold tracking-[-0.01em]">Sudoku</span>
        </span>
      </div>
    </header>

    <!-- Sub-nav: frosted parchment strip with the persistent primary CTA -->
    <div
      class="sticky top-0 z-30 border-b border-black/[0.06] bg-parchment/80 backdrop-blur-xl backdrop-saturate-150 sm:top-11"
    >
      <div
        class="mx-auto flex h-[52px] w-full max-w-[1440px] items-center justify-between px-4 sm:px-6"
      >
        <span class="text-[21px] font-semibold leading-none tracking-[-0.01em] text-ink"
          >Sudoku</span
        >
        <button
          type="button"
          class="rounded-full bg-primary px-4 py-1.5 text-sm font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
          @click="newGame"
        >
          New Puzzle
        </button>
      </div>
    </div>

    <!-- Hero tile: the product on a white wall — headline, tagline, board, pad -->
    <section class="bg-canvas">
      <div
        class="mx-auto w-full max-w-[980px] px-4 pb-10 pt-4 text-center sm:px-6 sm:pb-20 sm:pt-20"
      >
        <h1
          class="hidden text-[34px] font-semibold leading-[1.07] tracking-display text-ink sm:block sm:text-[40px] lg:text-[56px]"
        >
          Sudoku
        </h1>
        <p
          class="mx-auto mt-3 hidden max-w-2xl text-lg font-normal leading-snug text-ink-muted-48 sm:mt-4 sm:block sm:text-[24px] lg:text-[28px]"
        >
          The classic 9×9 number puzzle, elegantly solved.
        </p>

        <!-- Status + quick toggles: kept above the grid so they stay on
             screen while playing. Parchment fills read against the white hero. -->
        <div class="mt-2 flex flex-wrap items-center justify-center gap-2 sm:mt-14">
          <div class="inline-flex items-center gap-2 rounded-full bg-parchment px-4 py-2">
            <svg
              class="size-3.5 shrink-0 text-ink-muted-48"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span class="text-xs text-ink-muted-48">Time</span>
            <span class="text-sm font-semibold tabular-nums text-ink">{{ formatTime(elapsed) }}</span>
          </div>
          <div class="inline-flex items-center gap-2 rounded-full bg-parchment px-4 py-2">
            <svg
              class="size-3.5 shrink-0 text-ink-muted-48"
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
            <span class="text-xs text-ink-muted-48">Best</span>
            <span class="text-sm font-semibold tabular-nums text-ink">
              {{ bestTime === undefined ? '—' : formatTime(bestTime) }}
            </span>
          </div>
          <button
            type="button"
            class="rounded-full border-2 bg-parchment px-4 py-2 text-sm font-normal text-ink transition-[border-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
            :class="notesMode ? 'border-primary-focus' : 'border-transparent'"
            :aria-pressed="notesMode"
            @click="toggleNotesMode"
          >
            Notes
          </button>
          <button
            type="button"
            class="rounded-full border-2 bg-parchment px-4 py-2 text-sm font-normal text-ink transition-[border-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
            :class="conflictHighlight ? 'border-primary-focus' : 'border-transparent'"
            :aria-pressed="conflictHighlight"
            @click="toggleConflictHighlight"
          >
            Conflicts
          </button>
          <button
            type="button"
            class="rounded-full border-2 border-transparent bg-parchment px-4 py-2 text-sm font-normal text-ink transition-[transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
            @click="reset"
          >
            Reset
          </button>
        </div>

        <!-- The board rests on the surface and carries the system's one shadow -->
        <div class="mt-4 sm:mt-8">
          <SudokuGrid
            :board="board"
            :givens="givens"
            :notes="notes"
            :selected="selected"
            :conflicts="conflicts"
            :conflict-highlight="conflictHighlight"
            @select="selectCell"
          />
        </div>

        <!-- Number pad (tap-to-fill, for use without a keyboard) -->
        <div
          class="mx-auto mt-4 grid w-full max-w-[540px] grid-cols-5 gap-2 sm:mt-8 sm:grid-cols-10"
          role="group"
          aria-label="Number pad"
        >
          <button
            v-for="n in 9"
            :key="n"
            type="button"
            class="flex h-12 select-none items-center justify-center rounded-sm border border-hairline bg-canvas text-base font-semibold tabular-nums text-ink transition-[background-color,transform] duration-150 hover:bg-parchment active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:pointer-events-none disabled:opacity-40"
            :disabled="selected === null"
            @click="inputDigit(n)"
          >
            {{ n }}
          </button>
          <button
            type="button"
            class="flex h-12 select-none items-center justify-center rounded-sm border border-hairline bg-canvas text-ink-muted-48 transition-[background-color,transform] duration-150 hover:bg-parchment hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:pointer-events-none disabled:opacity-40"
            :disabled="selected === null"
            aria-label="Erase cell"
            @click="clearCell"
          >
            <svg
              class="size-5"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
              <line x1="18" y1="9" x2="12" y2="15" />
              <line x1="12" y1="9" x2="18" y2="15" />
            </svg>
          </button>
        </div>
      </div>
    </section>

    <!-- Controls tile: parchment canvas, configurator-style chips, no chrome -->
    <section class="bg-parchment" aria-label="Game controls">
      <div class="mx-auto w-full max-w-[980px] px-4 pb-16 pt-10 sm:px-6 sm:py-20">
        <div class="mx-auto w-full max-w-xl">
          <!-- Difficulty -->
          <div>
            <p class="text-sm font-semibold text-ink">Difficulty</p>
            <div class="mt-3 flex flex-wrap gap-2" role="group" aria-label="Difficulty">
              <button
                v-for="(info, key) in DIFFICULTIES"
                :key="key"
                type="button"
                class="rounded-full border-2 bg-canvas px-4 py-2 text-sm font-normal text-ink transition-[border-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
                :class="difficulty === key ? 'border-primary-focus' : 'border-transparent'"
                :aria-pressed="difficulty === key"
                @click="difficulty = key"
              >
                {{ info.label }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer: how-to-play prose + fine print -->
    <footer class="border-t border-hairline bg-canvas">
      <div class="mx-auto w-full max-w-[980px] px-4 py-12 sm:px-6 sm:py-16">
        <h2 class="text-sm font-semibold text-ink">How to play</h2>
        <p class="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-muted-80 sm:text-[17px]">
          Click or tap a cell, then type <kbd class="kbd">1</kbd>–<kbd class="kbd">9</kbd> or use
          the number buttons. <kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd>
          <kbd class="kbd">←</kbd> <kbd class="kbd">→</kbd> move the selection,
          <kbd class="kbd">⌫</kbd> erases. Notes mode adds pencil marks; placing a digit clears
          matching notes nearby.
        </p>
        <p class="mt-8 text-xs text-ink-muted-48">
          Crafted with Vue 3 · Best times are stored on this device
        </p>
      </div>
    </footer>

    <!-- Win overlay -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="won"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="win-title"
      >
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="scale-95 opacity-0"
          enter-to-class="scale-100 opacity-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="scale-100 opacity-100"
          leave-to-class="scale-95 opacity-0"
        >
          <div class="w-full max-w-sm rounded-lg bg-canvas p-8 text-center">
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
              id="win-title"
              class="mt-5 text-[28px] font-semibold leading-tight tracking-display text-ink"
            >
              Puzzle solved!
            </h2>
            <p class="mt-1 text-sm text-ink-muted-48">
              {{ DIFFICULTIES[difficulty].label }} difficulty
            </p>
            <div class="mt-6 rounded-md bg-parchment px-4 py-5">
              <p class="text-xs font-semibold text-ink-muted-48">Solve time</p>
              <p class="mt-1 text-4xl font-semibold tabular-nums tracking-display text-ink">
                {{ formatTime(elapsed) }}
              </p>
              <p v-if="newBest" class="mt-3">
                <span
                  class="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
                >
                  New best time!
                </span>
              </p>
              <p v-else class="mt-3 text-xs text-ink-muted-48">
                Best: <span class="font-semibold text-ink-muted-80">{{ formatTime(bestTime) }}</span>
              </p>
            </div>
            <button
              type="button"
              class="mt-6 w-full rounded-full bg-primary px-4 py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
              @click="newGame"
            >
              New Puzzle
            </button>
          </div>
        </Transition>
      </div>
    </Transition>
  </div>
</template>