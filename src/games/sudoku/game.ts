import { CELLS, PEERS, findConflicts, generatePuzzle } from './lib/sudoku';
import type { Difficulty } from './lib/sudoku';

const BEST_TIMES_KEY = 'sudoku:best-times';

type BestTimes = Record<string, number>;

function loadBestTimes(): BestTimes {
  try {
    const raw = localStorage.getItem(BEST_TIMES_KEY);
    return raw ? (JSON.parse(raw) as BestTimes) : {};
  } catch {
    return {};
  }
}

function saveBestTimes(times: BestTimes): void {
  try {
    localStorage.setItem(BEST_TIMES_KEY, JSON.stringify(times));
  } catch {
    // Storage unavailable (private mode, etc.) — best times just won't persist.
  }
}

/** Format a number of seconds as m:ss (or h:mm:ss beyond an hour). */
export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${sec}`;
  return `${m}:${sec}`;
}

function emptyNotes(): number[][] {
  return Array.from({ length: CELLS }, () => [] as number[]);
}

/**
 * Plain (non-reactive) Sudoku game state: board, notes, selection, timer,
 * and best times. State fields are mutated in place; derived values are
 * methods. Every mutating action (and each timer tick) calls `onChange`,
 * which is how the view learns to re-render.
 */
export interface SudokuGame {
  // --- state ---------------------------------------------------------
  difficulty: Difficulty;
  givens: number[]; // original clues (0 = empty cell)
  solution: number[]; // the unique solution of the current puzzle
  entries: number[]; // user-entered digits
  notes: number[][]; // pencil marks per cell
  selected: number | null; // selected cell index, or null
  notesMode: boolean;
  conflictHighlight: boolean;
  won: boolean;
  newBest: boolean;
  elapsed: number; // seconds
  bestTimes: BestTimes;

  // --- derived -------------------------------------------------------
  board(): number[]; // givens + entries merged
  conflicts(): Set<number>;
  bestTime(): number | undefined;

  // --- actions -------------------------------------------------------
  newGame(): void;
  reset(): void;
  setDifficulty(difficulty: Difficulty): void;
  selectCell(index: number): void;
  moveSelection(rowDelta: number, colDelta: number): void;
  inputDigit(digit: number): void;
  clearCell(): void;
  toggleNotesMode(): void;
  toggleConflictHighlight(): void;

  /** Stop the timer. Called when the view unmounts. */
  dispose(): void;
}

export function createSudokuGame(onChange: () => void): SudokuGame {
  // --- Timer ------------------------------------------------------------------
  // `accumulated` (ms) banks finished segments; while running we add the
  // current segment on top. Pause freezes the clock, clear zeroes it.
  let timerId: ReturnType<typeof setInterval> | null = null;
  let segmentStart = 0;
  let accumulated = 0;

  function notify(): void {
    onChange();
  }

  function startTimer(): void {
    if (timerId !== null || game.won || game.givens.length === 0) return;
    segmentStart = performance.now();
    timerId = setInterval(() => {
      game.elapsed = Math.floor((accumulated + performance.now() - segmentStart) / 1000);
      notify();
    }, 250);
  }

  function pauseTimer(): void {
    if (timerId === null) return;
    accumulated += performance.now() - segmentStart;
    clearInterval(timerId);
    timerId = null;
    game.elapsed = Math.floor(accumulated / 1000);
  }

  function clearTimer(): void {
    pauseTimer();
    accumulated = 0;
    game.elapsed = 0;
  }

  // --- Actions ------------------------------------------------------------------

  function newGame(): void {
    const generated = generatePuzzle(game.difficulty);
    game.givens = generated.puzzle;
    game.solution = generated.solution;
    game.entries = Array(CELLS).fill(0);
    game.notes = emptyNotes();
    game.selected = null;
    game.won = false;
    game.newBest = false;
    clearTimer();
    notify();
  }

  function reset(): void {
    game.entries = Array(CELLS).fill(0);
    game.notes = emptyNotes();
    game.selected = null;
    game.won = false;
    game.newBest = false;
    pauseTimer(); // freeze the clock, keep the elapsed time
    notify();
  }

  /** Picking a difficulty deals a fresh puzzle at that level right away. */
  function setDifficulty(difficulty: Difficulty): void {
    game.difficulty = difficulty;
    newGame();
  }

  function selectCell(index: number): void {
    game.selected = index;
    notify();
  }

  function moveSelection(rowDelta: number, colDelta: number): void {
    const from = game.selected ?? 40; // board center when nothing is selected
    const row = Math.min(8, Math.max(0, rowOf(from) + rowDelta));
    const col = Math.min(8, Math.max(0, colOf(from) + colDelta));
    game.selected = row * 9 + col;
    notify();
  }

  function inputDigit(digit: number): void {
    const index = game.selected;
    if (index === null || game.won || game.givens[index] !== 0) return; // locked clue

    startTimer(); // first input starts the clock

    if (game.notesMode) {
      const current = game.notes[index];
      game.notes[index] = current.includes(digit)
        ? current.filter((d) => d !== digit)
        : [...current, digit].sort((a, b) => a - b);
      notify();
      return;
    }

    game.entries[index] = digit;
    game.notes[index] = []; // typing over a cell replaces its notes
    removeNotesAround(index, digit);
    checkWin();
    notify();
  }

  /** Auto-remove: placing digit n clears that note from all peer cells. */
  function removeNotesAround(index: number, digit: number): void {
    for (const peer of PEERS[index]) {
      const current = game.notes[peer];
      if (current.includes(digit)) {
        game.notes[peer] = current.filter((d) => d !== digit);
      }
    }
  }

  function clearCell(): void {
    const index = game.selected;
    if (index === null || game.won || game.givens[index] !== 0) return;
    game.entries[index] = 0;
    notify();
  }

  function toggleNotesMode(): void {
    game.notesMode = !game.notesMode;
    notify();
  }

  function toggleConflictHighlight(): void {
    game.conflictHighlight = !game.conflictHighlight;
    notify();
  }

  function checkWin(): void {
    const solved = game.board().every((value, i) => value === game.solution[i]);
    if (!solved) return;
    game.won = true;
    pauseTimer();
    const previous = game.bestTimes[game.difficulty];
    if (previous === undefined || game.elapsed < previous) {
      game.bestTimes = { ...game.bestTimes, [game.difficulty]: game.elapsed };
      saveBestTimes(game.bestTimes);
      game.newBest = true;
    }
  }

  // --- Local geometry helpers (kept out of the engine's public surface) --------

  function rowOf(index: number): number {
    return Math.floor(index / 9);
  }

  function colOf(index: number): number {
    return index % 9;
  }

  const game: SudokuGame = {
    difficulty: 'easy',
    givens: [],
    solution: [],
    entries: Array(CELLS).fill(0),
    notes: emptyNotes(),
    selected: null,
    notesMode: false,
    conflictHighlight: false,
    won: false,
    newBest: false,
    elapsed: 0,
    bestTimes: loadBestTimes(),

    board() {
      return game.givens.map((given, i) => given || game.entries[i]);
    },
    conflicts() {
      return findConflicts(game.board());
    },
    bestTime() {
      return game.bestTimes[game.difficulty];
    },

    newGame,
    reset,
    setDifficulty,
    selectCell,
    moveSelection,
    inputDigit,
    clearCell,
    toggleNotesMode,
    toggleConflictHighlight,

    dispose() {
      if (timerId !== null) clearInterval(timerId);
      timerId = null;
    },
  };

  return game;
}