import { useYahtzee } from './game/useYahtzee';
import type { CategoryId, GameMode } from './game/types';
import { CATEGORIES } from './game/types';
import { legalValues } from './game/scoring';
import { h } from './components/dom';
import { playerSetup } from './components/playerSetup';
import { turnBanner } from './components/turnBanner';
import { scorecard } from './components/scorecard';
import { valueModal } from './components/valueModal';
import { confirmResetModal } from './components/confirmResetModal';
import { winnerModal } from './components/winnerModal';
import { closeAllTooltips } from './components/tooltip';

/**
 * Yahtzee page (port of YahtzeeView.vue): plain state + render(). The setup
 * screen builds its own persistent inputs; everything else (banner,
 * scorecard, modals) is rebuilt wholesale on every change.
 */
export function mount(root: HTMLElement): void {
  const game = useYahtzee();

  /** Category whose value modal is open (null when closed). */
  let modalCategory: CategoryId | null = null;
  /** "New game" always confirms: current scores would be lost. */
  let confirmReset = false;

  function advanceLabel(): string {
    if (game.mode === 'single' || Math.max(...game.totals()) >= game.target) {
      return 'Finish game';
    }
    return `Start round ${game.round + 2}`;
  }

  function render(): void {
    // Tooltips live in the scorecard subtree: close them before rebuilding.
    closeAllTooltips();
    root.replaceChildren();

    if (game.phase === 'setup') {
      root.append(playerSetup(onStart));
    } else {
      // Hero tile: the product on a white wall — same rhythm as the sudoku page
      const hero = h(
        'section',
        'bg-canvas',
        h(
          'div',
          'mx-auto w-full max-w-[980px] px-4 pb-2 pt-14 text-center sm:px-6 sm:pb-4 sm:pt-20',
          h(
            'h1',
            'text-[34px] font-semibold leading-[1.07] tracking-display text-ink sm:text-[40px] lg:text-[56px]',
            'Yahtzee',
          ),
          h(
            'p',
            'mx-auto mt-3 max-w-2xl text-lg font-normal leading-snug text-ink-muted-48 sm:mt-4 sm:text-[24px] lg:text-[28px]',
            'Pass & play — roll the dice for real, we keep the score.',
          ),
        ),
      );

      // Turn strip + scorecard on the parchment tile
      const currentPlayer = game.currentPlayer();
      const board = h(
        'div',
        'mx-auto mt-6 max-w-3xl',
        scorecard({
          players: game.players,
          currentPlayerIndex: game.currentPlayerIndex(),
          round: game.round,
          locked: game.turnScored,
          onSelect(id) {
            modalCategory = id;
            render();
          },
        }),
      );
      const scorecardSection = h(
        'section',
        'bg-parchment',
        h(
          'div',
          'mx-auto w-full max-w-[980px] px-4 pb-32 pt-10 sm:px-6 sm:pb-24 sm:pt-12',
          turnBanner({
            playerName: currentPlayer?.name ?? '',
            mode: game.mode,
            target: game.target,
            round: game.round + 1,
            turnsInRound: game.turnsInRound,
            playerCount: game.players.length,
            canAdvance: game.canAdvance(),
            advanceLabel: advanceLabel(),
            showMobileBar: game.phase === 'playing',
            onNextPlayer() {
              game.nextPlayer();
              render();
            },
            onNewGame() {
              confirmReset = true;
              render();
            },
          }),
          board,
        ),
      );
      scorecardSection.setAttribute('aria-label', 'Scorecard');

      root.append(hero, scorecardSection);
    }

    const currentPlayer = game.currentPlayer();
    if (game.phase === 'playing' && modalCategory !== null && currentPlayer) {
      const category = CATEGORIES.find((c) => c.id === modalCategory);
      root.append(
        valueModal({
          playerName: currentPlayer.name,
          categoryLabel: category?.label ?? '',
          values: legalValues(modalCategory),
          bonusYahtzeeAvailable: currentPlayer.yahtzeeBonusCount > 0,
          onConfirm(value, bonusYahtzee) {
            game.chooseCategory(modalCategory!, value, bonusYahtzee);
            modalCategory = null;
            render();
          },
          onCancel() {
            modalCategory = null;
            render();
          },
        }),
      );
    }

    if (confirmReset) {
      root.append(
        confirmResetModal({
          onConfirm() {
            confirmReset = false;
            game.reset();
            render();
          },
          onCancel() {
            confirmReset = false;
            render();
          },
        }),
      );
    }

    if (game.phase === 'finished') {
      const totals = game.totals();
      const standings = game.players
        .map((player, i) => ({ name: player.name, total: totals[i] }))
        .sort((a, b) => b.total - a.total);
      root.append(
        winnerModal({
          winners: game.winnerNames,
          standings,
          onRestart() {
            game.reset();
            render();
          },
        }),
      );
    }
  }

  function onStart(names: string[], gameMode: GameMode, targetScore: number): void {
    game.startGame(names, gameMode, targetScore);
    render();
  }

  render();
}

export function unmount(): void {
  closeAllTooltips();
}