import { h, button } from './dom';

/**
 * Winner overlay (port of WinnerModal.vue): trophy chip, winners, final
 * standings table. Dismissing swaps the dialog for a floating "Results"
 * button; Play again hands control back to the page (resets the game).
 */

const TROPHY_ICON =
  '<svg class="size-7 text-primary" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>';

const REOPEN_CLASSES =
  'fixed bottom-5 right-5 z-50 rounded-full bg-primary px-5 py-3 text-sm font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const PRIMARY_CLASSES =
  'mt-6 w-full rounded-full bg-primary py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const DISMISS_CLASSES =
  'mt-2 text-sm font-normal text-ink-muted-48 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';

export interface WinnerModalOptions {
  winners: string[];
  standings: { name: string; total: number }[];
  onRestart(): void;
}

export function winnerModal(opts: WinnerModalOptions): HTMLElement {
  // --- Floating re-open button ------------------------------------------------------

  const reopenButton = button('🏆 Results', REOPEN_CLASSES);
  reopenButton.classList.add('hidden');
  reopenButton.addEventListener('click', () => setDismissed(false));

  // --- Dialog -------------------------------------------------------------------------

  const chip = h('div', 'mx-auto flex size-14 items-center justify-center rounded-full bg-parchment');
  chip.innerHTML = TROPHY_ICON;

  const title = h(
    'h2',
    'mt-5 text-[28px] font-semibold leading-tight tracking-display text-ink',
    opts.winners.length > 1 ? "It's a tie!" : 'Winner!',
  );
  title.id = 'winner-title';

  const summary = h('p', 'mt-1 text-[17px] text-ink-muted-80');
  opts.winners.forEach((winner, i) => {
    if (i > 0) summary.append(' & ');
    summary.append(h('span', 'font-semibold text-primary', winner));
  });
  summary.append(opts.winners.length > 1 ? ' share the victory!' : ' wins the game!');

  const tableWrap = h('div', 'mt-5 overflow-hidden rounded-lg border border-hairline');
  const table = h('table', 'w-full text-sm');
  const tbody = h('tbody', 'divide-y divide-hairline');
  opts.standings.forEach((row, i) => {
    const tr = h('tr', opts.winners.includes(row.name) ? 'bg-primary/5' : '');
    tr.append(
      h('td', 'px-3 py-2 text-left text-ink-muted-48', `#${i + 1}`),
      h('td', 'px-3 py-2 text-left font-medium text-ink', row.name),
      h('td', 'px-3 py-2 text-right font-semibold text-ink', `${row.total} pts`),
    );
    tbody.append(tr);
  });
  table.append(tbody);
  tableWrap.append(table);

  const playAgain = button('Play again', PRIMARY_CLASSES);
  playAgain.addEventListener('click', () => opts.onRestart());

  const dismissButton = button('View final board', DISMISS_CLASSES);
  dismissButton.addEventListener('click', () => setDismissed(true));

  const card = h(
    'div',
    'relative w-full max-w-md rounded-lg bg-canvas p-6 text-center',
    chip,
    title,
    summary,
    tableWrap,
    playAgain,
    dismissButton,
  );

  // The backdrop is click-proof here (matches the Vue original): results are
  // only dismissed via the explicit button.
  const dialog = h(
    'div',
    'animate-enter-fade fixed inset-0 z-50 flex items-center justify-center p-4',
    h('div', 'absolute inset-0 bg-black/40 backdrop-blur-md'),
    card,
  );
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'winner-title');

  function setDismissed(next: boolean): void {
    dialog.classList.toggle('hidden', next);
    reopenButton.classList.toggle('hidden', !next);
  }

  return h('div', '', dialog, reopenButton);
}