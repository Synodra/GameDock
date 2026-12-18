# Sudoku Game — Implementation Plan

Playable 9x9 Sudoku built with Vue 3 + Tailwind CSS. Repo: `/Users/antoine/Documents/git/sudoku` (greenfield).

## Decisions
- Language: **JavaScript** (no TypeScript)
- Stack: Vite + Vue 3 (`<script setup>` Composition API) + Tailwind CSS v4 via `@tailwindcss/vite`
- No extra dependencies (no UI kit, no state library)
- Scope: all requirements + auto-remove notes + timer/best time
  (Best time persisted in localStorage is the only persistence.)

## Files
```
src/
  lib/sudoku.js           # pure engine functions
  composables/useGame.js  # reactive game state
  components/
    SudokuGrid.vue
    Cell.vue
  App.vue                 # header controls + grid + win overlay
  main.js
  style.css               # Tailwind entry (@import "tailwindcss")
```

## Engine (`src/lib/sudoku.js`)
- `generateSolution()` — randomized backtracking fills a full valid board.
- `countSolutions(board, limit)` — solver that bails out early once 2+ solutions found (uniqueness proof).
- `generatePuzzle(difficulty)` — shuffle cell indices, remove each cell only if the puzzle still has a unique solution, stop at difficulty clue target:
  - Easy ≈ 40 clues · Medium ≈ 34 · Hard ≈ 28
- `findConflicts(board)` — cells whose digit duplicates in a row, column, or 3x3 box.

## Game state (`src/composables/useGame.js`)
- Reactive: board (81 cells, given vs user-entered), notes (pencil marks per cell), selected cell, notes-mode toggle, difficulty, timer state.
- **Auto-remove notes:** placing digit *n* clears that note from all cells in its row/col/box; typing over a cell replaces its notes.
- **Timer:** starts on first input after New Puzzle; stops on win; freezes on Reset; best time per difficulty stored in localStorage, shown in header.

## UI
- **Header:** difficulty select, New Puzzle, Reset, Notes toggle, conflict-highlight toggle, timer + best time.
- **Grid:** 9x9 with thick 3x3 box borders; cell states for:
  - given clues (bold, locked, not editable)
  - user entries
  - selected cell
  - highlight overlay when a cell is selected: same row, column, 3x3 box, and matching numbers
  - conflicts (red) when conflict highlighting is on
- **Keyboard:** click to select; `1–9` enter digit; `Backspace`/`Delete`/Clear erase; arrow keys move selection. Givens ignore input.
- **Notes mode:** toggle; renders small 3x3 mini-grid of candidate digits inside the cell.
- **Win state:** overlay modal when grid is completely filled and matches the unique solution — "Puzzle solved!" with solve time, best-time comparison, and New Puzzle button.

## Steps
1. Scaffold Vite + Vue 3 + Tailwind v4 (`npm create vite@latest`, add `tailwindcss` + `@tailwindcss/vite`).
2. Implement `sudoku.js` engine.
3. Implement `useGame.js` composable.
4. Build `Cell.vue`, `SudokuGrid.vue`, `App.vue` with styling and keyboard handling.
5. Add timer + best-time persistence.
6. Verify: dev server smoke test — generate one puzzle per difficulty, check uniqueness/performance, manual playthrough to win state.