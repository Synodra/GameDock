# GameDock

A home for classic games. Each game is a self-contained module — drop a new
folder into `src/games/`, register it, and it shows up on the hub.

## Games

### Sudoku

A playable 9x9 Sudoku built with Vue 3 and Tailwind CSS.

- **Puzzle generation** with a single unique solution and Easy / Medium / Hard difficulty levels
- **Gameplay** — click any empty cell and type `1–9`; `Backspace` / `Delete` to erase; arrow keys to move around. Original clue cells are locked.
- **Notes mode** — pencil marks per cell, with automatic removal of notes in related cells
- **Conflict highlighting** — duplicates in a row, column, or 3x3 box are flagged
- **Selection overlay** — selecting a cell highlights its row, column, 3x3 box, and all matching numbers
- **New Puzzle** and **Reset** controls
- **Timer** with best time per difficulty (persisted in localStorage)
- **Win overlay** when the grid is completely and validly filled

### Yahtzee

A pass-&-play scorekeeper for the classic dice game, for 2+ players sharing
one device — roll the dice in real life, the app keeps the score.

- **Two modes** — a single 13-turn game (one turn per category), or *play to a
  target* with repeated rounds until a player reaches the score (default 300)
- **Full scorecard** — all 13 categories (upper and lower sections) with live running totals and a 35-point upper bonus
- **Yahtzee bonus** — a Yahtzee (50 in the Yahtzee category) is worth +100 for the game: the first one counts automatically, later ones are claimed in the score popup
- **Turn flow** — pick the category and score for each roll in a popup; the turn passes automatically, with a continue button at the end of each round
- **Winner screen** — final standings with tie support when the game ends

## Tech stack

- [Vue 3](https://vuejs.org/) (Composition API, `<script setup>`) with [vue-router](https://router.vuejs.org/) — the hub and each game lazy-load
- [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) — design tokens in `src/style.css`, derived from the GameDock design system
- [TypeScript](https://www.typescriptlang.org/) for the Yahtzee game module and tooling scripts
- JavaScript for the Sudoku game module (no backend)

## Project structure

```
src/
  main.js                 # app entry: mounts App with the router
  router.js               # routes: hub + one lazy route per registered game
  App.vue                 # shell: global nav + <router-view>
  components/
    GameDockNav.vue       # global nav bar
  games/
    registry.ts           # game manifest: name, tagline, icon, route
    Home.vue              # hub: hero + game cards from the registry
    sudoku/               # JavaScript game module
      lib/sudoku.js       # puzzle generation & solving engine (pure functions)
      composables/useGame.js
      components/         # SudokuGrid, Cell, …
    yahtzee/              # TypeScript game module
      game/               # pure game logic (types, scoring, state machine)
      components/         # Scorecard, PlayerSetup, TurnBanner, modals
scripts/
  smoke-test.ts           # headless assertions against the Yahtzee game logic
```

## Getting started

```sh
npm install
npm run dev
```

## Scripts

```sh
npm run dev        # Vite dev server
npm run build      # production build into dist/
npm run preview    # preview the production build locally
npm run lint       # syntax-check the JS modules
npm run typecheck  # vue-tsc type check (TS game module, router, scripts)
npm run smoke      # run the Yahtzee logic smoke test (headless, via tsx)
```

## Running in Docker

Build and run the production image (nginx serving the built app) on port 8080:

```sh
docker compose up --build
```

Then open http://localhost:8080.