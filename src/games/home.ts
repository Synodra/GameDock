import { GAMES } from './registry';

/** Hub page: hero + one card per game (store-utility-card grammar, DESIGN.md). */
export function renderHome(root: HTMLElement): void {
  root.innerHTML = `
    <!-- Hero: display headline on the white wall, same rhythm as the game pages -->
    <section class="bg-canvas">
      <div
        class="mx-auto w-full max-w-[980px] px-4 pb-4 pt-14 text-center sm:px-6 sm:pb-8 sm:pt-24"
      >
        <h1
          class="text-[40px] font-semibold leading-[1.07] tracking-display text-ink sm:text-[56px]"
        >
          GameDock
        </h1>
        <p
          class="mx-auto mt-3 max-w-2xl text-lg font-normal leading-snug text-ink-muted-48 sm:mt-4 sm:text-[24px] lg:text-[28px]"
        >
          A home for classic games. Pick one and play, right in your browser.
        </p>
      </div>
    </section>

    <!-- Game cards: store-utility-card grammar — white, 1px hairline, rounded-lg,
         no shadow. One row per game; the catalog grows downward. -->
    <section class="bg-parchment" aria-label="Games">
      <div class="mx-auto w-full max-w-3xl px-4 pb-20 pt-10 sm:px-6 sm:pb-28 sm:pt-16">
        <ul class="grid grid-cols-1 gap-4">
          ${GAMES.map(
            (game) => `
          <li>
            <a
              href="${game.path}"
              class="flex items-center gap-5 rounded-lg border border-hairline bg-canvas p-6 transition-colors hover:border-black/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
            >
              <span
                class="flex size-12 shrink-0 items-center justify-center rounded-sm bg-parchment text-ink"
              >
                ${game.icon}
              </span>
              <span class="min-w-0 flex-1">
                <span class="block text-[17px] font-semibold leading-snug text-ink">
                  ${game.name}
                </span>
                <span class="mt-0.5 block text-[15px] leading-snug text-ink-muted-48">
                  ${game.tagline}
                </span>
              </span>
              <span
                class="flex shrink-0 items-center gap-1 text-[17px] font-normal text-primary"
              >
                Play
                <svg
                  class="size-3.5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </span>
            </a>
          </li>`,
          ).join('')}
        </ul>
      </div>
    </section>
  `;
}