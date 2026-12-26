import { h, button } from './dom';

/**
 * "Start a new game?" confirmation (port of ConfirmResetModal.vue): the
 * current scores would be lost, so New game always confirms first.
 */

const CONFIRM_CLASSES =
  'mt-6 w-full rounded-full bg-primary py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const CANCEL_CLASSES =
  'mt-2 w-full rounded-full py-2 text-sm font-normal text-ink-muted-48 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';

export interface ConfirmResetModalOptions {
  onConfirm(): void;
  onCancel(): void;
}

export function confirmResetModal(opts: ConfirmResetModalOptions): HTMLElement {
  const title = h('h2', 'text-xl font-semibold tracking-display text-ink');
  title.id = 'confirm-reset-title';
  title.textContent = 'Start a new game?';

  const confirmButton = button('New game', CONFIRM_CLASSES);
  confirmButton.addEventListener('click', opts.onConfirm);

  const cancelButton = button('Cancel', CANCEL_CLASSES);
  cancelButton.addEventListener('click', opts.onCancel);

  const card = h(
    'div',
    'relative w-full max-w-md rounded-lg bg-canvas p-6',
    title,
    h('p', 'mt-1 text-sm text-ink-muted-48', 'Current scores will be lost.'),
    confirmButton,
    cancelButton,
  );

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
  dialog.setAttribute('aria-labelledby', 'confirm-reset-title');
  return dialog;
}