"use client";

/*
 * Plain anchors are deliberate on this page: they cause a full page load,
 * work without JavaScript, and the Home link must always be a real <a href="/">.
 */
/* eslint-disable @next/next/no-html-link-for-pages */

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CommandPrompt, type OutputLine } from "./CommandPrompt";
import { FileExplorer, type ExplorerEntry } from "./FileExplorer";
import { FileReader } from "./FileReader";
import { HelpOverlay } from "./HelpOverlay";
import { TerminalWindow } from "./TerminalWindow";
import {
  INITIAL_PUZZLE_STATE,
  isLocked,
  runCommand,
  visibleFiles,
  type PuzzleState,
} from "@/lib/commands";
import { LAST_COMMAND, PROMPT, type FileName } from "@/lib/files";
import { recoverRoute, type MatchType } from "@/lib/recovery";

const MAX_OUTPUT_LINES = 300;

const MATCH_LABEL: Record<MatchType, string> = {
  exact: "EXACT MATCH",
  alias: "KNOWN OLD ADDRESS",
  similarity: "CLOSE SPELLING",
  fallback: "NO CLUE, HOME IS SAFE",
};

function confidenceBar(confidence: number): string {
  const filled = Math.round(confidence * 10);
  return `[${"#".repeat(filled)}${"-".repeat(10 - filled)}] ${Math.round(confidence * 100)}%`;
}

export function AfterhoursTerminal({ serverPathname }: { serverPathname?: string }) {
  // The server passes the real requested path (see proxy.ts) so it is in the
  // initial HTML. usePathname() is the fallback if that header is ever absent.
  const clientPathname = usePathname();
  const pathname = serverPathname ?? clientPathname;
  const router = useRouter();
  const recovery = useMemo(() => recoverRoute(pathname ?? "/"), [pathname]);

  const [puzzle, setPuzzle] = useState<PuzzleState>(INITIAL_PUZZLE_STATE);
  const [selected, setSelected] = useState(0);
  const [openName, setOpenName] = useState<FileName | null>(null);
  const [output, setOutput] = useState<OutputLine[]>([]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [promptOpen, setPromptOpen] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);
  const [status, setStatus] = useState("READY. SELECT A FILE.");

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

  const reset = useCallback(() => {
    setPuzzle(INITIAL_PUZZLE_STATE);
    setSelected(0);
    setOpenName(null);
    setOutput([]);
    setInput("");
    setHistory([]);
    setPromptOpen(true);
    setHelpOpen(false);
    setStatus("SYSTEM RESET. REDIRECT.TXT IS LOCKED AGAIN.");
  }, []);

  // Global keyboard controls. Typing in the command box is never intercepted,
  // apart from Escape and F1, which do not type anything.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "F1") {
        e.preventDefault();
        setHelpOpen((open) => !open);
        return;
      }

      if (e.key === "Escape") {
        if (helpOpen) {
          e.preventDefault();
          setHelpOpen(false);
        } else if (openName) {
          e.preventDefault();
          closeReader();
        } else if (typing) {
          target?.blur();
        }
        return;
      }

      if (typing || helpOpen) return;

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
          if (target?.closest("button, a, summary")) return;
          e.preventDefault();
          openAt(safeSelected);
          break;
        case "h":
        case "H":
          e.preventDefault();
          router.push("/");
          break;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [helpOpen, openName, safeSelected, entries, openAt, closeReader, router]);

  return (
    <TerminalWindow title="AFTERHOURS — CREATIVE WORKSPACE RECOVERY v1.04">
      <nav className="ah-menubar" aria-label="Recovery utility controls">
        <button type="button" className="ah-menu-btn" onClick={() => setHelpOpen(true)}>
          [ HELP ]
        </button>
        <button
          type="button"
          className="ah-menu-btn"
          onClick={closeReader}
          disabled={!openName}
        >
          [ BACK ]
        </button>
        <button type="button" className="ah-menu-btn" onClick={reset}>
          [ RESET ]
        </button>
        <a className="ah-menu-btn" href="/">
          [ HOME ]
        </a>
      </nav>

      <section className="ah-notice" aria-labelledby="ah-headline">
        <p className="ah-errline" aria-hidden="true">
          ERR 404 ░▒▓ PATH NOT IN ALLOCATION TABLE
        </p>
        <h1 id="ah-headline" className="ah-headline">
          THIS PAGE WAS MOVED. NOBODY FINISHED THE NOTE.
        </h1>
        <p className="ah-explain">
          You asked for <code className="ah-requested">{recovery.requestedPath}</code>. It
          isn&apos;t on this disk any more. Morrow Studio&apos;s old site was reorganised in
          December 2003, and the person who did it didn&apos;t finish the forwarding table.
        </p>

        <p className="ah-guess">
          BEST GUESS:{" "}
          <a href={recovery.suggestedPath} className="ah-guess-link">
            {recovery.suggestedPath}
          </a>
        </p>
        <p className="ah-match">
          <span>MATCH: {MATCH_LABEL[recovery.matchType]}</span>
          <span aria-label={`Confidence ${Math.round(recovery.confidence * 100)} percent`}>
            CONFIDENCE {confidenceBar(recovery.confidence)}
          </span>
        </p>

        <p className="ah-home-wrap">
          <a className="ah-home" href="/">
            [ RETURN TO MAIN DIRECTORY ]
          </a>
        </p>
        <noscript>
          <p className="ah-dim">
            JavaScript is off, so the directory below is look-only. The links above still work.
          </p>
        </noscript>
      </section>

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

      <footer className="ah-statusbar">
        <p className="ah-status" role="status" aria-live="polite">
          {status}
        </p>
        <p className="ah-hint">F1 HELP · ESC BACK · H HOME</p>
      </footer>

      {helpOpen && <HelpOverlay onClose={() => setHelpOpen(false)} />}
    </TerminalWindow>
  );
}
