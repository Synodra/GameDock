import { h, button } from './dom';
import type { GameMode } from '../game/types';
import { CATEGORIES } from '../game/types';

/** Primary CTA pill, shared by the banner (sm+) and the mobile bottom bar. */
const CTA_CLASSES =
  'rounded-full bg-primary px-5 py-2 text-sm font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus disabled:cursor-not-allowed disabled:opacity-40';
const NEW_GAME_CLASSES =
  'rounded-full border-2 border-transparent bg-canvas px-4 py-2 text-sm font-normal text-ink transition-[transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';
const DISABLED_TITLE =
  'Turns switch automatically after each score; use this button to end the round';

export interface TurnBannerOptions {
  playerName: string;
  mode: GameMode;
  target: number;
  /** 1-based round number. */
  round: number;
  /** Turns completed in the current round; the current turn is turnsInRound + 1. */
  turnsInRound: number;
  playerCount: number;
  canAdvance: boolean;
  advanceLabel: string;
  /** Show the mobile bottom bar — only while a game is in progress. */
  showMobileBar: boolean;
  onNextPlayer(): void;
  onNewGame(): void;
}

/** Mode-aware turn info, shared by the banner and the mobile bottom bar. */
function turnInfo(opts: TurnBannerOptions): string {
  if (opts.mode === 'single') {
    const totalTurns = opts.playerCount * CATEGORIES.length;
    return `Round ${opts.round} · turn ${opts.turnsInRound + 1}/${totalTurns}`;
  }
  return `Round ${opts.round} — first to reach ${opts.target} points wins`;
}

function cta(opts: TurnBannerOptions, extraClasses = ''): HTMLButtonElement {
  const ctaButton = button(
    `${opts.canAdvance ? opts.advanceLabel : 'Next player'} →`,
    `${CTA_CLASSES}${extraClasses ? ` ${extraClasses}` : ''}`,
  );
  ctaButton.disabled = !opts.canAdvance;
  if (!opts.canAdvance) ctaButton.title = DISABLED_TITLE;
  ctaButton.addEventListener('click', opts.onNextPlayer);
  return ctaButton;
}

export function turnBanner(opts: TurnBannerOptions): DocumentFragment {
  const fragment = document.createDocumentFragment();
  const info = turnInfo(opts);

  const header = h('header', 'flex flex-wrap items-center justify-between gap-3');
  const heading = h('div');
  heading.append(
    h('h2', 'text-[21px] font-semibold tracking-display text-ink', `${opts.playerName}'s turn`),
    h('p', 'mt-1 text-sm text-ink-muted-48', info),
  );
  const actions = h('div', 'flex items-center gap-2');
  // CTA moves to the mobile bottom bar; New game stays in the banner at
  // all sizes (rarely used, and the confirm dialog fixes mis-taps).
  actions.append(cta(opts, 'hidden sm:inline-block'));
  const newGameBtn = button('New game', NEW_GAME_CLASSES);
  newGameBtn.addEventListener('click', opts.onNewGame);
  actions.append(newGameBtn);
  header.append(heading, actions);
  fragment.append(header);

  if (opts.showMobileBar) {
    // Mobile bottom bar: the primary CTA within thumb reach, above the
    // safe area. Parchment at 80% + blur, hairline edge — no shadow.
    const bar = h(
      'div',
      'fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-parchment/80 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden',
    );
    const inner = h('div', 'flex items-center justify-between gap-3 px-4 py-3');
    const who = h('div', 'min-w-0');
    who.append(
      h('div', 'truncate text-sm font-semibold text-ink', opts.playerName),
      h('div', 'truncate text-xs text-ink-muted-48', info),
    );
    inner.append(who, cta(opts));
    bar.append(inner);
    fragment.append(bar);
  }

  return fragment;
}