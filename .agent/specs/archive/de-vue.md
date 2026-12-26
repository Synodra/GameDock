# De-Vue: vanilla Vite + Tailwind rebuild

Status: **in progress**
Owner: antoine

## Goal

Remove Vue.js (and vue-router) from GameDock entirely. The stack becomes
**Vite + Tailwind CSS only**. Everything Vue-specific — SFCs, reactivity,
`<Transition>`, the router — is replaced by plain DOM code. Game logic and
the visual layer (Tailwind classes + design tokens) are preserved.

## Locked decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Language | TypeScript everywhere (sudoku included) | The "sudoku stays JS" rule was removed from the archive spec; one language repo-wide, `tsc --noEmit` covers all sources |
| Smoke test | Updated alongside `useYahtzee` (drop `.value` sites) | Reactivity goes away; behavior assertions stay identical — mechanical edit |
| Animations | CSS keyframe enter-fade only; leave is instant | `<Transition>` fades dropped; one keyframe in `style.css`, no JS animation code |
| Code splitting | Keep lazy per-game chunks | Registry `loader: () => import(...)` stays; Vite splits automatically |
| Rendering | Plain state + explicit `render()` after mutations | No framework reactivity; sudoku grid built once with targeted updates (keeps focus), yahtzee subtrees rebuilt on change |
| Router | ~40-line history router: `popstate`, link interception, `mount()`/unmount lifecycle | Deep links + back button preserved; nginx SPA fallback already handles refreshes |
| Tooling | `vue-tsc` → `tsc --noEmit`; `lint` script deleted (`node --check` can't parse TS; typecheck is a superset) | Makefile `check` becomes `typecheck smoke build` |

## Target structure

```
src/
  main.ts                    # bootstrap: shell (nav + <main id="view">) + router start
  router.ts                  # history router: popstate, click interception, lazy pages
  style.css                  # + fade-in keyframe for overlays/tooltips/modals
  components/
    nav.ts                   # global nav render + active-link update
  games/
    registry.ts              # manifest: id, name, tagline, path, icon (SVG string), loader
    home.ts                  # hub page: hero + game cards from registry
    sudoku/
      lib/sudoku.ts          # engine, type-annotated (behavior unchanged)
      game.ts                # plain state machine (was composables/useGame.js)
      SudokuView.ts          # page: build grid once, targeted cell updates
    yahtzee/
      game/
        types.ts             # untouched (pure)
        scoring.ts           # untouched (pure)
        useYahtzee.ts        # plain state machine (refs/computed out)
      YahtzeeView.ts         # page orchestration
      components/            # render functions: playerSetup, turnBanner, scorecard,
                             #   valueModal, confirmResetModal, winnerModal, tooltip
scripts/
  smoke-test.ts              # .value access sites updated; assertions unchanged
```

Deleted: all 22 `.vue` files (the 21 above plus an orphaned `SudokuIcon.vue`
found unused during phase 4), `src/main.js`, `src/router.js`, `src/env.d.ts`,
`src/games/yahtzee/env.d.ts` (if present), `vite.config.js` (→ `vite.config.ts`).

Deps out: `vue`, `vue-router`, `@vitejs/plugin-vue`, `vue-tsc`.
`tsconfig.json`: drop `allowJs`/`checkJs` (no JS sources left).
Docker/nginx: untouched — SPA history fallback already in place.

## Phases (each ends with `make check` green)

### Phase 1 — Shell
- [x] Spec written (this file)
- [x] Deps/scripts/config cleanup (package.json, vite.config.ts, tsconfig, index.html, Makefile)
- [x] `main.ts` + `router.ts` + `nav.ts` + `registry.ts` + `home.ts`
- [x] `useYahtzee.ts` de-Vue'd + `smoke-test.ts` `.value` sites dropped — moved
      here from phase 3: dropping the `vue` dep would otherwise break
      `tsc --noEmit`, and every phase must end with `make check` green
- [x] Temporary stub pages for `/sudoku` and `/yahtzee` (replaced in phases 2–3)
- [x] Delete Vue shell files (App.vue, GameDockNav.vue, Home.vue, router.js, main.js, env.d.ts)

### Phase 2 — Sudoku (all TS)
- [x] `lib/sudoku.js` → `lib/sudoku.ts` (annotations only, logic untouched)
- [x] `composables/useGame.js` → `game.ts` (plain state + `onChange` callback; timer keeps `setInterval`)
- [x] `SudokuView.vue` + `SudokuGrid.vue` + `Cell.vue` → `SudokuView.ts`
      (81 cell buttons built once; targeted class/text updates keep focus;
      keyboard handler; timer display; best times; win overlay — toggled via
      `hidden`/`flex`, enter-fade arrives with the phase-4 keyframe)
- [x] Delete sudoku `.vue` files + `composables/` + `components/` dirs

### Phase 3 — Yahtzee
- [x] `YahtzeeView.vue` → `YahtzeeView.ts` + component render functions
      (PlayerSetup keeps persistent inputs with targeted updates — no focus loss
      while typing; scorecard/banner/modals rebuilt on change; tooltip positioning
      logic ports as-is)
- [x] Icons become SVG strings (registry + PlayerSetup share one source)
- [x] Delete yahtzee `.vue` files

### Phase 4 — Polish
- [x] `style.css` fade-in keyframe (win overlay ships without the fade; keyframe
      + class applied here for overlays/tooltips/modals) — `--animate-enter-fade`
      theme token + `@keyframes enter-fade`, applied to the sudoku win overlay,
      tooltip tip, and all three yahtzee modals
- [x] README + footer copy: "Vue 3" references gone (README tech stack/structure/
      scripts rewritten; stale vue-router comment in `router.ts` reworded)
- [x] Full `make check` green; preview smoke `/` `/sudoku` `/yahtzee` → 200
- [x] Manual browser pass handed to owner (keyboard, overlays, deep links, mobile widths)
- [x] Archive this spec

## Notes

- `yahtzee-scorecard-redesign.md` (active) references Vue files; left untouched
  per rules.md rule 3 — it is a historical record of a shipped feature.
- Tooltip open state does not survive a scorecard rebuild (minor behavior
  difference vs Vue component reuse; accepted for simplicity).
- No scroll restoration on route change (matches vue-router default).