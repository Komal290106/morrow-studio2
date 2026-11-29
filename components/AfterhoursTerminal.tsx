"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import { TerminalWindow } from "./TerminalWindow";
import { HelpOverlay, EmergencyExitConfirm } from "./HelpOverlay";
import { RecoveryDesk, type GameId } from "./games/RecoveryDesk";
import { FileSortGame } from "./games/FileSortGame";
import { DiskSweeperGame } from "./games/DiskSweeperGame";
import { TypeRacerGame } from "./games/TypeRacerGame";
import { useRecoveryProgress } from "./use-recovery-progress";

type Screen = "intro" | "desk";
type Overlay = "none" | "help" | "exit";

const GAME_TITLES: Record<GameId, string> = {
  fileSort: "FILE_SORT.EXE — MIGRATION HELPER v0.9b",
  diskSweeper: "DISK_SWEEPER.EXE — SECTOR REPAIR UTILITY",
  typeRacer: "TYPE_RACER.EXE — COMMAND SEQUENCE INPUT",
};

export function AfterhoursTerminal({ serverPathname }: { serverPathname?: string }) {
  const clientPathname = usePathname();
  const pathname = serverPathname ?? clientPathname;
  const requested = useMemo(() => {
    const raw = pathname ?? "/";
    return raw.length > 120 ? raw.slice(0, 120) + "…" : raw;
  }, [pathname]);

  const { progress, complete } = useRecoveryProgress();
  const [screen, setScreen] = useState<Screen>("intro");
  const [openGame, setOpenGame] = useState<GameId | null>(null);
  const [overlay, setOverlay] = useState<Overlay>("none");

  const openDesk = useCallback(() => {
    setOpenGame(null);
    setScreen("desk");
  }, []);

  const openGameById = useCallback((id: GameId) => {
    setOpenGame(id);
  }, []);

  // Global shortcuts. Never intercepted while typing in a field.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F1") {
        e.preventDefault();
        setOverlay((o) => (o === "help" ? "none" : "help"));
        return;
      }
      // Emergency exit: must work everywhere, including while typing.
      if (e.ctrlKey && e.shiftKey && (e.key === "h" || e.key === "H")) {
        e.preventDefault();
        setOverlay("exit");
        return;
      }

      const target = e.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (typing || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        if (overlay === "help") setOverlay("none");
        else if (openGame) setOpenGame(null);
        else setScreen("intro");
        return;
      }

      if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        setOverlay("help");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [overlay, openGame]);

  const gameNodes: Record<GameId, ReactElement> = {
    fileSort: <FileSortGame onComplete={() => complete("fileSort")} />,
    diskSweeper: <DiskSweeperGame onComplete={() => complete("diskSweeper")} />,
    typeRacer: <TypeRacerGame onComplete={() => complete("typeRacer")} />,
  };

  return (
    <TerminalWindow title="MORROW SYSTEMS — TERMINAL 04-C">
      <nav className="ah-menubar" aria-label="Recovery controls">
        <button
          type="button"
          className="ah-menu-btn"
          onClick={() => setOverlay(overlay === "help" ? "none" : "help")}
          aria-expanded={overlay === "help"}
        >
          [ HELP ]
        </button>
        <button
          type="button"
          className="ah-menu-btn"
          onClick={openDesk}
          disabled={!openGame}
        >
          [ RECOVERY DESK ]
        </button>
        <button
          type="button"
          className="ah-menu-btn"
          onClick={() => setOverlay("exit")}
        >
          [ EMERGENCY EXIT ]
        </button>
      </nav>

      {screen === "intro" && (
        <section className="ah-notice" aria-labelledby="ah-headline">
          <p className="ah-errline" aria-hidden="true">
            ERR 404 ░▒▓ PATH NOT IN ALLOCATION TABLE
          </p>
          <h1 id="ah-headline" className="ah-headline">
            SYSTEM RECOVERY INITIALIZED
          </h1>
          <dl className="ah-statuslist">
            <div>
              <dt>OLD WEBSITE:</dt>
              <dd>FOUND</dd>
            </div>
            <div>
              <dt>NEW DIRECTORY:</dt>
              <dd>PARTIALLY RESTORED</dd>
            </div>
            <div>
              <dt>FORWARDING TABLE:</dt>
              <dd>INCOMPLETE</dd>
            </div>
            <div>
              <dt>LAST OPERATOR:</dt>
              <dd>08 DEC 2003</dd>
            </div>
          </dl>

          <p className="ah-explain">
            You asked for <code className="ah-requested">{requested}</code>. It
            isn&apos;t on this disk any more.
          </p>
          <p className="ah-explain ah-warning">
            WARNING: THE PREVIOUS WEBMASTER LEFT BEFORE THE MIGRATION WAS
            COMPLETE. THERE ARE 3 UNFINISHED TASKS. COMPLETE ALL RECOVERY TASKS
            TO RESTORE ACCESS TO THE MAIN DIRECTORY.
          </p>

          <p className="ah-home-wrap">
            <button
              type="button"
              className="ah-home"
              onClick={() => setScreen("desk")}
            >
              [ OPEN RECOVERY DESK ]
            </button>
          </p>
          <noscript>
            <p className="ah-dim">
              JavaScript is off, so the recovery desk cannot run. The main
              directory is always reachable through the emergency exit in the
              menu above.
            </p>
          </noscript>
        </section>
      )}

      {screen === "desk" && !openGame && (
        <RecoveryDesk progress={progress} onOpenGame={openGameById} />
      )}

      {screen === "desk" && openGame && (
        <section className="ah-game" aria-label={GAME_TITLES[openGame]}>
          <h2 className="ah-bar ah-bar--split">
            <span>{GAME_TITLES[openGame]}</span>
            <button type="button" className="ah-bar-btn" onClick={openDesk}>
              [ RETURN TO DESK ]
            </button>
          </h2>
          {gameNodes[openGame]}
        </section>
      )}

      <footer className="ah-statusbar">
        <p className="ah-hint">F1 HELP · ESC BACK · CTRL+SHIFT+H EMERGENCY EXIT</p>
        <p className="ah-status" role="status" aria-live="polite">
          {openGame
            ? "TASK IN PROGRESS"
            : `${(["fileSort", "diskSweeper", "typeRacer"] as const).filter((id) => progress[id]).length} / 3 RECOVERY TASKS COMPLETE`}
        </p>
      </footer>

      {overlay === "help" && (
        <HelpOverlay
          onClose={() => setOverlay("none")}
          onEmergencyExit={() => setOverlay("exit")}
        />
      )}
      {overlay === "exit" && (
        <EmergencyExitConfirm onCancel={() => setOverlay("none")} />
      )}
    </TerminalWindow>
  );
}
