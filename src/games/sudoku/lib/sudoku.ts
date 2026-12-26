// Pure Sudoku engine: generation, solving, and conflict detection.
// A board is a flat array of 81 numbers (0 = empty cell), row-major.

export const CELLS = 81;

export type Difficulty = 'easy' | 'medium' | 'hard';

export const DIFFICULTIES: Record<Difficulty, { label: string; clues: number }> = {
  easy: { label: 'Easy', clues: 40 },
  medium: { label: 'Medium', clues: 34 },
  hard: { label: 'Hard', clues: 28 },
};

// --- Precomputed geometry ---------------------------------------------------

const rowOf = (index: number): number => Math.floor(index / 9);
const colOf = (index: number): number => index % 9;
const boxOf = (index: number): number =>
  Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3);

/** The 27 groups (9 rows, 9 columns, 9 boxes) as arrays of cell indexes. */
const GROUPS: number[][] = (() => {
  const groups: number[][] = [];
  for (let r = 0; r < 9; r++) groups.push([...Array(9)].map((_, c) => r * 9 + c));
  for (let c = 0; c < 9; c++) groups.push([...Array(9)].map((_, r) => r * 9 + c));
  for (let b = 0; b < 9; b++) {
    const cells: number[] = [];
    for (let i = 0; i < CELLS; i++) if (boxOf(i) === b) cells.push(i);
    groups.push(cells);
  }
  return groups;
})();

/** The 20 peer cells (same row, column, or 3x3 box) for each cell. */
export const PEERS: number[][] = [...Array(CELLS)].map((_, index) => {
  const peers = new Set<number>();
  for (const group of GROUPS) {
    if (group.includes(index)) {
      for (const other of group) if (other !== index) peers.add(other);
    }
  }
  return [...peers];
});

// --- Helpers ------------------------------------------------------------------

function shuffle<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/** Bitmask of digits (bits 1..9) already used by the peers of `index`. */
function usedMask(board: number[], index: number): number {
  let mask = 0;
  for (const peer of PEERS[index]) mask |= 1 << board[peer];
  return mask;
}

function bitCount(mask: number): number {
  let count = 0;
  while (mask) {
    mask &= mask - 1;
    count++;
  }
  return count;
}

// --- Generation -----------------------------------------------------------------

/**
 * Generate a full, valid, randomized solution board via backtracking.
 * Returns a new array of 81 numbers.
 */
export function generateSolution(): number[] {
  const board = new Array<number>(CELLS).fill(0);

  const fill = (): boolean => {
    const index = board.indexOf(0);
    if (index === -1) return true; // board complete
    for (const digit of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
      if ((usedMask(board, index) & (1 << digit)) === 0) {
        board[index] = digit;
        if (fill()) return true;
        board[index] = 0;
      }
    }
    return false;
  };

  fill();
  return board;
}

/**
 * Count how many solutions `board` has, stopping early once `limit` is
 * reached (pass limit = 2 to prove uniqueness). Returns 0..limit.
 */
export function countSolutions(board: number[], limit = 2): number {
  return explore(board.slice(), limit);
}

function explore(board: number[], remaining: number): number {
  if (remaining <= 0) return 0;

  // Pick the empty cell with the fewest candidates (MRV heuristic).
  let best = -1;
  let bestMask = 0;
  let bestCount = 10;
  for (let i = 0; i < CELLS; i++) {
    if (board[i] !== 0) continue;
    const mask = ~usedMask(board, i) & 0b1111111110; // candidates 1..9
    const count = bitCount(mask);
    if (count === 0) return 0; // dead end
    if (count < bestCount) {
      bestCount = count;
      best = i;
      bestMask = mask;
      if (count === 1) break;
    }
  }

  if (best === -1) return 1; // no empty cells left: a complete solution

  let found = 0;
  for (let digit = 1; digit <= 9; digit++) {
    if ((bestMask & (1 << digit)) === 0) continue;
    board[best] = digit;
    found += explore(board, remaining - found);
    board[best] = 0;
    if (found >= remaining) break;
  }
  return found;
}

/**
 * Generate a puzzle with a unique solution for the given difficulty.
 * Cells are removed in random order, each only while the puzzle keeps
 * exactly one solution, until the clue target is reached.
 * Returns { puzzle, solution }.
 */
export function generatePuzzle(
  difficulty: Difficulty = 'easy',
): { puzzle: number[]; solution: number[] } {
  const target = DIFFICULTIES[difficulty]?.clues ?? DIFFICULTIES.easy.clues;
  const solution = generateSolution();
  const puzzle = solution.slice();
  let clues = CELLS;

  for (const pos of shuffle([...Array(CELLS).keys()])) {
    if (clues <= target) break;
    const saved = puzzle[pos];
    puzzle[pos] = 0;
    if (countSolutions(puzzle, 2) !== 1) {
      puzzle[pos] = saved; // removal broke uniqueness — put the clue back
    } else {
      clues--;
    }
  }

  return { puzzle, solution };
}

// --- Conflict detection ---------------------------------------------------------

/**
 * Return a Set of cell indexes whose digit duplicates another digit in the
 * same row, column, or 3x3 box. Only filled cells can conflict.
 */
export function findConflicts(board: number[]): Set<number> {
  const conflicts = new Set<number>();
  for (const group of GROUPS) {
    const byDigit = new Map<number, number[]>();
    for (const index of group) {
      const digit = board[index];
      if (digit === 0) continue;
      if (!byDigit.has(digit)) byDigit.set(digit, []);
      byDigit.get(digit)!.push(index);
    }
    for (const indexes of byDigit.values()) {
      if (indexes.length > 1) for (const index of indexes) conflicts.add(index);
    }
  }
  return conflicts;
}