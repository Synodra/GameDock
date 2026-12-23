# Yahtzee Scorecard Redesign — "Tactile Scorecard"

Status: **planned** (not yet implemented)
Scope: full redesign of the Yahtzee scorecard UI plus the per-game Yahtzee +100 bonus (game logic).

## Goals

- Make the scorecard tactile and mobile-first while keeping the table as the right
  primitive (no "recessed card" restructure).
- Add the missing **Yahtzee +100 bonus** (per game, official-rules style).
- Stronger visual hierarchy: active player column, Upper/Lower section grouping,
  upper-bonus progress toward 63.
- Thumb-friendly controls on mobile: sticky bottom action bar, confirm dialog
  before resetting a game.

## Locked decisions (with rationale)

1. **Yahtzee bonus: per game.** The app never sees the dice — players report their
   own scores (documented in `legalValues()`'s comment in `game/scoring.ts`). So the
   bonus cannot be auto-detected. Model:
   - Scoring **50 in Yahtzee auto-awards +100** (once per game — the cell fills, so
     50 can never be entered twice).
   - **Subsequent Yahtzees are claimed manually** via a "+100 Bonus Yahtzee" toggle
     in the score modal, available once the first 50 is in.
   - "Must be scored elsewhere" is satisfied for free by the existing turn
     structure (every roll fills one of the 13 open categories); no new validation
     beyond the app's existing honor-system trust model.
   - The bonus is **game-level, not round-level** (persists across rounds in target
     mode) → lives on `PlayerState`, not `RoundState`.
2. **Stay in the design system.** `architecture/DESIGN.md` bans a second accent
   color and shadows on chrome. Use existing tokens only: primary-blue tints
   (`bg-primary/5`, `bg-primary/10`, `border-t-2 border-primary`), `bg-parchment`,
   `bg-hairline`. No `--bonus-gold`, no `--accent-active`, no elevation.
3. **Full scope** — all phases below, including the bonus logic work.
4. **Mobile CTA lives in a sticky bottom bar** (DESIGN.md `floating-sticky-bar`
   precedent: parchment 80% + backdrop-blur). Desktop keeps the banner button.

## Cut from the original proposal (with reasons)

- **Gold/accent tokens, card shadows** — violates DESIGN.md "Don'ts"
  (single accent; no shadows on cards/buttons/text).
- **Numeric keypad for 3-of-a-kind / 4-of-a-kind / Chance** — legal values are
  discrete (`0, 5–30`); the existing pill grid in `ValueModal.vue` already handles
  and validates them. A keypad would be a regression.
- **0-strike-through / long-press gesture** — 0 is a legitimate score, not a
  scratch-out; not a Yahtzee convention; adds gesture complexity
  (violates rules.md "simplest solution first").
- **Player-pill switcher with live totals** — duplicates the table header; sticky
  first column + active-column treatment covers the need more simply.
- **"Recessed card" table restructure** — section header rows achieve the grouping.
- **Sticky header row** — the scorecard is a full-height scroll container, so a
  viewport-sticky `thead` requires restructuring for little gain; the bottom bar
  covers orientation on mobile.

## Stack & constraints

- Vue 3 `<script setup lang="ts">` + Tailwind v4 + vue-router.
- Working rules: `.agent/rules.md` (ask don't assume; simplest first; don't touch
  unrelated code; flag uncertainty).
- Every phase ends with `npm run typecheck && npm run lint && npm run smoke`
  (smoke assertions only change in Phase 1).

---

## Phase 1 — Yahtzee +100 bonus (game logic)

*The only phase that touches `game/` and tests. Do it first so UI phases build on
final totals.*

1. **`src/games/yahtzee/game/types.ts`** — add `yahtzeeBonusCount: number` to
   `PlayerState` (init `0` in `startGame`).
2. **`src/games/yahtzee/game/useYahtzee.ts`**
   - `chooseCategory(id, value, bonusYahtzee = false)`:
     - After a valid score: if `id === 'yahtzee' && value === 50` →
       `yahtzeeBonusCount += 1` (first-time only, automatic).
     - If `bonusYahtzee === true` → require `yahtzeeBonusCount >= 1`, then `+= 1`
       (manual claim of a subsequent Yahtzee).
   - `totalOf()` → `sum(roundTotals) + 100 * yahtzeeBonusCount`.
3. **`src/games/yahtzee/components/ValueModal.vue`** — optional prop
   `bonusYahtzeeAvailable: boolean`; when true render a toggle pill
   ("Bonus Yahtzee rolled? +100") reusing the existing selected-state classes;
   emit `(value, bonusYahtzee)`.
4. **`src/games/yahtzee/YahtzeeView.vue`** —
   `bonusAvailable = (currentPlayer?.yahtzeeBonusCount ?? 0) > 0`; pass through
   `onConfirm`.
5. **`src/games/yahtzee/components/Scorecard.vue`** — `gameTotal()` adds
   `100 * yahtzeeBonusCount`; show a small primary-tint pill (same style as the
   existing `+35` badge) when count > 0.
6. **`scripts/smoke-test.ts`** — assert: first 50 → +100; claim increments; bonus
   persists across rounds in target mode; `reset()` clears; existing assertions
   still pass.

**Accept:** typecheck/lint/smoke green. Manual: score 50 in Yahtzee → total jumps
+100; claim a second bonus on a later turn.

## Phase 2 — Scorecard polish (in-system only)

*Mostly `Scorecard.vue` + one container tweak in `YahtzeeView.vue`. No new tokens,
no shadows, no second accent.*

1. `tabular-nums` utility on every numeric cell (Tailwind v4 built-in).
2. Two slim section-header rows ("Upper section" / "Lower section"):
   `bg-parchment text-xs font-semibold text-ink-muted-48`.
3. Stronger active column: keep `bg-primary/5` tint, add `border-t-2 border-primary`
   on the active player's header cell (top accent, no elevation).
4. Upper-bonus progress in the subtotal cells: slim `h-1 rounded-full` bar
   (`bg-hairline` track, `bg-primary` fill, width = `min(subtotal/63, 1)`,
   `transition-[width] duration-300`); keep the existing `+35` pill at ≥ 63.
5. Narrow the scorecard wrapper to `max-w-3xl` (hero stays `max-w-[980px]` for
   page rhythm).

**Accept:** 375/768/1280 × 2/4/6 players — digits don't jitter, bar fills smoothly,
`+35` fires at 63.

## Phase 3 — Table ergonomics (mobile)

*`Scorecard.vue` only.*

1. **Sticky first column**: `sticky left-0 z-10 bg-canvas border-r border-hairline`
   on the first `th`/`td` of every row (hairline edge, *not* a shadow — DESIGN.md
   bans shadows on chrome).
2. Touch targets: selectable cells ≥ 44px tall on mobile (responsive padding).
3. Keep `overflow-x-auto` + `min-w-[560px]`.

**Accept:** 6 players at 375px — category column stays pinned with opaque bg while
scores scroll.

## Phase 4 — Controls: mobile bottom bar + reset confirm

*`TurnBanner.vue`, `YahtzeeView.vue`, small new `ConfirmResetModal.vue` (reuse
`ValueModal`'s dialog chrome: `bg-black/40 backdrop-blur`, `rounded-lg` card).*

1. **Mode-aware turn info** in `TurnBanner`: single → `Round 1 · turn 7/26`
   (`turnsInRound + 1` / `players × 13`); target → existing
   `Round N — first to X`.
2. **Sticky bottom bar** (rendered only in `playing` phase, `sm:hidden`):
   `bg-parchment/80 backdrop-blur`, `padding-bottom: env(safe-area-inset-bottom)`.
   Left: current player + turn info. Right: the existing CTA pill (same
   `canAdvance`/label logic — disabled until a score is in, since turns
   auto-advance). Banner's action cluster gets `hidden sm:flex`; add mobile bottom
   padding to the scorecard section so the bar never covers rows.
3. **New game confirm**: "New game" (stays in the banner on all sizes — rarely
   used, and the dialog fixes the mis-tap risk) routes through a confirm dialog:
   *"Start a new game? Current scores will be lost."* Cancel / New game.
   WinnerModal's restart stays direct (nothing to lose).

**Accept:** mobile bar visible during play with safe-area padding; CTA disabled
pre-score; desktop unchanged except mode-aware text; reset always confirms.

## Phase 5 — Verification + docs

- Full gate: `npm run lint && npm run typecheck && npm run smoke`.
- Manual matrix: 375/768/1280 × 2/4/6 players, both modes, bonus flow end-to-end.
- README: one bullet added to the Yahtzee section (per-game +100 bonus).

---

## Implementation notes

- **Phase 1** — the automatic +100 is guarded by `yahtzeeBonusCount === 0`
  (not just `id === 'yahtzee' && value === 50`): in target mode a later round
  can contain another 50, and the player claims it via the toggle — without the
  guard that same roll would award +200 (auto + manual). Matches "first-time
  only" / "once per game". The header pill shows the bonus amount included in
  the total (`+100`, `+200`, …), styled like the `+35` badge.

- **Phase 3** — sticky cells on the parchment-background rows (section headers,
  round total) use `bg-parchment` instead of `bg-canvas` so the pinned column
  stays opaque *and* visually continuous with its row; `bg-canvas` applies to
  the white rows per spec. Touch targets: selectable cells `py-3 sm:py-2`
  (44px on mobile, back to 36px on desktop).

- **Phase 4** — spec point 2 says the banner's action cluster gets
  `hidden sm:flex`, while point 3 says "New game" *stays in the banner on all
  sizes*: resolved by hiding only the CTA on mobile (it moves to the bottom
  bar) and keeping "New game" visible in the banner everywhere. The bottom bar
  lives in `TurnBanner.vue` (it owns the CTA logic), gated by a
  `showMobileBar` prop bound to `phase === 'playing'`; its classes are shared
  with the banner CTA via `ctaClasses`. `useYahtzee` now also exports
  `turnsInRound` for the mode-aware `Round N · turn X/Y` text.

## Progress

- [x] Phase 1 — game logic + smoke tests
- [x] Phase 2 — scorecard polish
- [x] Phase 3 — table ergonomics
- [x] Phase 4 — controls
- [ ] Phase 5 — verification + docs

## Open questions

None — all four scope decisions locked (see "Locked decisions"). Record any new
ones here as they come up.