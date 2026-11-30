/**
 * DISK SWEEPER: a small Minesweeper-style rule set on a 6x6 grid.
 * Pure and immutable. The mines are placed on the first reveal, and never on
 * that cell or its neighbours, so the first click is always safe and opens up.
 */

export const SIZE = 6;
export const MINES = 6;

export interface Cell {
  mine: boolean;
  adj: number;
  revealed: boolean;
  flagged: boolean;
}

export type Status = "ready" | "playing" | "won" | "lost";

export interface SweeperState {
  status: Status;
  cells: Cell[];
  mined: boolean;
  /** Index of the sector the player hit, if they lost. */
  exploded: number | null;
}

export type Rng = () => number;

export function newState(): SweeperState {
  return {
    status: "ready",
    mined: false,
    exploded: null,
    cells: Array.from({ length: SIZE * SIZE }, () => ({
      mine: false,
      adj: 0,
      revealed: false,
      flagged: false,
    })),
  };
}

export function neighborsOf(index: number, size: number = SIZE): number[] {
  const row = Math.floor(index / size);
  const col = index % size;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < size && c >= 0 && c < size) out.push(r * size + c);
    }
  }
  return out;
}

function placeMines(cells: Cell[], safe: number, rng: Rng): Cell[] {
  const blocked = new Set<number>([safe, ...neighborsOf(safe)]);
  const pool: number[] = [];
  for (let i = 0; i < cells.length; i++) if (!blocked.has(i)) pool.push(i);
  // Fisher-Yates, then take the first MINES.
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const mineSet = new Set(pool.slice(0, MINES));
  return cells.map((cell, i) => ({
    ...cell,
    mine: mineSet.has(i),
    adj: neighborsOf(i).filter((n) => mineSet.has(n)).length,
  }));
}

export function flagCount(cells: readonly Cell[]): number {
  return cells.filter((c) => c.flagged).length;
}

export function minesLeft(cells: readonly Cell[]): number {
  return MINES - flagCount(cells);
}

/** Won by clearing every safe sector, or by flagging exactly the corrupted ones. */
export function isWon(cells: readonly Cell[]): boolean {
  if (!cells.some((c) => c.mine)) return false;
  const allSafeOpen = cells.every((c) => c.mine || c.revealed);
  const flagsExact = cells.every((c) => c.mine === c.flagged);
  return allSafeOpen || flagsExact;
}

function revealEverything(cells: Cell[]): Cell[] {
  return cells.map((c) => ({ ...c, revealed: true }));
}

export function reveal(state: SweeperState, index: number, rng: Rng = Math.random): SweeperState {
  if (state.status === "won" || state.status === "lost") return state;
  const start = state.cells[index];
  if (!start || start.revealed || start.flagged) return state;

  let cells = state.mined ? state.cells.map((c) => ({ ...c })) : placeMines(state.cells, index, rng);

  if (cells[index].mine) {
    return { status: "lost", mined: true, exploded: index, cells: revealEverything(cells) };
  }

  const stack = [index];
  while (stack.length > 0) {
    const i = stack.pop() as number;
    const cell = cells[i];
    if (cell.revealed || cell.flagged || cell.mine) continue;
    cell.revealed = true;
    if (cell.adj === 0) stack.push(...neighborsOf(i));
  }

  if (isWon(cells)) {
    cells = revealEverything(cells);
    return { status: "won", mined: true, exploded: null, cells };
  }
  return { status: "playing", mined: true, exploded: null, cells };
}

export function toggleFlag(state: SweeperState, index: number): SweeperState {
  if (state.status === "won" || state.status === "lost") return state;
  const target = state.cells[index];
  if (!target || target.revealed) return state;

  const cells = state.cells.map((c, i) => (i === index ? { ...c, flagged: !c.flagged } : c));
  if (state.mined && isWon(cells)) {
    return { status: "won", mined: true, exploded: null, cells: revealEverything(cells) };
  }
  return { ...state, cells };
}
