"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { GameProps } from "./game-props";

/**
 * DISK_SWEEPER.EXE — 6x6 grid, 5 corrupted sectors. Minesweeper-style:
 * reveal safe cells, flag suspects, first reveal is always safe.
 */

const SIZE = 6;
const CORRUPTED = 5;

interface Cell {
  corrupted: boolean;
  revealed: boolean;
  flagged: boolean;
  adjacent: number;
}

type Phase = "playing" | "won" | "lost";

function emptyGrid(): Cell[] {
  return Array.from({ length: SIZE * SIZE }, () => ({
    corrupted: false,
    revealed: false,
    flagged: false,
    adjacent: 0,
  }));
}

function neighbours(index: number): number[] {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) out.push(r * SIZE + c);
    }
  }
  return out;
}

/** Places corruption avoiding `safe` and its neighbours, then counts adjacency. */
function seedGrid(safe: number): Cell[] {
  const grid = emptyGrid();
  const banned = new Set([safe, ...neighbours(safe)]);
  let placed = 0;
  while (placed < CORRUPTED) {
    const i = Math.floor(Math.random() * SIZE * SIZE);
    if (grid[i].corrupted || banned.has(i)) continue;
    grid[i].corrupted = true;
    placed++;
  }
  for (let i = 0; i < grid.length; i++) {
    grid[i].adjacent = neighbours(i).filter((n) => grid[n].corrupted).length;
  }
  return grid;
}

function revealCascade(grid: Cell[], start: number): Cell[] {
  const next = grid.map((c) => ({ ...c }));
  const stack = [start];
  while (stack.length > 0) {
    const i = stack.pop() as number;
    const cell = next[i];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (cell.adjacent === 0 && !cell.corrupted) {
      for (const n of neighbours(i)) {
        if (!next[n].revealed && !next[n].flagged) stack.push(n);
      }
    }
  }
  return next;
}

const COUNT_GLYPHS = ["·", "1", "2", "3", "4", "5", "6", "7", "8"];

export function DiskSweeperGame({ onComplete }: GameProps) {
  const [grid, setGrid] = useState<Cell[]>(emptyGrid);
  const [phase, setPhase] = useState<Phase>("playing");
  const [flagMode, setFlagMode] = useState(false);
  const [started, setStarted] = useState(false);

  const flaggedCount = useMemo(
    () => grid.filter((c) => c.flagged).length,
    [grid],
  );
  const safeCells = SIZE * SIZE - CORRUPTED;
  const revealedSafe = useMemo(
    () => grid.filter((c) => c.revealed && !c.corrupted).length,
    [grid],
  );

  const reset = useCallback(() => {
    setGrid(emptyGrid());
    setPhase("playing");
    setFlagMode(false);
    setStarted(false);
  }, []);

  const reveal = useCallback(
    (index: number) => {
      if (phase !== "playing") return;
      const cell = grid[index];
      if (cell.revealed) return;

      // First reveal of a fresh board is always safe: seed around the pick.
      let working = grid;
      if (!started) {
        working = seedGrid(index);
        setStarted(true);
      }

      if (cell.flagged) return;

      if (working[index].corrupted) {
        setGrid(
          working.map((c) =>
            c.corrupted ? { ...c, revealed: true } : c,
          ),
        );
        setPhase("lost");
        return;
      }

      const next = revealCascade(working, index);
      setGrid(next);
      const revealedSafeAfter = next.filter(
        (c) => c.revealed && !c.corrupted,
      ).length;
      if (revealedSafeAfter === safeCells) setPhase("won");
    },
    [phase, grid, started, safeCells],
  );

  const toggleFlag = useCallback(
    (index: number) => {
      if (phase !== "playing") return;
      setGrid((prev) =>
        prev.map((c, i) =>
          i === index && !c.revealed ? { ...c, flagged: !c.flagged } : c,
        ),
      );
    },
    [phase],
  );

  const activate = useCallback(
    (index: number) => {
      if (flagMode) toggleFlag(index);
      else reveal(index);
    },
    [flagMode, toggleFlag, reveal],
  );

  useEffect(() => {
    if (phase === "won") onComplete();
  }, [phase, onComplete]);

  const status =
    phase === "won"
      ? "DISK SCAN COMPLETE. CORRUPTED SECTORS ISOLATED. DATA INTEGRITY RESTORED."
      : phase === "lost"
        ? "CORRUPTED SECTOR EXPOSED. SCAN FAILED. THE DISK REMAINS UNHARMED."
        : `SAFE SECTORS READ ${revealedSafe}/${safeCells} · FLAGS ${flaggedCount}/${CORRUPTED}`;

  return (
    <div className="game-body">
      <p className="game-instructions">
        This disk has {CORRUPTED} corrupted sectors among {SIZE * SIZE}. Reveal
        every safe sector; a number tells you how many corrupted neighbours it
        touches. Right-click (or the FLAG toggle) marks a suspect. Your first
        reveal is always safe.
      </p>

      <p
        className={`game-status${phase === "lost" ? " game-error" : ""}`}
        role="status"
        aria-live="polite"
      >
        {status}
      </p>

      <div className="ds-toolbar">
        <button
          type="button"
          className="ah-btn"
          aria-pressed={flagMode}
          onClick={() => setFlagMode((f) => !f)}
        >
          [ FLAG MODE: {flagMode ? "ON" : "OFF"} ]
        </button>
        <button type="button" className="ah-btn" onClick={reset}>
          [ RESTART ]
        </button>
      </div>

      <ul className="ds-grid" role="grid" aria-label="Disk sectors">
        {grid.map((cell, i) => {
          const label = cell.revealed
            ? cell.corrupted
              ? "Corrupted sector"
              : `Safe sector, ${cell.adjacent} corrupted neighbours`
            : cell.flagged
              ? "Flagged sector"
              : "Hidden sector";
          return (
            <li key={i} role="gridcell">
              <button
                type="button"
                className={`ds-cell${cell.revealed ? " is-open" : ""}${
                  cell.corrupted && cell.revealed ? " is-corrupt" : ""
                }${cell.flagged ? " is-flagged" : ""}`}
                onClick={() => activate(i)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  toggleFlag(i);
                }}
                aria-label={`Sector row ${Math.floor(i / SIZE) + 1} column ${(i % SIZE) + 1}: ${label}`}
              >
                {cell.revealed
                  ? cell.corrupted
                    ? "×"
                    : COUNT_GLYPHS[cell.adjacent]
                  : cell.flagged
                    ? "⚑"
                    : ""}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="game-actions">
        {phase !== "playing" && (
          <button type="button" className="ah-btn" onClick={reset}>
            [ NEW SCAN ]
          </button>
        )}
      </div>
    </div>
  );
}
