import { h } from './dom';
import { infoTooltip } from './tooltip';
import type { Category, CategoryId, PlayerState } from '../game/types';
import { UPPER_CATEGORIES, LOWER_CATEGORIES } from '../game/types';
import { upperSubtotal, lowerSubtotal, upperBonus, roundTotal } from '../game/scoring';

/**
 * The scorecard table (port of Scorecard.vue). Rebuilt wholesale on every
 * change — the only interactive state lives in the value modal, not here.
 */

export interface ScorecardOptions {
  players: PlayerState[];
  currentPlayerIndex: number;
  round: number;
  /** True once the current player has entered this turn's score. */
  locked: boolean;
  onSelect(id: CategoryId): void;
}

// store-utility-card grammar: white, 1px hairline, rounded-lg, no shadow
const CARD_CLASSES = 'overflow-x-auto rounded-lg border border-hairline bg-canvas';
const TABLE_CLASSES = 'w-full min-w-[560px] text-sm';
const TH_CATEGORY =
  'sticky left-0 z-10 border-r border-hairline bg-canvas px-3 py-3 text-left font-semibold text-ink';
const TH_PLAYER = 'min-w-[88px] px-3 py-3 text-center';
const TH_PLAYER_CURRENT = 'border-t-2 border-primary bg-primary/5';
const SECTION_HEADER_ROW = 'bg-parchment text-xs font-semibold text-ink-muted-48';
const SECTION_HEADER_CELL = 'sticky left-0 z-10 border-r border-hairline bg-parchment px-3 py-1.5';
const CATEGORY_ROW = 'transition-colors hover:bg-parchment/60';
const CATEGORY_LABEL_CELL = 'sticky left-0 z-10 border-r border-hairline bg-canvas px-3 py-2';
const SCORE_CELL = 'px-3 py-3 text-center transition-colors sm:py-2';
const SCORE_CELL_CURRENT = 'bg-primary/5';
const SCORE_CELL_SELECTABLE = 'cursor-pointer hover:bg-primary/10';
const BONUS_PILL = 'ml-1 rounded-full bg-primary/10 px-1.5 text-xs font-semibold text-primary';
const PROGRESS_TRACK = 'mt-1 h-1 w-full overflow-hidden rounded-full bg-hairline';
const PROGRESS_FILL = 'h-full rounded-full bg-primary transition-[width] duration-300';
const SUBTOTAL_LABEL_CELL = 'sticky left-0 z-10 border-r border-hairline bg-canvas px-3 py-2 text-ink';
const SUBTOTAL_CELL = 'px-3 py-2 text-center tabular-nums text-ink';
const ROUND_TOTAL_ROW = 'bg-parchment font-semibold';
const ROUND_TOTAL_LABEL_CELL =
  'sticky left-0 z-10 border-r border-hairline bg-parchment px-3 py-2.5 text-ink';
const ROUND_TOTAL_CELL = 'px-3 py-2.5 text-center tabular-nums text-ink';
const ROUND_TOTAL_CELL_CURRENT = 'bg-primary/10';

export function scorecard(opts: ScorecardOptions): HTMLElement {
  const { players, currentPlayerIndex, round, locked, onSelect } = opts;

  const roundOf = (player: PlayerState) => player.rounds[round];
  const cellScore = (player: PlayerState, id: CategoryId): number | null =>
    roundOf(player)?.scores[id] ?? null;
  const subtotal = (player: PlayerState, section: 'upper' | 'lower'): number => {
    const roundState = roundOf(player);
    if (!roundState) return 0;
    return section === 'upper' ? upperSubtotal(roundState.scores) : lowerSubtotal(roundState.scores);
  };
  const hasUpperBonus = (player: PlayerState): boolean => {
    const roundState = roundOf(player);
    return roundState !== undefined && upperBonus(roundState.scores) > 0;
  };
  const gameTotal = (player: PlayerState): number =>
    player.rounds.reduce((acc, r) => acc + roundTotal(r), 0) + 100 * player.yahtzeeBonusCount;
  const roundTotalOf = (player: PlayerState): number => {
    const roundState = roundOf(player);
    return roundState ? roundTotal(roundState) : 0;
  };
  const isSelectable = (id: CategoryId, playerIndex: number): boolean =>
    playerIndex === currentPlayerIndex &&
    !locked &&
    cellScore(players[playerIndex]!, id) === null;

  // --- Head --------------------------------------------------------------------------

  const thead = document.createElement('thead');
  const headRow = h('tr', 'border-b border-hairline');
  headRow.append(h('th', TH_CATEGORY, 'Category'));
  players.forEach((player, index) => {
    const th = h('th', index === currentPlayerIndex ? `${TH_PLAYER} ${TH_PLAYER_CURRENT}` : TH_PLAYER);
    th.append(h('div', 'font-semibold text-ink', player.name));
    const points = h(
      'div',
      'text-xs font-normal tabular-nums text-ink-muted-48',
      `${gameTotal(player)} pts`,
    );
    if (player.yahtzeeBonusCount > 0) {
      points.append(h('span', BONUS_PILL, `+${100 * player.yahtzeeBonusCount}`));
    }
    th.append(points);
    headRow.append(th);
  });
  thead.append(headRow);

  // --- Body --------------------------------------------------------------------------

  const tbody = h('tbody', 'divide-y divide-hairline');

  function sectionHeader(label: string): HTMLTableRowElement {
    const tr = h('tr', SECTION_HEADER_ROW);
    tr.append(h('td', SECTION_HEADER_CELL, label));
    return tr;
  }

  function categoryRow(category: Category): HTMLTableRowElement {
    const tr = h('tr', CATEGORY_ROW);
    const labelCell = h('td', CATEGORY_LABEL_CELL);
    labelCell.append(infoTooltip(category.label, category.description));
    tr.append(labelCell);
    players.forEach((player, index) => {
      const selectable = isSelectable(category.id, index);
      const classes = [SCORE_CELL];
      if (index === currentPlayerIndex) classes.push(SCORE_CELL_CURRENT);
      if (selectable) classes.push(SCORE_CELL_SELECTABLE);
      const td = h('td', classes.join(' '));
      if (selectable) {
        td.title = 'Click to enter a score';
        td.addEventListener('click', () => onSelect(category.id));
      }
      const score = cellScore(player, category.id);
      if (score !== null) {
        td.append(h('span', 'font-semibold tabular-nums text-ink', String(score)));
      } else {
        td.append(h('span', 'text-hairline', '—'));
      }
      tr.append(td);
    });
    return tr;
  }

  function subtotalRow(label: string, section: 'upper' | 'lower'): HTMLTableRowElement {
    const tr = h('tr');
    tr.append(h('td', SUBTOTAL_LABEL_CELL, label));
    players.forEach((player, index) => {
      const value = subtotal(player, section);
      const td = h('td', index === currentPlayerIndex ? `${SUBTOTAL_CELL} ${SCORE_CELL_CURRENT}` : SUBTOTAL_CELL);
      const line = h('div', String(value));
      if (section === 'upper' && hasUpperBonus(player)) {
        line.append(h('span', BONUS_PILL, '+35'));
      }
      td.append(line);
      if (section === 'upper') {
        // Progress toward the 63-point upper bonus.
        const track = h('div', PROGRESS_TRACK);
        const fill = h('div', PROGRESS_FILL);
        fill.style.width = `${Math.min(value / 63, 1) * 100}%`;
        track.append(fill);
        td.append(track);
      }
      tr.append(td);
    });
    return tr;
  }

  const roundTotalRow = h('tr', ROUND_TOTAL_ROW);
  roundTotalRow.append(h('td', ROUND_TOTAL_LABEL_CELL, 'Round total'));
  players.forEach((player, index) => {
    const td = h(
      'td',
      index === currentPlayerIndex
        ? `${ROUND_TOTAL_CELL} ${ROUND_TOTAL_CELL_CURRENT}`
        : ROUND_TOTAL_CELL,
    );
    td.textContent = String(roundTotalOf(player));
    roundTotalRow.append(td);
  });

  tbody.append(
    sectionHeader('Upper section'),
    ...UPPER_CATEGORIES.map(categoryRow),
    subtotalRow('Upper subtotal', 'upper'),
    sectionHeader('Lower section'),
    ...LOWER_CATEGORIES.map(categoryRow),
    subtotalRow('Lower subtotal', 'lower'),
    roundTotalRow,
  );

  const section = h('section', CARD_CLASSES);
  const table = h('table', TABLE_CLASSES, thead, tbody);
  section.append(table);
  return section;
}