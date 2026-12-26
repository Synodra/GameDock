import { createSudokuGame, formatTime } from './game';
import type { SudokuGame } from './game';
import { CELLS, DIFFICULTIES, PEERS } from './lib/sudoku';
import type { Difficulty } from './lib/sudoku';

// --- Static markup fragments ---------------------------------------------------

const CLOCK_ICON =
  '<svg class="size-3.5 shrink-0 text-ink-muted-48" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

const TROPHY_ICON =
  '<svg class="size-3.5 shrink-0 text-ink-muted-48" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>';

const TROPHY_ICON_LARGE = TROPHY_ICON.replace(
  'class="size-3.5 shrink-0 text-ink-muted-48"',
  'class="size-7 text-primary"',
);

const BACKSPACE_ICON =
  '<svg class="size-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><line x1="18" y1="9" x2="12" y2="15"/><line x1="12" y1="9" x2="18" y2="15"/></svg>';

const FOOTER_HTML = `
  <div class="mx-auto w-full max-w-[980px] px-4 py-12 sm:px-6 sm:py-16">
    <h2 class="text-sm font-semibold text-ink">How to play</h2>
    <p class="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-muted-80 sm:text-[17px]">
      Click or tap a cell, then type <kbd class="kbd">1</kbd>–<kbd class="kbd">9</kbd> or use
      the number buttons. <kbd class="kbd">↑</kbd> <kbd class="kbd">↓</kbd>
      <kbd class="kbd">←</kbd> <kbd class="kbd">→</kbd> move the selection,
      <kbd class="kbd">⌫</kbd> erases. Notes mode adds pencil marks; placing a digit clears
      matching notes nearby.
    </p>
    <p class="mt-8 text-xs text-ink-muted-48">Best times are stored on this device</p>
  </div>
`;

// --- Class constants -------------------------------------------------------------

const CELL_BASE =
  'relative flex aspect-square select-none items-center justify-center border border-hairline transition-colors duration-100 focus:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-focus';
const NOTE_WRAP_SHOWN = 'grid h-full w-full grid-cols-3 grid-rows-3 p-px';
const NOTE_SPAN =
  'flex items-center justify-center text-[8px] leading-none text-ink-muted-48 sm:text-[10px]';
const GRID =
  'mx-auto grid w-full max-w-[540px] touch-manipulation select-none grid-cols-9 overflow-hidden rounded-md border border-hairline bg-canvas shadow-product';
const CHIP =
  'rounded-full border-2 bg-parchment px-4 py-2 text-sm font-normal text-ink transition-[border-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const CHIP_RESET =
  'rounded-full border-2 border-transparent bg-parchment px-4 py-2 text-sm font-normal text-ink transition-[transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const PRIMARY_BUTTON =
  'rounded-full bg-primary px-4 py-2 text-sm font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const PAD_BUTTON =
  'flex h-12 select-none items-center justify-center rounded-sm border border-hairline bg-canvas text-base font-semibold tabular-nums text-ink transition-[background-color,transform] duration-150 hover:bg-parchment active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:pointer-events-none disabled:opacity-40';
const PAD_ERASE =
  'flex h-12 select-none items-center justify-center rounded-sm border border-hairline bg-canvas text-ink-muted-48 transition-[background-color,transform] duration-150 hover:bg-parchment hover:text-ink active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:pointer-events-none disabled:opacity-40';
const DIFFICULTY_CHIP =
  'rounded-full border-2 bg-canvas px-4 py-2 text-sm font-normal text-ink transition-[border-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const OVERLAY_BUTTON =
  'mt-6 w-full rounded-full bg-primary px-4 py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';

// --- Small DOM helpers -------------------------------------------------------------

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  for (const child of children) node.append(child);
  return node;
}

function button(label: string, className: string): HTMLButtonElement {
  const node = h('button', className, label);
  node.type = 'button';
  return node;
}

function setText(el: HTMLElement, text: string): void {
  if (el.textContent !== text) el.textContent = text;
}

/** Toggle chip: aria-pressed + the active/inactive border color. */
function setChip(el: HTMLButtonElement, active: boolean): void {
  const pressed = String(active);
  if (el.getAttribute('aria-pressed') !== pressed) el.setAttribute('aria-pressed', pressed);
  const wanted = active ? 'border-primary-focus' : 'border-transparent';
  if (!el.classList.contains(wanted)) {
    el.classList.remove('border-primary-focus', 'border-transparent');
    el.classList.add(wanted);
  }
}

function makePill(iconSvg: string, label: string): { container: HTMLDivElement; value: HTMLSpanElement } {
  const container = h('div', 'inline-flex items-center gap-2 rounded-full bg-parchment px-4 py-2');
  container.innerHTML = `${iconSvg}<span class="text-xs text-ink-muted-48">${label}</span><span class="text-sm font-semibold tabular-nums text-ink"></span>`;
  return { container, value: container.lastElementChild as HTMLSpanElement };
}

// --- Cell model ---------------------------------------------------------------------

interface CellDom {
  button: HTMLButtonElement;
  valueSpan: HTMLSpanElement;
  notesWrap: HTMLSpanElement;
  noteSpans: HTMLSpanElement[];
  // Last applied values — DOM writes only happen when something changed.
  className: string;
  ariaLabel: string;
  valueDisplay: string;
  notesDisplay: string;
  valueText: string;
  notesKey: string;
}

interface RenderContext {
  board: number[];
  givens: number[];
  notes: number[][];
  selected: number | null;
  selectedDigit: number;
  conflicts: Set<number>;
  conflictHighlight: boolean;
}

function renderCell(cell: CellDom, index: number, ctx: RenderContext): void {
  const { board, givens, notes, selected, selectedDigit, conflicts, conflictHighlight } = ctx;
  const value = board[index];
  const given = givens[index] !== 0;
  const cellNotes = notes[index];
  const isSelected = index === selected;
  const isPeer = selected !== null && PEERS[selected].includes(index);
  const isSameNumber = selectedDigit !== 0 && !isSelected && value === selectedDigit;
  const isConflict = conflictHighlight && conflicts.has(index);
  const row = Math.floor(index / 9);
  const col = index % 9;

  // Highlight hierarchy: selection > matching digits > peers > conflicts.
  let background = 'bg-canvas';
  if (isSelected) background = 'bg-primary/10';
  else if (isSameNumber) background = 'bg-primary/5';
  else if (isPeer) background = 'bg-parchment';
  else if (isConflict) background = 'bg-danger/10';

  // Thick ink borders between the 3x3 boxes (the grid draws the outer edge).
  let box = '';
  if (col % 3 === 0 && col > 0) box += ' border-l-2 border-l-ink';
  if (row % 3 === 0 && row > 0) box += ' border-t-2 border-t-ink';

  // Gentle hover only on plain editable cells, so it never overrides the tints.
  const hoverable = !given && !isSelected && !isPeer && !isSameNumber && !isConflict;

  const className = `${CELL_BASE} ${background}${box}${hoverable ? ' hover:bg-parchment' : ''}`;
  if (className !== cell.className) {
    cell.button.className = className;
    cell.className = className;
  }

  const position = `Row ${row + 1}, column ${col + 1}`;
  const ariaLabel = given
    ? `${position}: ${value} (clue)`
    : value
      ? `${position}: ${value}`
      : cellNotes.length
        ? `${position}: notes ${cellNotes.join(', ')}`
        : `${position}: empty`;
  if (ariaLabel !== cell.ariaLabel) {
    cell.button.setAttribute('aria-label', ariaLabel);
    cell.ariaLabel = ariaLabel;
  }

  // Clues are near-black ink at 600; the player's own digits are Action Blue.
  let valueClass = 'font-normal text-primary';
  if (given) valueClass = 'font-semibold text-ink';
  else if (isConflict) valueClass = 'font-normal text-danger';
  else if (isSameNumber) valueClass = 'font-semibold text-primary';

  const showValue = value !== 0;
  const showNotes = !showValue && cellNotes.length > 0;
  const valueDisplay = showValue
    ? `text-xl leading-none tabular-nums sm:text-2xl ${valueClass}`
    : 'hidden';
  const notesDisplay = showNotes ? NOTE_WRAP_SHOWN : 'hidden';
  if (valueDisplay !== cell.valueDisplay) {
    cell.valueSpan.className = valueDisplay;
    cell.valueDisplay = valueDisplay;
  }
  if (notesDisplay !== cell.notesDisplay) {
    cell.notesWrap.className = notesDisplay;
    cell.notesDisplay = notesDisplay;
  }

  if (showValue) {
    const text = String(value);
    if (text !== cell.valueText) {
      cell.valueSpan.textContent = text;
      cell.valueText = text;
    }
  }
  if (showNotes) {
    const key = cellNotes.join(',');
    if (key !== cell.notesKey) {
      cell.noteSpans.forEach((span, n) => {
        span.textContent = cellNotes.includes(n + 1) ? String(n + 1) : '';
      });
      cell.notesKey = key;
    }
  }
}

// --- Module lifecycle -----------------------------------------------------------------

let cleanup: (() => void) | null = null;

export function mount(root: HTMLElement): void {
  const game: SudokuGame = createSudokuGame(render);

  // --- Hero: headline, tagline, status row, board, number pad -------------------
  const status = h(
    'div',
    'mt-2 flex flex-wrap items-center justify-center gap-2 sm:mt-14',
  );
  const newPuzzleBtn = button('New Puzzle', PRIMARY_BUTTON);
  newPuzzleBtn.addEventListener('click', () => game.newGame());
  const time = makePill(CLOCK_ICON, 'Time');
  const best = makePill(TROPHY_ICON, 'Best');
  const notesChip = button('Notes', CHIP);
  notesChip.addEventListener('click', () => game.toggleNotesMode());
  const conflictsChip = button('Conflicts', CHIP);
  conflictsChip.addEventListener('click', () => game.toggleConflictHighlight());
  const resetBtn = button('Reset', CHIP_RESET);
  resetBtn.addEventListener('click', () => game.reset());
  status.append(newPuzzleBtn, time.container, best.container, notesChip, conflictsChip, resetBtn);

  // --- Grid: built once, updated in place (keeps focus and scroll stable) -------
  const grid = h('div', GRID);
  grid.setAttribute('role', 'grid');
  grid.setAttribute('aria-label', 'Sudoku board');
  const cells: CellDom[] = [];
  for (let i = 0; i < CELLS; i++) {
    const valueSpan = h('span', 'hidden');
    const notesWrap = h('span', 'hidden');
    const noteSpans: HTMLSpanElement[] = [];
    for (let n = 0; n < 9; n++) {
      const span = h('span', NOTE_SPAN);
      noteSpans.push(span);
      notesWrap.append(span);
    }
    const cellButton = h('button', CELL_BASE);
    cellButton.type = 'button';
    cellButton.append(valueSpan, notesWrap);
    cellButton.addEventListener('click', () => game.selectCell(i));
    cells.push({
      button: cellButton,
      valueSpan,
      notesWrap,
      noteSpans,
      className: '',
      ariaLabel: '',
      valueDisplay: '',
      notesDisplay: '',
      valueText: '',
      notesKey: '',
    });
    grid.append(cellButton);
  }

  // --- Number pad (tap-to-fill, for use without a keyboard) ----------------------
  const pad = h(
    'div',
    'mx-auto mt-4 grid w-full max-w-[540px] grid-cols-5 gap-2 sm:mt-8 sm:grid-cols-10',
  );
  pad.setAttribute('role', 'group');
  pad.setAttribute('aria-label', 'Number pad');
  const padButtons: HTMLButtonElement[] = [];
  for (let n = 1; n <= 9; n++) {
    const padButton = button(String(n), PAD_BUTTON);
    padButton.addEventListener('click', () => game.inputDigit(n));
    padButtons.push(padButton);
    pad.append(padButton);
  }
  const eraseBtn = button('', PAD_ERASE);
  eraseBtn.setAttribute('aria-label', 'Erase cell');
  eraseBtn.innerHTML = BACKSPACE_ICON;
  eraseBtn.addEventListener('click', () => game.clearCell());
  padButtons.push(eraseBtn);
  pad.append(eraseBtn);

  const hero = h('section', 'bg-canvas');
  const heroInner = h(
    'div',
    'mx-auto w-full max-w-[980px] px-4 pb-10 pt-8 text-center sm:px-6 sm:pb-20 sm:pt-20',
  );
  heroInner.append(
    h(
      'h1',
      'text-[34px] font-semibold leading-[1.07] tracking-display text-ink sm:text-[40px] lg:text-[56px]',
      'Sudoku',
    ),
    h(
      'p',
      'mx-auto mt-3 max-w-2xl text-lg font-normal leading-snug text-ink-muted-48 sm:mt-4 sm:text-[24px] lg:text-[28px]',
      'The classic 9×9 number puzzle, elegantly solved.',
    ),
    status,
    // The board rests on the surface and carries the system's one shadow
    h('div', 'mt-4 sm:mt-8', grid),
    pad,
  );
  hero.append(heroInner);

  // --- Controls tile: difficulty chips --------------------------------------------
  const controls = h('section', 'bg-parchment');
  controls.setAttribute('aria-label', 'Game controls');
  const controlsInner = h(
    'div',
    'mx-auto w-full max-w-[980px] px-4 pb-16 pt-10 sm:px-6 sm:py-20',
  );
  const controlsMax = h('div', 'mx-auto w-full max-w-xl');
  const difficultyGroup = h('div', 'mt-3 flex flex-wrap gap-2');
  difficultyGroup.setAttribute('role', 'group');
  difficultyGroup.setAttribute('aria-label', 'Difficulty');
  const difficultyButtons = new Map<Difficulty, HTMLButtonElement>();
  for (const [key, info] of Object.entries(DIFFICULTIES) as [
    Difficulty,
    { label: string; clues: number },
  ][]) {
    const chip = button(info.label, DIFFICULTY_CHIP);
    chip.addEventListener('click', () => game.setDifficulty(key));
    difficultyButtons.set(key, chip);
    difficultyGroup.append(chip);
  }
  controlsMax.append(h('p', 'text-sm font-semibold text-ink', 'Difficulty'), difficultyGroup);
  controlsInner.append(controlsMax);
  controls.append(controlsInner);

  // --- Footer: how-to-play prose + fine print --------------------------------------
  const footer = h('footer', 'border-t border-hairline bg-canvas');
  footer.innerHTML = FOOTER_HTML;

  // --- Win overlay ------------------------------------------------------------------
  const overlay = h(
    'div',
    'animate-enter-fade fixed inset-0 z-50 hidden items-center justify-center bg-black/40 p-4 backdrop-blur-md',
  );
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'win-title');
  const overlayCard = h('div', 'w-full max-w-sm rounded-lg bg-canvas p-8 text-center');
  const overlayIcon = h('div', 'mx-auto flex size-14 items-center justify-center rounded-full bg-parchment');
  overlayIcon.innerHTML = TROPHY_ICON_LARGE;
  const overlayTitle = h(
    'h2',
    'mt-5 text-[28px] font-semibold leading-tight tracking-display text-ink',
    'Puzzle solved!',
  );
  overlayTitle.id = 'win-title';
  const overlayDifficulty = h('p', 'mt-1 text-sm text-ink-muted-48');
  const timeBox = h('div', 'mt-6 rounded-md bg-parchment px-4 py-5');
  timeBox.append(
    h('p', 'text-xs font-semibold text-ink-muted-48', 'Solve time'),
    h('p', 'mt-1 text-4xl font-semibold tabular-nums tracking-display text-ink'),
  );
  const overlayTime = timeBox.lastElementChild as HTMLParagraphElement;
  const newBestEl = h('p', 'mt-3 hidden');
  newBestEl.innerHTML =
    '<span class="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">New best time!</span>';
  const bestLineEl = h('p', 'mt-3 text-xs text-ink-muted-48');
  bestLineEl.innerHTML = 'Best: <span class="font-semibold text-ink-muted-80"></span>';
  const overlayBest = bestLineEl.querySelector('span') as HTMLSpanElement;
  const overlayNewBtn = button('New Puzzle', OVERLAY_BUTTON);
  overlayNewBtn.addEventListener('click', () => game.newGame());
  overlayCard.append(
    overlayIcon,
    overlayTitle,
    overlayDifficulty,
    timeBox,
    newBestEl,
    bestLineEl,
    overlayNewBtn,
  );
  overlay.append(overlayCard);

  // --- Keyboard ---------------------------------------------------------------------

  function onKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const { key } = event;
    if (key >= '1' && key <= '9') {
      event.preventDefault();
      game.inputDigit(Number(key));
    } else if (key === 'Backspace' || key === 'Delete' || key === '0') {
      event.preventDefault();
      game.clearCell();
    } else if (key === 'ArrowUp') {
      event.preventDefault();
      game.moveSelection(-1, 0);
    } else if (key === 'ArrowDown') {
      event.preventDefault();
      game.moveSelection(1, 0);
    } else if (key === 'ArrowLeft') {
      event.preventDefault();
      game.moveSelection(0, -1);
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      game.moveSelection(0, 1);
    }
  }

  // --- Render -------------------------------------------------------------------------

  function render(): void {
    const board = game.board();
    const selected = game.selected;
    const ctx: RenderContext = {
      board,
      givens: game.givens,
      notes: game.notes,
      selected,
      selectedDigit: selected === null ? 0 : board[selected],
      conflicts: game.conflicts(),
      conflictHighlight: game.conflictHighlight,
    };

    // Status pills
    setText(time.value, formatTime(game.elapsed));
    const bestTime = game.bestTime();
    setText(best.value, bestTime === undefined ? '—' : formatTime(bestTime));

    // Toggle chips
    setChip(notesChip, game.notesMode);
    setChip(conflictsChip, game.conflictHighlight);

    // Number pad is only usable while a cell is selected
    const padDisabled = selected === null;
    for (const padButton of padButtons) {
      if (padButton.disabled !== padDisabled) padButton.disabled = padDisabled;
    }

    // Difficulty chips
    for (const [key, chip] of difficultyButtons) {
      setChip(chip, key === game.difficulty);
    }

    for (let i = 0; i < CELLS; i++) renderCell(cells[i], i, ctx);

    // Win overlay
    overlay.classList.toggle('hidden', !game.won);
    overlay.classList.toggle('flex', game.won);
    if (game.won) {
      setText(overlayDifficulty, `${DIFFICULTIES[game.difficulty].label} difficulty`);
      setText(overlayTime, formatTime(game.elapsed));
      newBestEl.classList.toggle('hidden', !game.newBest);
      bestLineEl.classList.toggle('hidden', game.newBest);
      if (!game.newBest) setText(overlayBest, formatTime(game.bestTime() ?? 0));
    }
  }

  // --- Boot ----------------------------------------------------------------------------

  root.append(hero, controls, footer, overlay);
  window.addEventListener('keydown', onKeydown);
  game.newGame(); // deals the first puzzle (and triggers the first render)

  cleanup = () => {
    window.removeEventListener('keydown', onKeydown);
    game.dispose();
  };
}

export function unmount(): void {
  cleanup?.();
  cleanup = null;
}