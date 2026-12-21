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
  <div class="relative flex min-h-screen flex-col items-center gap-6 px-4 py-8 sm:gap-8 sm:py-12">
    <!-- Ambient background wash -->
    <div aria-hidden="true" class="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        class="absolute -top-40 left-1/2 h-[28rem] w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-200/60 via-violet-200/50 to-sky-200/60 blur-3xl"
      ></div>
    </div>

    <!-- Header -->
    <header class="flex flex-col items-center gap-4 text-center">
      <div
        class="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30"
      >
        <svg
          class="size-6 text-white"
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
      </div>
      <div>
        <h1 class="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Sudoku</h1>
        <p class="mt-1.5 text-sm text-muted-foreground">
          The classic 9×9 number puzzle, elegantly solved.
        </p>
      </div>
    </header>

    <!-- Game card -->
    <main
      class="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/5 sm:p-6"
    >
      <!-- Difficulty + stats -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex items-center rounded-xl bg-slate-100/80 p-1" role="group" aria-label="Difficulty">
          <button
            v-for="(info, key) in DIFFICULTIES"
            :key="key"
            type="button"
            class="rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50"
            :class="
              difficulty === key
                ? 'bg-white font-semibold text-slate-900 shadow-sm'
                : 'text-muted-foreground hover:text-slate-700'
            "
            :aria-pressed="difficulty === key"
            @click="difficulty = key"
          >
            {{ info.label }}
          </button>
        </div>

        <div class="flex items-center gap-2">
          <div
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm"
          >
            <svg
              class="size-3.5 shrink-0 text-slate-400"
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
            <span class="text-xs font-medium text-muted-foreground">Time</span>
            <span class="text-sm font-semibold tabular-nums text-slate-900">{{ formatTime(elapsed) }}</span>
          </div>
          <div
            class="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 shadow-sm"
          >
            <svg
              class="size-3.5 shrink-0 text-slate-400"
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
            <span class="text-xs font-medium text-muted-foreground">Best</span>
            <span class="text-sm font-semibold tabular-nums text-slate-900">
              {{ bestTime === undefined ? '—' : formatTime(bestTime) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Board -->
      <div class="mt-5">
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
      <div class="mt-5 grid grid-cols-5 gap-1.5 sm:grid-cols-10" role="group" aria-label="Number pad">
        <button
          v-for="n in 9"
          :key="n"
          type="button"
          class="flex h-11 select-none items-center justify-center rounded-lg border border-slate-200 bg-white text-base font-semibold tabular-nums text-slate-700 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-40"
          :disabled="selected === null"
          @click="inputDigit(n)"
        >
          {{ n }}
        </button>
        <button
          type="button"
          class="flex h-11 select-none items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50 disabled:pointer-events-none disabled:opacity-40"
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

      <!-- Actions -->
      <div class="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          class="inline-flex items-center gap-x-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50"
          :class="
            notesMode
              ? 'border-transparent bg-primary-100 text-primary-800 hover:bg-primary-200'
              : 'border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 hover:text-slate-900'
          "
          :aria-pressed="notesMode"
          @click="toggleNotesMode"
        >
          <svg
            class="size-4"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
          </svg>
          Notes
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-x-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50"
          :class="
            conflictHighlight
              ? 'border-transparent bg-rose-50 text-rose-700 hover:bg-rose-100'
              : 'border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 hover:text-slate-900'
          "
          :aria-pressed="conflictHighlight"
          @click="toggleConflictHighlight"
        >
          <svg
            class="size-4"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          Conflicts
        </button>

        <div class="ms-auto flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-x-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition-colors hover:bg-slate-50 hover:text-slate-900 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50"
            @click="reset"
          >
            <svg
              class="size-4"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
            Reset
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-x-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/30 transition-colors hover:bg-primary-hover focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
            @click="newGame"
          >
            <svg
              class="size-4"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path
                d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.582a.5.5 0 0 1 0 .962L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"
              />
            </svg>
            New Puzzle
          </button>
        </div>
      </div>

      <!-- Keyboard hints -->
      <p
        class="mt-5 border-t border-slate-100 pt-4 text-center text-xs leading-relaxed text-muted-foreground"
      >
        Click or tap a cell, then type <kbd class="kbd">1</kbd>–<kbd class="kbd">9</kbd> or tap the
        number buttons.
        <kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd> <kbd class="kbd">←</kbd>
        <kbd class="kbd">→</kbd> move the selection, <kbd class="kbd">⌫</kbd> erases. Notes mode
        adds pencil marks; placing a digit clears matching notes nearby.
      </p>
    </main>

    <p class="text-xs text-slate-400">Crafted with Vue 3 &amp; Preline UI</p>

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
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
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
          <div class="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xl">
            <div
              class="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30"
            >
              <svg
                class="size-7 text-white"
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
            <h2 id="win-title" class="mt-4 text-2xl font-bold tracking-tight text-slate-900">
              Puzzle solved!
            </h2>
            <p class="mt-1 text-sm text-muted-foreground">
              {{ DIFFICULTIES[difficulty].label }} difficulty
            </p>
            <div class="mt-5 rounded-xl border border-slate-100 bg-slate-50 px-4 py-4">
              <p class="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Solve time</p>
              <p class="mt-1 text-3xl font-bold tabular-nums tracking-tight text-slate-900">
                {{ formatTime(elapsed) }}
              </p>
              <p v-if="newBest" class="mt-2.5">
                <span
                  class="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200"
                >
                  New best time!
                </span>
              </p>
              <p v-else class="mt-2.5 text-xs text-muted-foreground">
                Best: <span class="font-semibold text-slate-700">{{ formatTime(bestTime) }}</span>
              </p>
            </div>
            <button
              type="button"
              class="mt-6 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm shadow-primary/30 transition-colors hover:bg-primary-hover focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2"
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