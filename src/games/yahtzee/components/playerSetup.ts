import { h, button } from './dom';
import { YAHTZEE_ICON } from '../icons';
import type { GameMode } from '../game/types';

/**
 * Setup screen (port of PlayerSetup.vue): player names, game mode and target
 * score. Player rows are built once and updated in place — typing never
 * rebuilds the inputs, so focus and caret stay put.
 */

const ROW_CLASSES = 'flex items-center gap-2';
const BADGE_CLASSES =
  'flex size-9 shrink-0 items-center justify-center rounded-full bg-parchment text-sm font-semibold text-ink';
const INPUT_CLASSES =
  'w-full rounded-sm border border-hairline bg-canvas px-3 py-2 text-ink placeholder:text-ink-muted-48 focus:outline-2 focus:outline-offset-2 focus:outline-primary-focus';
const REMOVE_CLASSES =
  'items-center justify-center rounded-sm text-ink-muted-48 transition-colors hover:bg-parchment hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const ADD_CLASSES =
  'w-full rounded-full border-2 border-dashed border-hairline py-2 text-sm font-normal text-ink-muted-48 transition-[border-color,color,transform] duration-150 hover:border-primary-focus hover:text-primary active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const MODE_LABEL_BASE =
  'cursor-pointer rounded-lg border-2 p-4 transition-[border-color,background-color] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-focus';
const PRESET_BASE =
  'rounded-full px-3 py-1.5 text-xs font-normal transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const START_CLASSES =
  'mt-7 w-full rounded-full bg-primary py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:cursor-not-allowed disabled:opacity-40';

interface SetupRow {
  element: HTMLDivElement;
  badge: HTMLSpanElement;
  input: HTMLInputElement;
  removeButton: HTMLButtonElement;
}

interface ModeOption {
  value: GameMode;
  label: HTMLLabelElement;
  input: HTMLInputElement;
}

export function playerSetup(
  onStart: (names: string[], mode: GameMode, target: number) => void,
): HTMLElement {
  let mode: GameMode = 'single';
  let target = 300;
  const rows: SetupRow[] = [];

  // --- Player rows ----------------------------------------------------------------

  function makeRow(): SetupRow {
    const badge = h('span', BADGE_CLASSES);
    const input = h('input', INPUT_CLASSES);
    input.type = 'text';
    input.maxLength = 20;
    input.placeholder = 'Player name';
    input.addEventListener('input', updateError);
    const removeButton = button('✕', REMOVE_CLASSES);
    removeButton.title = 'Remove player';
    const element = h('div', ROW_CLASSES, badge, input, removeButton);
    const row: SetupRow = { element, badge, input, removeButton };
    removeButton.addEventListener('click', () => removePlayer(row));
    return row;
  }

  function appendRow(): SetupRow {
    const row = makeRow();
    rows.push(row);
    rowsBlock.insertBefore(row.element, addButton);
    return row;
  }

  function addPlayer(): void {
    const row = appendRow();
    refreshRows();
    updateError();
    row.input.focus();
  }

  function removePlayer(row: SetupRow): void {
    if (rows.length <= 2) return;
    const index = rows.indexOf(row);
    if (index === -1) return;
    rows.splice(index, 1);
    row.element.remove();
    refreshRows();
    updateError();
  }

  /** Renumber badges and show/hide the remove buttons (only with > 2 players). */
  function refreshRows(): void {
    rows.forEach((row, i) => {
      row.badge.textContent = String(i + 1);
      const visible = rows.length > 2;
      row.removeButton.classList.toggle('hidden', !visible);
      row.removeButton.classList.toggle('flex', visible);
    });
  }

  // --- Validation ------------------------------------------------------------------

  function computeError(): string | null {
    const trimmed = rows.map((row) => row.input.value.trim());
    if (trimmed.some((name) => !name)) return 'Please give every player a name.';
    if (trimmed.length < 2) return 'You need at least 2 players.';
    const seen = new Set<string>();
    for (const name of trimmed) {
      const key = name.toLowerCase();
      if (seen.has(key)) return 'Player names must be unique.';
      seen.add(key);
    }
    return null;
  }

  function updateError(): void {
    const error = computeError();
    if (error !== null) {
      errorEl.textContent = error;
      errorEl.classList.remove('hidden');
    } else {
      errorEl.classList.add('hidden');
    }
    startButton.disabled = error !== null;
  }

  // --- Game mode + target -------------------------------------------------------------

  const modeOptions: ModeOption[] = [];

  function setMode(next: GameMode): void {
    mode = next;
    updateModeUI();
  }

  function updateModeUI(): void {
    for (const option of modeOptions) {
      const active = option.value === mode;
      option.input.checked = active;
      option.label.classList.toggle('border-primary', active);
      option.label.classList.toggle('bg-primary/5', active);
      option.label.classList.toggle('border-hairline', !active);
      option.label.classList.toggle('bg-canvas', !active);
      option.label.classList.toggle('hover:border-primary/40', !active);
    }
    targetSection.classList.toggle('hidden', mode !== 'target');
    updatePresets();
  }

  function makeModeOption(value: GameMode, title: string, description: string): void {
    const label = h('label', MODE_LABEL_BASE);
    const input = h('input', 'sr-only');
    input.type = 'radio';
    input.name = 'yahtzee-game-mode';
    input.value = value;
    input.checked = value === mode;
    input.addEventListener('change', () => {
      if (input.checked) setMode(value);
    });
    label.append(
      input,
      h('div', 'font-semibold text-ink', title),
      h('div', 'mt-1 text-xs text-ink-muted-48', description),
    );
    modeOptions.push({ value, label, input });
    modeGrid.append(label);
  }

  const presetButtons: { preset: number; element: HTMLButtonElement }[] = [];

  function updatePresets(): void {
    for (const { preset, element } of presetButtons) {
      const active = target === preset;
      element.classList.toggle('bg-primary', active);
      element.classList.toggle('text-white', active);
      element.classList.toggle('bg-parchment', !active);
      element.classList.toggle('text-ink-muted-80', !active);
    }
  }

  // --- Build --------------------------------------------------------------------------

  const iconChip = h(
    'span',
    'mx-auto flex size-12 items-center justify-center rounded-sm bg-parchment text-ink',
  );
  iconChip.innerHTML = YAHTZEE_ICON;

  const rowsBlock = h('div', 'mt-7 space-y-3');
  const addButton = button('+ Add player', ADD_CLASSES);
  addButton.addEventListener('click', addPlayer);
  rowsBlock.append(addButton);

  const modeBlock = h('div', 'mt-7');
  modeBlock.append(h('h2', 'text-sm font-semibold text-ink', 'Game mode'));
  const modeGrid = h('div', 'mt-3 grid gap-3 sm:grid-cols-2');
  modeBlock.append(modeGrid);

  const targetInput = h(
    'input',
    'w-32 rounded-sm border border-hairline bg-canvas px-3 py-2 text-ink focus:outline-2 focus:outline-offset-2 focus:outline-primary-focus',
  );
  targetInput.type = 'number';
  targetInput.min = '1';
  targetInput.step = '1';
  targetInput.id = 'target-score';
  targetInput.value = String(target);
  targetInput.addEventListener('input', () => {
    target = targetInput.valueAsNumber; // NaN while the field is empty
    updatePresets();
  });
  const targetLabel = h('label', 'text-sm font-normal text-ink', 'Target score');
  targetLabel.htmlFor = 'target-score';
  const presetRow = h('div', 'mt-2 flex items-center gap-2', targetInput);
  for (const preset of [250, 300, 500]) {
    const presetButton = button(String(preset), PRESET_BASE);
    presetButton.addEventListener('click', () => {
      target = preset;
      targetInput.value = String(preset);
      updatePresets();
    });
    presetButtons.push({ preset, element: presetButton });
    presetRow.append(presetButton);
  }
  // Hidden until "Play to target" is picked.
  const targetSection = h('div', 'mt-4 hidden', targetLabel, presetRow);

  const errorEl = h('p', 'mt-4 hidden text-sm font-normal text-danger');
  const startButton = button('Start game', START_CLASSES);
  startButton.addEventListener('click', () => {
    const error = computeError();
    if (error !== null) return;
    const names = rows.map((row) => row.input.value.trim());
    onStart(names, mode, Math.max(1, Math.round(target) || 300));
  });

  const cardHeader = h('div', 'text-center');
  cardHeader.append(
    iconChip,
    h('h1', 'mt-3 text-[28px] font-semibold leading-tight tracking-display text-ink', 'Yahtzee'),
    h('p', 'mt-1 text-sm text-ink-muted-48', 'Pass & play — define your players to begin'),
  );
  const card = h(
    'div',
    'w-full max-w-xl rounded-lg border border-hairline bg-canvas p-6 sm:p-8',
    cardHeader,
    rowsBlock,
    modeBlock,
    targetSection,
    errorEl,
    startButton,
  );

  // Parchment tile; the setup card floats on it like the store utility
  // cards (white, hairline, rounded-lg, no shadow). Height accounts for
  // the 44px global nav so the card centers without extra scroll.
  const page = h(
    'div',
    'flex min-h-[calc(100dvh-2.75rem)] items-center justify-center bg-parchment px-4 py-10 sm:py-14',
    card,
  );

  // Initial state: two empty rows, error showing, Start disabled.
  makeModeOptions();
  appendRow();
  appendRow();
  refreshRows();
  updateError();
  updateModeUI();

  function makeModeOptions(): void {
    makeModeOption('single', 'Single game', '13 turns each — highest score wins');
    makeModeOption('target', 'Play to target', 'Keep playing rounds until someone reaches the target score');
  }

  return page;
}