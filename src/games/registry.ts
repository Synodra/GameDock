import type { PageModule } from '../router';
import { YAHTZEE_ICON } from './yahtzee/icons';

export interface GameEntry {
  id: string;
  name: string;
  tagline: string;
  path: string;
  /** Inline SVG glyph for the hub card (stroke/pips use currentColor, sized
   *  via the embedded `size-6` class). */
  icon: string;
  /** Lazy page loader — Vite splits each game into its own chunk. */
  loader: () => Promise<PageModule>;
}

export const GAMES: GameEntry[] = [
  {
    id: 'sudoku',
    name: 'Sudoku',
    tagline: 'Classic 9×9 logic puzzle.',
    path: '/sudoku',
    icon: '<svg class="size-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
    loader: () => import('./sudoku/SudokuView'),
  },
  {
    id: 'yahtzee',
    name: 'Yahtzee',
    tagline: 'The classic dice game.',
    path: '/yahtzee',
    icon: YAHTZEE_ICON,
    loader: () => import('./yahtzee/YahtzeeView'),
  },
];