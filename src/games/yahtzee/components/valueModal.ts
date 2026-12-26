import { h, button } from './dom';

/**
 * Score-entry modal (port of ValueModal.vue): pick the value matching the
 * physical roll, optionally claim a bonus Yahtzee. Local selection state is
 * rebuilt whenever the page re-renders the modal (a fresh pick each time).
 */

const VALUE_BTN_CLASSES =
  'rounded-full border-2 py-2.5 text-sm font-normal transition-[background-color,border-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const BTN_OFF = 'border-hairline bg-canvas text-ink hover:border-primary-focus';
const BTN_ON = 'border-primary bg-primary text-white';
const CONFIRM_CLASSES = `mt-6 w-full rounded-full bg-primary py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:cursor-not-allowed disabled:opacity-40`;
const CANCEL_CLASSES =
  'mt-2 w-full rounded-full py-2 text-sm font-normal text-ink-muted-48 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';

export interface ValueModalOptions {
  playerName: string;
  categoryLabel: string;
  values: number[];
  /** True once the player has scored their first Yahtzee 50: subsequent
   *  Yahtzees are claimed manually via the toggle below. */
  bonusYahtzeeAvailable?: boolean;
  onConfirm(value: number, bonusYahtzee: boolean): void;
  onCancel(): void;
}

export function valueModal(opts: ValueModalOptions): HTMLElement {
  let selected: number | null = null;
  let bonusClaimed = false;

  const confirmButton = button('Pick a value', CONFIRM_CLASSES);
  confirmButton.disabled = true;
  confirmButton.addEventListener('click', () => {
    if (selected !== null) opts.onConfirm(selected, bonusClaimed);
  });

  function updateConfirm(): void {
    if (selected === null) {
      confirmButton.textContent = 'Pick a value';
      confirmButton.disabled = true;
    } else {
      confirmButton.textContent = `Score ${selected} for ${opts.playerName}`;
      confirmButton.disabled = false;
    }
  }

  // --- Value grid ------------------------------------------------------------------

  const grid = h('div', 'mt-5 grid grid-cols-5 gap-2 sm:grid-cols-6');
  const valueButtons: { value: number; element: HTMLButtonElement }[] = [];
  for (const value of opts.values) {
    const valueButton = button(String(value), `${VALUE_BTN_CLASSES} ${BTN_OFF}`);
    valueButton.addEventListener('click', () => {
      selected = value;
      refreshValues();
      updateConfirm();
    });
    valueButtons.push({ value, element: valueButton });
    grid.append(valueButton);
  }

  function refreshValues(): void {
    for (const { value, element } of valueButtons) {
      element.className = `${VALUE_BTN_CLASSES} ${value === selected ? BTN_ON : BTN_OFF}`;
    }
  }

  // --- Bonus Yahtzee toggle ----------------------------------------------------------

  const title = h('h2', 'text-xl font-semibold tracking-display text-ink');
  title.id = 'value-modal-title';
  title.textContent = opts.categoryLabel;

  // Slot between the grid and the confirm button; empty unless the bonus is claimable.
  const bonusSlot = h('div');
  if (opts.bonusYahtzeeAvailable) {
    const bonusButton = button(
      'Bonus Yahtzee rolled? +100',
      `${VALUE_BTN_CLASSES} mt-3 w-full ${BTN_OFF}`,
    );
    bonusButton.addEventListener('click', () => {
      bonusClaimed = !bonusClaimed;
      bonusButton.className = `${VALUE_BTN_CLASSES} mt-3 w-full ${bonusClaimed ? BTN_ON : BTN_OFF}`;
    });
    bonusSlot.append(bonusButton);
  }

  // --- Build --------------------------------------------------------------------------

  const card = h(
    'div',
    'relative w-full max-w-md rounded-lg bg-canvas p-6',
    title,
    h(
      'p',
      'mt-1 text-sm text-ink-muted-48',
      `Score for ${opts.playerName} — pick the value that matches your roll`,
    ),
    grid,
    bonusSlot,
    confirmButton,
  );
  const cancelButton = button('Cancel', CANCEL_CLASSES);
  cancelButton.addEventListener('click', opts.onCancel);
  card.append(cancelButton);

  const overlay = h('div', 'absolute inset-0 bg-black/40 backdrop-blur-md');
  overlay.addEventListener('click', opts.onCancel);

  const dialog = h(
    'div',
    'animate-enter-fade fixed inset-0 z-50 flex items-center justify-center p-4',
    overlay,
    card,
  );
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'value-modal-title');
  return dialog;
}