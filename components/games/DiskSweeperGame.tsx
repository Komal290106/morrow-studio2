"use client";

import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import {
  MINES,
  SIZE,
  minesLeft,
  newState,
  reveal,
  toggleFlag,
  type Cell,
  type SweeperState,
} from "@/lib/disk-sweeper";
import { GameFrame, type GameProps } from "./GameFrame";

const LOSE_LINES = [
  "FATAL ERROR: SECTOR WAS NOT A SECTOR. IT WAS A MISTAKE.",
  "ABORT, RETRY, FAIL? FAIL. (RETRY IS RIGHT THERE.)",
  "THAT SECTOR HAD BEEN CORRUPT SINCE 1997. NOBODY TOLD YOU.",
  "THE DISK SAYS OUCH. THE DISK IS FINE. TRY AGAIN.",
  "GENERAL PROTECTION FAULT. THE KETTLE IS ALSO OFF.",
  "DISK READ ERROR. IT WAS NOT YOUR FAULT. IT WAS A BIT YOUR FAULT.",
];

const WIN_TEXT = [
  "DISK SCAN COMPLETE.",
  "",
  "CORRUPTED SECTORS ISOLATED.",
  "DATA INTEGRITY RESTORED.",
  "",
  "RECOVERY TASK 02: COMPLETE",
];

type CellView = "hidden" | "flag" | "open" | "mine" | "boom" | "wrong";

function viewOf(cell: Cell, index: number, state: SweeperState): CellView {
  const over = state.status === "won" || state.status === "lost";
  if (over) {
    if (cell.mine) return state.exploded === index ? "boom" : "mine";
    if (cell.flagged) return "wrong";
    return "open";
  }
  if (cell.flagged) return "flag";
  return cell.revealed ? "open" : "hidden";
}

function glyph(cell: Cell, view: CellView): string {
  switch (view) {
    case "flag":
      return "!";
    case "mine":
    case "boom":
      return "*";
    case "wrong":
      return "x";
    case "open":
      return cell.adj > 0 ? String(cell.adj) : "";
    default:
      return "";
  }
}

function labelOf(cell: Cell, view: CellView, index: number): string {
  const where = `Row ${Math.floor(index / SIZE) + 1}, column ${(index % SIZE) + 1}`;
  switch (view) {
    case "hidden":
      return `${where}, unscanned`;
    case "flag":
      return `${where}, flagged as corrupted`;
    case "mine":
      return `${where}, corrupted sector${cell.flagged ? ", correctly flagged" : ""}`;
    case "boom":
      return `${where}, corrupted sector, the one you scanned`;
    case "wrong":
      return `${where}, wrongly flagged: this sector was safe`;
    default:
      return `${where}, safe, ${cell.adj} corrupted neighbours`;
  }
}

export function DiskSweeperGame({ completed, onComplete, onExit }: GameProps) {
  const [state, setState] = useState<SweeperState>(newState);
  const [flagMode, setFlagMode] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const cellRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const over = state.status === "won" || state.status === "lost";

  const apply = (next: SweeperState) => {
    if (next === state) return;
    setState(next);
    if (next.status === "won" && state.status !== "won") onComplete();
  };

  const probe = (i: number) => apply(reveal(state, i));
  const flag = (i: number) => apply(toggleFlag(state, i));

  const restart = () => {
    setState(newState());
    setFlagMode(false);
  };

  const moveFocus = (i: number) => {
    setFocusIndex(i);
    cellRefs.current[i]?.focus();
  };

  const onCellKey = (e: KeyboardEvent, i: number) => {
    const row = Math.floor(i / SIZE);
    const col = i % SIZE;
    switch (e.key) {
      case "ArrowUp":
        e.preventDefault();
        if (row > 0) moveFocus(i - SIZE);
        break;
      case "ArrowDown":
        e.preventDefault();
        if (row < SIZE - 1) moveFocus(i + SIZE);
        break;
      case "ArrowLeft":
        e.preventDefault();
        if (col > 0) moveFocus(i - 1);
        break;
      case "ArrowRight":
        e.preventDefault();
        if (col < SIZE - 1) moveFocus(i + 1);
        break;
      case "f":
      case "F":
        e.preventDefault();
        flag(i);
        break;
    }
  };

  const onContext = (e: MouseEvent, i: number) => {
    e.preventDefault();
    flag(i);
  };

  let announce = "SCAN ANY SECTOR TO BEGIN. THE FIRST SCAN IS ALWAYS SAFE.";
  if (state.status === "playing") {
    announce = `${minesLeft(state.cells)} CORRUPTED SECTORS STILL UNFLAGGED.`;
  } else if (state.status === "won") {
    announce = WIN_TEXT.join(" ");
  } else if (state.status === "lost") {
    announce = LOSE_LINES[(state.exploded ?? 0) % LOSE_LINES.length];
  }

  return (
    <GameFrame
      exe="DISK_SWEEPER.EXE"
      title="DISK SWEEPER"
      taskNumber="02"
      completed={completed}
      objective={`Find the ${MINES} corrupted sectors. Scan every safe one, or flag exactly the corrupted ones. Do not scan a corrupted one.`}
      progressLabel={`CORRUPTED SECTORS LEFT: ${String(Math.max(minesLeft(state.cells), 0)).padStart(2, "0")} · MODE: ${flagMode ? "FLAG" : "SCAN"}`}
      announce={announce}
      onRestart={restart}
      onExit={onExit}
    >
      <div className="ah-sweep-tools">
        <button
          type="button"
          className="ah-key"
          aria-pressed={flagMode}
          onClick={() => setFlagMode((m) => !m)}
          disabled={over}
        >
          {flagMode ? "[ FLAG MODE: ON ]" : "[ FLAG MODE: OFF ]"}
        </button>
        <span className="ah-dim">
          Right-click, or the F key, also flags. In FLAG mode a tap flags.
        </span>
      </div>

      <div
        className="ah-sweep-grid"
        role="group"
        aria-label={`Disk surface, ${SIZE} by ${SIZE} sectors`}
        style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}
      >
        {state.cells.map((cell, i) => {
          const view = viewOf(cell, i, state);
          return (
            <button
              key={i}
              type="button"
              ref={(el) => {
                cellRefs.current[i] = el;
              }}
              className="ah-cell"
              data-view={view}
              data-adj={view === "open" ? cell.adj : undefined}
              tabIndex={i === focusIndex ? 0 : -1}
              aria-label={labelOf(cell, view, i)}
              disabled={over}
              onFocus={() => setFocusIndex(i)}
              onClick={() => (flagMode ? flag(i) : probe(i))}
              onContextMenu={(e) => onContext(e, i)}
              onKeyDown={(e) => onCellKey(e, i)}
            >
              <span aria-hidden="true">{glyph(cell, view)}</span>
            </button>
          );
        })}
      </div>
      <p className="ah-dim ah-legend2">! = flag · * = corrupted · x = wrong flag · digits = corrupted neighbours</p>

      {state.status === "won" && (
        <div className="ah-result ah-result--win" role="group" aria-label="Result">
          {WIN_TEXT.map((line, i) => (
            <p key={i}>{line === "" ? "\u00a0" : line}</p>
          ))}
        </div>
      )}
      {state.status === "lost" && (
        <div className="ah-result ah-result--lose" role="group" aria-label="Result">
          <p>{LOSE_LINES[(state.exploded ?? 0) % LOSE_LINES.length]}</p>
          <p>
            <button type="button" className="ah-key ah-key--hot" onClick={restart}>
              [ RETRY ]
            </button>
          </p>
        </div>
      )}
    </GameFrame>
  );
}
