# GameDock — multi-game shell

Status: **implemented** — all phases done (2026-12-23)
Owner: antoine

## Goal

Evolve the sudoku app into **GameDock**: a single Vue app with a home hub and
multiple games. Yahtzee is imported from the standalone `yahtzee/` repo
(nested git repo removed — history intentionally dropped, no backup),
re-skinned to the `DESIGN.md` system, and the whole thing is structured so
adding a future game is a drop-in folder + one registry entry.

## Locked decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Yahtzee repo | Copy source in; delete `yahtzee/.git` (no backup, user confirmed) | Simplest; standalone repo's history is intentionally dropped |
| Visual design | Re-skin Yahtzee with `.agent/specs/architecture/DESIGN.md` tokens | One product feel; tokens already wired as Tailwind v4 `@theme` vars in `src/style.css` |
| Navigation | `vue-router`, lazy-loaded game chunks | Deep links, back button, code splitting as games are added |
| TypeScript | Yahtzee stays TS; sudoku stays JS | Vite compiles both; no rewrite of working logic |
| Routes | Flat: `/` hub, `/sudoku`, `/yahtzee` | Simplest; registry-driven |
| Shared nav | Game-agnostic `GameDockNav` (black global bar per DESIGN.md); games own their in-page CTAs | No per-game nav-action plumbing |

## Conflicts resolved by this migration

1. **Tailwind 3 → 4**: Yahtzee used Tailwind v3 + PostCSS + `tailwind.config.js`
   (with `preline/plugin` v2). Root app uses Tailwind v4 via `@tailwindcss/vite`.
   Yahtzee classes go through the existing v4 build; config/PostCSS files are
   deleted. The one v3-ism to kill is the decorative gradient background
   (also banned by DESIGN.md).
2. **Preline 2 → 5**: `Scorecard.vue` imports `preline/dist/tooltip` (v2-only
   path, incompatible with root's preline 5). Replace with a small local
   `InfoTooltip.vue` (click-to-toggle, click-outside closes) in Phase 2;
   removes the preline JS dependency from Yahtzee entirely. (Interim, Phase 1:
   import repointed to `preline/plugins/tooltip` so `typecheck` passes —
   preline 5 ships the same plugin under a new export path.)
3. **JS vs TS tooling**: add `typescript`, `vue-tsc`, `@types/node` to root;
   root `tsconfig.json` based on yahtzee's, `include` widened to `src/**/*` +
   `scripts/**`; add `typecheck` script.

## Target structure

```
src/
  main.js                    # app + router bootstrap
  router.js                  # /  → hub,  /sudoku,  /yahtzee (lazy)
  App.vue                    # shell: GameDockNav + <router-view>
  style.css                  # shared tokens (unchanged) + GameDock additions
  components/
    GameDockNav.vue          # black global nav (DESIGN.md {component.global-nav})
  games/
    registry.ts              # game manifest: id, name, tagline, icon, route, loader
    Home.vue                 # hub page: hero + game cards from registry
    sudoku/
      SudokuView.vue         # current App.vue minus its header/nav
      components/ composables/ lib/        # moved as-is
    yahtzee/
      YahtzeeView.vue        # re-skinned App.vue
      components/ game/                    # moved, re-skinned
scripts/
  smoke-test.ts              # moved from yahtzee/, import paths fixed in Phase 3
```

Adding a future game = create `src/games/<name>/` + one entry in
`registry.ts`. Hub and route pick it up automatically.

## Phases

### Phase 0 — Spec & import (done 2026-12-23)
- [x] This spec
- [x] Move `yahtzee/src/{game,components}` → `src/games/yahtzee/`,
      `yahtzee/src/App.vue` → `src/games/yahtzee/YahtzeeView.vue`,
      `yahtzee/src/env.d.ts` → `src/games/yahtzee/env.d.ts`,
      `yahtzee/scripts/smoke-test.ts` → `scripts/`
- [x] Delete `yahtzee/` entirely (`.git`, `node_modules`, `dist`, configs,
      docs — README content preserved below)
- [x] Verify `npm run build` still passes (moved files are unreferenced
      until Phase 1/2 wires them)

### Phase 1 — Modular shell + router
- [x] Add deps: `vue-router`, `typescript`, `vue-tsc`, `@types/node`; add
      `tsconfig.json`, `typecheck` script (tsconfig `include` is `src` only
      for now — `scripts` joins in Phase 3 when smoke-test paths are fixed)
- [x] Create `registry.ts` + `router.js` (routes generated from registry,
      lazy `() => import(...)` chunks) + `Home.vue` hub
- [x] Move sudoku code into `src/games/sudoku/`; strip its header/sub-nav
      (chrome becomes shared `GameDockNav`); "New Puzzle" CTA moves into the
      sudoku page's own controls area
- [x] Update `package.json` `lint` script paths (currently hardcodes
      `src/lib/sudoku.js` / `src/composables/useGame.js`, which move in this
      phase)
- [x] New root `App.vue`: `GameDockNav` + `<router-view>`
- [x] Hub styled per DESIGN.md: hero display headline +
      `store-utility-card` grid (white, hairline border, `rounded-lg`, no
      shadows) for game cards
- [x] Update `index.html` title/meta/favicon to GameDock
- [x] `nginx.conf` SPA history fallback + Dockerfile `COPY` (deep links like
      `/sudoku` must survive a refresh in the Docker deployment)

### Phase 2 — Yahtzee integration & re-skin (done 2026-12-23)
- [x] Yahtzee classes through the existing Tailwind v4 build
      (no v3 config; decorative gradient wrapper dropped)
- [x] Replace preline tooltip with local `InfoTooltip.vue`
      (click-to-toggle, click-outside + Escape close, fixed positioning so the
      scorecard's `overflow-x-auto` can't clip it; `Scorecard.vue` no longer
      imports preline or calls `HSTooltip.autoInit()` — only the
      `preline/*.css` imports in `style.css` + package dep remain, Phase 3)
- [x] Re-skin per DESIGN.md: canvas hero + parchment section backgrounds
      (no gradients), pill CTAs (`rounded-full bg-primary`, `active:scale-95`,
      `outline-primary-focus` focus ring), hairline cards `rounded-lg` with no
      shadows, ink palette, Action Blue as the only accent (`bg-primary/5`
      tints replace amber highlights, `text-danger` for setup validation).
      Game logic (`game/*.ts`) untouched.
- [x] Wire `YahtzeeView` into registry (+ `YahtzeeIcon.vue`); route + hub card
      + nav picked up automatically. Verified: build (lazy `YahtzeeView`
      chunk), lint, typecheck, preview smoke `/` `/sudoku` `/yahtzee` → 200.

### Phase 3 — Tooling & verification (done 2026-12-23)
- [x] Fix smoke-test import paths (`../src/games/yahtzee/game/...`);
      `npm run smoke` passes (new `smoke` script via `tsx` devDep; tsconfig
      `include` widened to `["src", "scripts"]` + `types: ["node"]`)
- [x] Preline removed entirely (user-confirmed): `preline/*.css` imports and
      the dead token-mapping `:root` block dropped from `style.css` (body now
      uses `var(--color-canvas)`), dep removed from package.json. Verified:
      no `hs-*` classes, no preline token vars referenced, every bare
      `border`/`border-2` paired with an explicit color.
- [x] Makefile: `smoke` + `check` targets added (`typecheck` already
      existed). Docker: Dockerfile/compose untouched and the build they run
      (`npm ci && npm run build`) is verified green — `npm ci --dry-run`
      passes (lockfile in sync); Docker itself not available in this
      environment, flagged to owner.
- [x] Full check pass: `make check` (lint + typecheck + smoke + build) green;
      preview smoke `/` `/sudoku` `/yahtzee` → 200. Manual browser pass
      (keyboard, overlays, mobile widths) handed to owner.
- [x] Root README updated: Yahtzee section corrected to the real
      scorekeeper app (content below folded in), Preline dropped from tech
      stack, structure fixed, `npm run smoke` documented. This spec
      archived.

## Open questions / flagged uncertainties

- Preline tooltip replacement reproduces behavior (click toggle + outside
  close) and visual placement (`--placement:right`), not necessarily
  pixel-identical positioning logic.
- Yahtzee smoke test imports `useYahtzee` (Vue reactivity) under `tsx`;
  verify it still runs after the path move in Phase 3.
- npm package name stays `sudoku`, repo name stays `sudoku` (cosmetic rename
  to `gamedock` not requested).
- Yahtzee favicon (`#1c1917` tile, cream dice) was dropped with the folder —
  dark theme clashes with DESIGN.md; hub icon will be designed fresh in
  Phase 1/2.

## Preserved from yahtzee/README.md (fold into root README in Phase 3)

### Yahtzee — how to play

A local pass & play Yahtzee web app for 2+ players sharing one device. Roll
the dice in real life — the app only keeps score. Play a single game or play
to a target score, and get a popup announcing the winner when the game ends.

1. **Setup** — enter at least 2 player names and pick a game mode:
   - **Single game** — each player takes 13 turns (one per category); the
     highest score wins.
   - **Play to target** — rounds repeat until a player reaches the target
     score (default 300, or pick 250/500/custom).
2. **Take turns** — roll the dice outside the app. On your turn, click an
   empty cell in your column of the scorecard and pick the score that matches
   your roll in the popup (scoring 0 is allowed — you can't skip a category).
   The turn then passes to the next player automatically. On the round's last
   turn, click **Finish game** or **Start round N+1** to continue.
3. **Win** — when the game ends, a popup shows the winner(s) with the final
   standings. Ties are supported.

### Scoring rules (official)

- **Upper section (Ones–Sixes):** sum of dice showing that number. Bonus of
  **+35** if the upper subtotal reaches 63.
- **3 of a kind / 4 of a kind:** sum of all five dice.
- **Full house:** 25 (three of one value and two of another; five of a kind
  does not count).
- **Small straight:** 30 (four consecutive values). **Large straight:** 40
  (five consecutive values).
- **Yahtzee:** 50 (five of a kind).
- **Chance:** sum of all five dice.

### Yahtzee module layout (after Phase 0 move)

```
src/games/yahtzee/
├── YahtzeeView.vue   # screen switching: setup → game → winner popup
├── env.d.ts
├── game/
│   ├── types.ts      # categories, players, rounds, game state types
│   ├── scoring.ts    # round totals, bonuses & legal category values
│   └── useYahtzee.ts # game state machine (turns, rounds, win conditions)
└── components/
    ├── PlayerSetup.vue   # player & mode configuration screen
    ├── TurnBanner.vue    # current player / round header + end-of-round button
    ├── Scorecard.vue     # shared scorecard table
    ├── ValueModal.vue    # popup to pick a category score
    └── WinnerModal.vue   # end-of-game winner popup
scripts/smoke-test.ts   # logic checks (scoring, turn flow, bonuses, wins)
```