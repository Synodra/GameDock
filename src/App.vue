<script setup>
import { onMounted, onUnmounted } from 'vue';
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
  <div class="flex min-h-screen flex-col items-center gap-5 bg-slate-100 px-4 py-6">
    <h1 class="text-3xl font-bold tracking-tight text-slate-900">Sudoku</h1>

    <!-- Header controls -->
    <div class="flex w-full max-w-[540px] flex-col gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <label class="sr-only" for="difficulty">Difficulty</label>
        <select
          id="difficulty"
          v-model="difficulty"
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
        >
          <option v-for="(info, key) in DIFFICULTIES" :key="key" :value="key">
            {{ info.label }}
          </option>
        </select>

        <button
          type="button"
          class="rounded-lg bg-sky-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
          @click="newGame"
        >
          New Puzzle
        </button>
        <button
          type="button"
          class="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-400"
          @click="reset"
        >
          Reset
        </button>
        <button
          type="button"
          class="rounded-lg border px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
          :class="
            notesMode
              ? 'border-sky-400 bg-sky-100 text-sky-800'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          "
          :aria-pressed="notesMode"
          @click="toggleNotesMode"
        >
          Notes
        </button>
        <button
          type="button"
          class="rounded-lg border px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-400"
          :class="
            conflictHighlight
              ? 'border-red-400 bg-red-100 text-red-700'
              : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          "
          :aria-pressed="conflictHighlight"
          @click="toggleConflictHighlight"
        >
          Conflicts
        </button>
      </div>

      <div class="flex items-center justify-between text-sm text-slate-600">
        <span>
          Time:
          <span class="font-semibold tabular-nums text-slate-900">{{ formatTime(elapsed) }}</span>
        </span>
        <span>
          Best ({{ DIFFICULTIES[difficulty].label }}):
          <span class="font-semibold tabular-nums text-slate-900">
            {{ bestTime === undefined ? '—' : formatTime(bestTime) }}
          </span>
        </span>
      </div>
    </div>

    <!-- Board -->
    <SudokuGrid
      :board="board"
      :givens="givens"
      :notes="notes"
      :selected="selected"
      :conflicts="conflicts"
      :conflict-highlight="conflictHighlight"
      @select="selectCell"
    />

    <p class="max-w-[540px] text-center text-xs text-slate-500">
      Click a cell, then type 1–9. Arrow keys move the selection, Backspace erases.
      Notes mode adds pencil marks; placing a digit clears matching notes nearby.
    </p>

    <!-- Win overlay -->
    <div
      v-if="won"
      class="fixed inset-0 z-10 flex items-center justify-center bg-slate-900/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="win-title"
    >
      <div class="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl">
        <div class="text-4xl" aria-hidden="true">🎉</div>
        <h2 id="win-title" class="mt-2 text-2xl font-bold text-slate-900">Puzzle solved!</h2>
        <p class="mt-3 text-slate-600">
          Solve time:
          <span class="font-semibold tabular-nums text-slate-900">
            {{ formatTime(elapsed) }}
          </span>
        </p>
        <p v-if="newBest" class="mt-1 text-sm font-semibold text-emerald-600">
          New best time! 🏆
        </p>
        <p v-else class="mt-1 text-sm text-slate-500">Best: {{ formatTime(bestTime) }}</p>
        <button
          type="button"
          class="mt-6 w-full rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-400"
          @click="newGame"
        >
          New Puzzle
        </button>
      </div>
    </div>
  </div>
</template>
