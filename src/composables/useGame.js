import { ref, computed, onUnmounted } from 'vue';
import { CELLS, PEERS, generatePuzzle, findConflicts } from '../lib/sudoku.js';

const BEST_TIMES_KEY = 'sudoku:best-times';

function loadBestTimes() {
  try {
    return JSON.parse(localStorage.getItem(BEST_TIMES_KEY)) ?? {};
  } catch {
    return {};
  }
}

function saveBestTimes(times) {
  try {
    localStorage.setItem(BEST_TIMES_KEY, JSON.stringify(times));
  } catch {
    // Storage unavailable (private mode, etc.) — best times just won't persist.
  }
}

/** Format a number of seconds as m:ss (or h:mm:ss beyond an hour). */
export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${sec}`;
  return `${m}:${sec}`;
}

function emptyNotes() {
  return Array.from({ length: CELLS }, () => []);
}

/**
 * Reactive Sudoku game state: board, notes, selection, timer, and best times.
 */
export function useGame() {
  // --- State ------------------------------------------------------------------
  const difficulty = ref('easy');
  const givens = ref([]); // original clues (0 = empty cell)
  const solution = ref([]); // the unique solution of the current puzzle
  const entries = ref(Array(CELLS).fill(0)); // user-entered digits
  const notes = ref(emptyNotes()); // pencil marks per cell
  const selected = ref(null); // selected cell index, or null
  const notesMode = ref(false);
  const conflictHighlight = ref(false);
  const won = ref(false);
  const newBest = ref(false);
  const elapsed = ref(0); // seconds
  const bestTimes = ref(loadBestTimes());

  const board = computed(() => givens.value.map((given, i) => given || entries.value[i]));
  const conflicts = computed(() => findConflicts(board.value));
  const bestTime = computed(() => bestTimes.value[difficulty.value]);

  // --- Timer --------------------------------------------------------------------
  // `accumulated` (ms) banks finished segments; while running we add the
  // current segment on top. Pause freezes the clock, clear zeroes it.
  let timerId = null;
  let segmentStart = 0;
  let accumulated = 0;

  function startTimer() {
    if (timerId !== null || won.value || givens.value.length === 0) return;
    segmentStart = performance.now();
    timerId = setInterval(() => {
      elapsed.value = Math.floor((accumulated + performance.now() - segmentStart) / 1000);
    }, 250);
  }

  function pauseTimer() {
    if (timerId === null) return;
    accumulated += performance.now() - segmentStart;
    clearInterval(timerId);
    timerId = null;
    elapsed.value = Math.floor(accumulated / 1000);
  }

  function clearTimer() {
    pauseTimer();
    accumulated = 0;
    elapsed.value = 0;
  }

  onUnmounted(() => {
    if (timerId !== null) clearInterval(timerId);
  });

  // --- Actions --------------------------------------------------------------------

  function newGame() {
    const generated = generatePuzzle(difficulty.value);
    givens.value = generated.puzzle;
    solution.value = generated.solution;
    entries.value = Array(CELLS).fill(0);
    notes.value = emptyNotes();
    selected.value = null;
    won.value = false;
    newBest.value = false;
    clearTimer();
  }

  function reset() {
    entries.value = Array(CELLS).fill(0);
    notes.value = emptyNotes();
    selected.value = null;
    won.value = false;
    newBest.value = false;
    pauseTimer(); // freeze the clock, keep the elapsed time
  }

  function selectCell(index) {
    selected.value = index;
  }

  function moveSelection(rowDelta, colDelta) {
    const from = selected.value ?? 40; // board center when nothing is selected
    const row = Math.min(8, Math.max(0, rowOf(from) + rowDelta));
    const col = Math.min(8, Math.max(0, colOf(from) + colDelta));
    selected.value = row * 9 + col;
  }

  function inputDigit(digit) {
    const index = selected.value;
    if (index === null || won.value || givens.value[index] !== 0) return; // locked clue

    startTimer(); // first input starts the clock

    if (notesMode.value) {
      const current = notes.value[index];
      notes.value[index] = current.includes(digit)
        ? current.filter((d) => d !== digit)
        : [...current, digit].sort((a, b) => a - b);
      return;
    }

    entries.value[index] = digit;
    notes.value[index] = []; // typing over a cell replaces its notes
    removeNotesAround(index, digit);
    checkWin();
  }

  /** Auto-remove: placing digit n clears that note from all peer cells. */
  function removeNotesAround(index, digit) {
    for (const peer of PEERS[index]) {
      const current = notes.value[peer];
      if (current.includes(digit)) {
        notes.value[peer] = current.filter((d) => d !== digit);
      }
    }
  }

  function clearCell() {
    const index = selected.value;
    if (index === null || won.value || givens.value[index] !== 0) return;
    entries.value[index] = 0;
  }

  function toggleNotesMode() {
    notesMode.value = !notesMode.value;
  }

  function toggleConflictHighlight() {
    conflictHighlight.value = !conflictHighlight.value;
  }

  function checkWin() {
    const solved = board.value.every((value, i) => value === solution.value[i]);
    if (!solved) return;
    won.value = true;
    pauseTimer();
    const previous = bestTimes.value[difficulty.value];
    if (previous === undefined || elapsed.value < previous) {
      bestTimes.value = { ...bestTimes.value, [difficulty.value]: elapsed.value };
      saveBestTimes(bestTimes.value);
      newBest.value = true;
    }
  }

  return {
    // state
    difficulty,
    givens,
    board,
    notes,
    selected,
    notesMode,
    conflictHighlight,
    won,
    newBest,
    elapsed,
    bestTime,
    conflicts,
    // actions
    newGame,
    reset,
    selectCell,
    moveSelection,
    inputDigit,
    clearCell,
    toggleNotesMode,
    toggleConflictHighlight,
  };
}

// Local geometry helpers (kept out of the engine's public surface).
function rowOf(index) {
  return Math.floor(index / 9);
}

function colOf(index) {
  return index % 9;
}
