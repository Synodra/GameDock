import { GAMES } from '../games/registry';

const LINK_CLASSES =
  'text-xs tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus';

/** Global nav: ultra-thin black bar pinned to the top of every page
 *  (DESIGN.md {component.global-nav}). */
export function renderNav(root: HTMLElement): void {
  root.innerHTML = `
    <header class="sticky top-0 z-40 bg-surface-black">
      <div class="mx-auto flex h-11 w-full max-w-[1440px] items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          class="flex items-center gap-2 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
          aria-label="GameDock home"
        >
          <svg class="size-[18px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="3" y="3" width="8" height="8" rx="2" />
            <rect x="13" y="3" width="8" height="8" rx="2" />
            <rect x="3" y="13" width="8" height="8" rx="2" />
            <rect x="13" y="13" width="8" height="8" rx="2" />
          </svg>
          <span class="text-xs font-semibold tracking-[-0.01em]">GameDock</span>
        </a>
        <nav class="flex items-center gap-5" aria-label="Games">
          ${GAMES.map(
            (game) =>
              `<a href="${game.path}" data-nav-path="${game.path}" class="${LINK_CLASSES} text-white/70">${game.name}</a>`,
          ).join('\n          ')}
        </nav>
      </div>
    </header>
  `;
}

/** Highlight the link of the game being played (white vs. 70% white). */
export function updateActiveNav(path: string): void {
  const links = document.querySelectorAll<HTMLAnchorElement>('nav[aria-label="Games"] a[data-nav-path]');
  for (const link of links) {
    const active = link.dataset.navPath === path;
    link.classList.toggle('text-white', active);
    link.classList.toggle('text-white/70', !active);
  }
}