import { h } from './dom';

/**
 * Click-to-toggle info tooltip (port of InfoTooltip.vue): click-outside,
 * Escape and page scroll all close it, and the tip is placed to the right
 * of the trigger — flipping to the left near the viewport edge. Fixed
 * positioning keeps it out of the scorecard's horizontal scroll container.
 *
 * Open tooltips are tracked module-wide so rebuilding the scorecard (or
 * unmounting the page) can close any that are still open.
 */

/** Worst-case tip width — keep in sync with `max-w-[13rem]` below. */
const TIP_WIDTH = 208;

const TRIGGER_CLASSES =
  'flex items-center gap-1.5 text-left transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const TIP_CLASSES =
  'animate-enter-fade z-50 inline-block w-max max-w-[13rem] rounded-sm bg-ink px-2.5 py-1.5 text-left text-xs font-normal leading-snug text-white';

const INFO_ICON =
  '<svg class="size-3.5 shrink-0 text-ink-muted-48" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>';

const openTips = new Set<() => void>();

export function infoTooltip(label: string, text: string): HTMLElement {
  const root = h('div', 'relative inline-block');
  const trigger = h('button', TRIGGER_CLASSES, label);
  trigger.type = 'button';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.insertAdjacentHTML('beforeend', INFO_ICON);
  root.append(trigger);

  let tip: HTMLElement | null = null;

  function onDocClick(event: MouseEvent): void {
    if (!root.contains(event.target as Node)) close();
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') close();
  }

  function onScroll(): void {
    close();
  }

  function open(): void {
    const rect = trigger.getBoundingClientRect();
    tip = h('span', TIP_CLASSES, text);
    tip.setAttribute('role', 'tooltip');
    tip.style.position = 'fixed';
    tip.style.top = `${rect.top + rect.height / 2}px`;
    tip.style.transform = 'translateY(-50%)';
    if (rect.right + 8 + TIP_WIDTH <= window.innerWidth) {
      tip.style.left = `${rect.right + 8}px`;
    } else {
      tip.style.right = `${window.innerWidth - rect.left + 8}px`;
    }
    root.append(tip);
    trigger.setAttribute('aria-expanded', 'true');
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKeydown);
    // The tip is fixed-positioned: close it when the page scrolls underneath.
    window.addEventListener('scroll', onScroll, true);
    openTips.add(close);
  }

  function close(): void {
    if (tip === null) return;
    tip.remove();
    tip = null;
    trigger.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', onDocClick);
    document.removeEventListener('keydown', onKeydown);
    window.removeEventListener('scroll', onScroll, true);
    openTips.delete(close);
  }

  trigger.addEventListener('click', () => (tip === null ? open() : close()));
  return root;
}

/** Close every open tooltip — called before rebuilding the scorecard or unmounting. */
export function closeAllTooltips(): void {
  for (const close of [...openTips]) close();
}