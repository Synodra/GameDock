import { GAMES } from './games/registry';
import { renderHome } from './games/home';
import { updateActiveNav } from './components/nav';

/** Contract every lazy page module fulfils. */
export interface PageModule {
  mount(root: HTMLElement): void;
  unmount?(): void;
}

interface Route {
  path: string;
  loader: () => Promise<PageModule>;
}

const routes: Route[] = GAMES.map((game) => ({ path: game.path, loader: game.loader }));

let view: HTMLElement;
let current: PageModule | null = null;
let currentPath = '';

/** Boot the router: render the current URL, then follow history changes. */
export function startRouter(root: HTMLElement): void {
  view = root;
  window.addEventListener('popstate', () => void render());
  document.addEventListener('click', onClick);
  void render();
}

/** Client-side navigation (used by the click interceptor and by pages). */
export function navigate(path: string): void {
  if (window.location.pathname !== path) {
    window.history.pushState(null, '', path);
  }
  void render();
}

/** Intercept clicks on internal links so they navigate without a reload. */
function onClick(event: MouseEvent): void {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!(event.target instanceof Element)) return;
  const anchor = event.target.closest('a');
  if (!anchor) return;
  const href = anchor.getAttribute('href');
  if (!href || !href.startsWith('/') || href.startsWith('//')) return;
  if (anchor.target && anchor.target !== '_self') return;
  if (anchor.hasAttribute('download')) return;
  event.preventDefault();
  navigate(href);
}

async function render(): Promise<void> {
  const path = window.location.pathname;
  // Re-clicking the active link must not remount the page.
  if (path === currentPath && current) return;

  const route = routes.find((r) => r.path === path);

  if (!route) {
    unmountCurrent();
    renderHome(view);
    currentPath = path;
    updateActiveNav(path);
    return;
  }

  const page = await route.loader();
  if (window.location.pathname !== path) return; // a newer navigation won the race

  unmountCurrent();
  view.replaceChildren();
  page.mount(view);
  current = page;
  currentPath = path;
  updateActiveNav(path);
}

function unmountCurrent(): void {
  current?.unmount?.();
  current = null;
}