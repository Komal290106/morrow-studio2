"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BootScreen } from "./BootScreen";
import { CommandPrompt, type OutputLine } from "./CommandPrompt";
import { EmergencyExitDialog } from "./EmergencyExitDialog";
import { FileExplorer, type ExplorerEntry } from "./FileExplorer";
import { FileReader } from "./FileReader";
import { DiskSweeperGame } from "./games/DiskSweeperGame";
import { FileSorterGame } from "./games/FileSorterGame";
import { TypeRacerGame } from "./games/TypeRacerGame";
import { HelpOverlay } from "./HelpOverlay";
import { RecoveryDesk } from "./RecoveryDesk";
import { RecoveryProvider, useRecovery } from "./RecoveryProvider";
import { TerminalWindow } from "./TerminalWindow";
import {
  INITIAL_PUZZLE_STATE,
  isLocked,
  runCommand,
  visibleFiles,
  type PuzzleState,
} from "@/lib/commands";
import { LAST_COMMAND, PROMPT, type FileName } from "@/lib/files";
import { recoverRoute } from "@/lib/recovery";
import { TASKS, type TaskId } from "@/lib/recovery-progress";

const MAX_OUTPUT_LINES = 300;
const CELEBRATE_MS = 2600;

type View = "boot" | "desk";

/**
 * Entry point used by app/not-found.tsx. The boot screen (requested URL,
 * headline, story) is part of the server-rendered HTML, so the response is
 * a real HTTP 404 with real content. Everything interactive starts here.
 */
export function AfterhoursTerminal({ serverPathname }: { serverPathname?: string }) {
  return (
    <RecoveryProvider>
      <Terminal serverPathname={serverPathname} />
    </RecoveryProvider>
  );
}

function Terminal({ serverPathname }: { serverPathname?: string }) {
  // The server passes the real requested path (see proxy.ts) so it is in the
  // initial HTML. usePathname() is the fallback if that header is ever absent.
  const clientPathname = usePathname();
  const pathname = serverPathname ?? clientPathname;
  const recovery = useMemo(() => recoverRoute(pathname ?? "/"), [pathname]);
  const { progress, count, total, allComplete, complete, reset } = useRecovery();

  const [view, setView] = useState<View>("boot");
  const [activeGame, setActiveGame] = useState<TaskId | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const [puzzle, setPuzzle] = useState<PuzzleState>(INITIAL_PUZZLE_STATE);
  const [selected, setSelected] = useState(0);
  const [openName, setOpenName] = useState<FileName | null>(null);
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [promptOpen, setPromptOpen] = useState(true);
  const [status, setStatus] = useState("READY. OPEN THE RECOVERY DESK.");

  const lineId = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const readerRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const entries: ExplorerEntry[] = useMemo(
    () =>
      visibleFiles(puzzle).map((file) => ({
        file,
        locked: isLocked(file, puzzle),
      })),
    [puzzle],
  );

  const safeSelected = Math.min(selected, entries.length - 1);
  const openEntry = entries.find((e) => e.file.name === openName) ?? null;

  // ---- recovery desk and games -------------------------------------------

  const openDesk = useCallback(() => {
    setView("desk");
    setActiveGame(null);
    setStatus("RECOVERY DESK OPEN. 3 TASKS LISTED.");
  }, []);

  const backToDesk = useCallback(() => {
    setActiveGame(null);
    setOpenName(null);
    setStatus("RETURNED TO THE RECOVERY DESK.");
  }, []);

  const openGame = useCallback((id: TaskId) => {
    setActiveGame(id);
    const task = TASKS.find((t) => t.id === id);
    setStatus(`OPENED ${task?.exe ?? "GAME"}.`);
  }, []);

  const handleComplete = useCallback(
    (id: TaskId) => {
      const result = complete(id);
      const task = TASKS.find((t) => t.id === id);
      if (result.allDone && result.newlyDone) {
        setCelebrating(true);
        setStatus("ALL RECOVERY TASKS COMPLETE. MAIN DIRECTORY ACCESS RESTORED.");
      } else if (result.newlyDone) {
        setStatus(`RECOVERY TASK ${task?.number ?? ""}: COMPLETE.`);
      }
    },
    [complete],
  );

  // The "CRT stabilises" moment lasts a couple of seconds, then clears itself.
  useEffect(() => {
    if (!celebrating) return;
    const id = window.setTimeout(() => setCelebrating(false), CELEBRATE_MS);
    return () => window.clearTimeout(id);
  }, [celebrating]);

  // Move focus to the new screen's heading when the desk or a game opens,
  // so keyboard and screen-reader users land in the right place.
  useEffect(() => {
    if (view !== "desk") return;
    const heading = document.getElementById(activeGame ? "ah-game-heading" : "ah-desk-heading");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: false });
  }, [view, activeGame]);

  const resetProgress = useCallback(() => {
    reset();
    setActiveGame(null);
    setCelebrating(false);
    setHelpOpen(false);
    setStatus("RECOVERY PROGRESS ERASED. THE MAIN DIRECTORY IS SEALED AGAIN.");
  }, [reset]);

  const startEmergencyExit = useCallback(() => {
    setHelpOpen(false);
    setExitOpen(true);
    setStatus("EMERGENCY EXIT REQUESTED.");
  }, []);

  // ---- file explorer and command prompt (unchanged behaviour) ------------

  const openAt = useCallback(
    (index: number) => {
      const entry = entries[index];
      if (!entry) return;
      setSelected(index);
      setOpenName(entry.file.name);
      setStatus(
        entry.locked
          ? `ACCESS DENIED: ${entry.file.name} IS READ-ONLY.`
          : `OPENED ${entry.file.name}.`,
      );
    },
    [entries],
  );

  const closeReader = useCallback(() => {
    setOpenName(null);
    setStatus("READER CLOSED.");
  }, []);

  // When a file opens, bring the reader into view and move focus to it.
  useEffect(() => {
    if (!openName) return;
    const el = readerRef.current;
    if (!el) return;
    el.scrollIntoView({ block: "nearest" });
    el.focus({ preventScroll: true });
  }, [openName]);

  const append = useCallback((lines: Array<Omit<OutputLine, "id">>) => {
    setOutput((prev) =>
      [...prev, ...lines.map((l) => ({ ...l, id: lineId.current++ }))].slice(-MAX_OUTPUT_LINES),
    );
  }, []);

  const handleCommand = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      setInput("");
      if (trimmed === "") return;

      setHistory((h) => [...h, trimmed].slice(-50));
      const result = runCommand(trimmed, puzzle);

      if (result.clear) {
        setOutput([]);
        setStatus("OUTPUT CLEARED.");
        return;
      }

      append([
        { kind: "echo", text: `${PROMPT} ${trimmed}` },
        ...result.lines.map((text) => ({ kind: "out" as const, text })),
      ]);

      if (result.next) {
        const nextState = { ...puzzle, ...result.next };
        setPuzzle(nextState);

        if (result.next.unlocked && !puzzle.unlocked) {
          setStatus("REDIRECT.TXT UNLOCKED. IT IS READABLE NOW.");
        }
        if (result.next.hiddenRevealed && !puzzle.hiddenRevealed) {
          setStatus("HIDDEN FILE FOUND: .WEBMSTR");
        }
        if (result.focusFile) {
          const idx = visibleFiles(nextState).findIndex((f) => f.name === result.focusFile);
          if (idx >= 0) setSelected(idx);
        }
      }

      if (result.exit) {
        setPromptOpen(false);
        setStatus("COMMAND INTERFACE CLOSED.");
      }
    },
    [puzzle, append],
  );

  const focusInput = useCallback(() => {
    // Wait a tick so the input exists if the prompt was just reopened.
    window.setTimeout(() => {
      const el = inputRef.current;
      if (!el) return;
      el.scrollIntoView({ block: "nearest" });
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }, 0);
  }, []);

  const runLastCommand = useCallback(() => {
    setPromptOpen(true);
    setInput(LAST_COMMAND);
    setStatus("COMMAND READY. FINISH IT AND PRESS ENTER.");
    focusInput();
  }, [focusInput]);

  const reopenPrompt = useCallback(() => {
    setPromptOpen(true);
    setStatus("COMMAND PROMPT OPEN.");
    focusInput();
  }, [focusInput]);

  /** Resets the simulated terminal only. Recovery progress is never touched here. */
  const resetTerminal = useCallback(() => {
    setPuzzle(INITIAL_PUZZLE_STATE);
    setSelected(0);
    setOpenName(null);
    setOutput([]);
    setInput("");
    setHistory([]);
    setPromptOpen(true);
    setStatus("TERMINAL RESET. REDIRECT.TXT IS LOCKED AGAIN. RECOVERY PROGRESS IS UNTOUCHED.");
  }, []);

  // ---- keyboard ------------------------------------------------------------
  // Shortcuts never fire while typing in a box. The only keys that still work
  // there are F1 and Escape, which type nothing.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      // Emergency exit: Ctrl + Shift + H (Cmd + Shift + H on a Mac).
      if (
        (e.ctrlKey || e.metaKey) &&
        e.shiftKey &&
        !e.altKey &&
        (e.code === "KeyH" || e.key.toLowerCase() === "h")
      ) {
        // Works even while typing: the chord types nothing, and an emergency
        // exit that stops working inside the command box is no exit at all.
        e.preventDefault();
        setHelpOpen(false);
        setExitOpen(true);
        setStatus("EMERGENCY EXIT REQUESTED.");
        return;
      }

      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "F1") {
        e.preventDefault();
        if (exitOpen) return;
        setHelpOpen((open) => !open);
        return;
      }

      if (e.key === "Escape") {
        if (exitOpen) {
          e.preventDefault();
          setExitOpen(false);
          setStatus("EMERGENCY EXIT CANCELLED.");
        } else if (helpOpen) {
          e.preventDefault();
          setHelpOpen(false);
        } else if (activeGame) {
          e.preventDefault();
          backToDesk();
        } else if (openName) {
          e.preventDefault();
          closeReader();
        } else if (typing) {
          target?.blur();
        }
        return;
      }

      if (typing || helpOpen || exitOpen) return;

      if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        setHelpOpen(true);
        return;
      }

      // File-explorer keys only apply on the desk, not inside a game.
      if (view !== "desk" || activeGame) return;

      switch (e.key) {
        case "ArrowUp":
        case "ArrowDown": {
          e.preventDefault();
          const delta = e.key === "ArrowUp" ? -1 : 1;
          const next = Math.min(Math.max(safeSelected + delta, 0), entries.length - 1);
          setSelected(next);
          setStatus(`SELECTED ${entries[next].file.name}.`);
          if (target?.closest(".ah-files")) {
            window.requestAnimationFrame(() => {
              listRef.current
                ?.querySelector<HTMLElement>(`[data-file-index="${next}"]`)
                ?.focus();
            });
          }
          break;
        }
        case "Enter":
          // Buttons and links handle Enter themselves.
          if (target?.closest("button, a, summary, [role='button']")) return;
          e.preventDefault();
          openAt(safeSelected);
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    helpOpen,
    exitOpen,
    view,
    activeGame,
    openName,
    safeSelected,
    entries,
    openAt,
    closeReader,
    backToDesk,
  ]);

  const gameProps = (id: TaskId) => ({
    completed: progress[id],
    onComplete: () => handleComplete(id),
    onExit: backToDesk,
  });

  return (
    <TerminalWindow
      title="MORROW SYSTEMS — TERMINAL 04-C — AFTERHOURS RECOVERY v1.04"
      restored={allComplete}
      celebrating={celebrating}
    >
      <nav className="ah-menubar" aria-label="Recovery utility controls">
        <button type="button" className="ah-menu-btn" onClick={() => setHelpOpen(true)}>
          [ HELP ]
        </button>
        <button
          type="button"
          className="ah-menu-btn"
          onClick={view === "desk" ? backToDesk : openDesk}
          disabled={view === "desk" && !activeGame && !openName}
        >
          [ DESK ]
        </button>
        <button type="button" className="ah-menu-btn" onClick={resetTerminal}>
          [ RESET TERMINAL ]
        </button>
      </nav>

      {view === "boot" && (
        <BootScreen
          recovery={recovery}
          unlocked={allComplete}
          count={count}
          total={total}
          onOpenDesk={openDesk}
          onHelp={() => setHelpOpen(true)}
        />
      )}

      {view === "desk" && activeGame === null && (
        <>
          <RecoveryDesk
            progress={progress}
            count={count}
            allComplete={allComplete}
            celebrating={celebrating}
            onOpenGame={openGame}
          />

          <h2 className="ah-section-label">OPERATOR FILES · C:\MORROW\RECOVERY\</h2>
          <div className="ah-grid">
            <FileExplorer
              entries={entries}
              selectedIndex={safeSelected}
              openName={openName}
              onOpen={openAt}
              listRef={listRef}
            />
            <FileReader
              file={openEntry?.file ?? null}
              locked={openEntry?.locked ?? false}
              onClose={closeReader}
              onRunLastCommand={runLastCommand}
              readerRef={readerRef}
            />
          </div>

          <CommandPrompt
            isOpen={promptOpen}
            output={output}
            value={input}
            history={history}
            onChange={setInput}
            onSubmit={handleCommand}
            onReopen={reopenPrompt}
            inputRef={inputRef}
          />
        </>
      )}

      {view === "desk" && activeGame !== null && (
        <div className="ah-game-wrap">
          {activeGame === "file-sorter" && <FileSorterGame {...gameProps("file-sorter")} />}
          {activeGame === "disk-sweeper" && <DiskSweeperGame {...gameProps("disk-sweeper")} />}
          {activeGame === "type-racer" && <TypeRacerGame {...gameProps("type-racer")} />}
        </div>
      )}

      <footer className="ah-statusbar">
        <p className="ah-status" role="status" aria-live="polite">
          {status}
        </p>
        <p className="ah-hint">F1 HELP · ESC DESK · {count}/{total} TASKS</p>
      </footer>

      {helpOpen && (
        <HelpOverlay
          count={count}
          total={total}
          onClose={() => setHelpOpen(false)}
          onEmergencyExit={startEmergencyExit}
          onResetProgress={resetProgress}
        />
      )}
      {exitOpen && (
        <EmergencyExitDialog
          complete={allComplete}
          onCancel={() => {
            setExitOpen(false);
            setStatus("EMERGENCY EXIT CANCELLED.");
          }}
        />
      )}
    </TerminalWindow>
  );
}