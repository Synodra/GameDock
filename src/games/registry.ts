import type { Component } from 'vue';
import SudokuIcon from './sudoku/SudokuIcon.vue';
import YahtzeeIcon from './yahtzee/YahtzeeIcon.vue';

/**
 * The game manifest. Adding a game = create `src/games/<name>/` and append an
 * entry here; the hub card and the route are picked up automatically.
 */
export interface GameEntry {
  /** Unique id, also used as the route name. */
  id: string;
  /** Display name. */
  name: string;
  /** One-line tagline shown on the hub card. */
  tagline: string;
  /** Route path, e.g. '/sudoku'. */
  path: string;
  /** Small pictogram shown on the hub card. */
  icon: Component;
  /** Lazy-loaded game view (code-split chunk). */
  loader: () => Promise<{ default: Component }>;
}

export const GAMES: GameEntry[] = [
  {
    id: 'sudoku',
    name: 'Sudoku',
    tagline: 'The classic 9×9 number puzzle, elegantly solved.',
    path: '/sudoku',
    icon: SudokuIcon,
    loader: () => import('./sudoku/SudokuView.vue'),
  },
  {
    id: 'yahtzee',
    name: 'Yahtzee',
    tagline: 'Pass & play dice scoring — we keep the score.',
    path: '/yahtzee',
    icon: YahtzeeIcon,
    loader: () => import('./yahtzee/YahtzeeView.vue'),
  },
];