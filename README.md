# Sudoku

A playable 9x9 Sudoku game built with Vue 3 and Tailwind CSS.

## Features

- **Puzzle generation** with a single unique solution and Easy / Medium / Hard difficulty levels
- **Gameplay** — click any empty cell and type `1–9`; `Backspace` / `Delete` to erase; arrow keys to move around. Original clue cells are locked.
- **Notes mode** — pencil marks per cell, with automatic removal of notes in related cells
- **Conflict highlighting** — duplicates in a row, column, or 3x3 box are flagged
- **Selection overlay** — selecting a cell highlights its row, column, 3x3 box, and all matching numbers
- **New Puzzle** and **Reset** controls
- **Timer** with best time per difficulty (persisted in localStorage)
- **Win overlay** when the grid is completely and validly filled

## Tech stack

- [Vue 3](https://vuejs.org/) (Composition API, `<script setup>`)
- [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Preline UI](https://preline.co/) — design tokens & component styling (CSS-only)
- [Inter](https://rsms.me/inter/) variable font, self-hosted via `@fontsource-variable/inter`
- JavaScript, no backend

## Project structure

```
src/
  lib/sudoku.js           # puzzle generation & solving engine (pure functions)
  composables/useGame.js  # reactive game state
  components/
    SudokuGrid.vue        # the 9x9 board
    Cell.vue              # a single cell (value, notes, highlights)
  App.vue                 # header controls + grid + win overlay
plan/
  sudoku-game.md          # implementation plan
```

## Getting started

```sh
npm install
npm run dev
```

## Running in Docker

Build and run the production image (nginx serving the built app) on port 8080:

```sh
docker compose up --build
```

Then open http://localhost:8080.

## Plan

See [`plan/sudoku-game.md`](plan/sudoku-game.md) for the full implementation plan.