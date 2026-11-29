"use client";

/*
 * The Morrow OS 93 desktop: pixel wallpaper, draggable windows, taskbar,
 * screensaver and the three recovery games as desktop programs. It still
 * lives on the 404 page; TerminalWindow keeps the CRT bezel and scanlines.
 */

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { TerminalWindow } from "./TerminalWindow";
import { HelpOverlay, EmergencyExitConfirm } from "./HelpOverlay";
import { FileSortGame } from "./games/FileSortGame";
import { DiskSweeperGame } from "./games/DiskSweeperGame";
import { TypeRacerGame } from "./games/TypeRacerGame";
import { useRecoveryProgress } from "./use-recovery-progress";
import { OsWindow, SaveToast } from "./os/OsWindow";
import { Taskbar, type StartTarget } from "./os/Taskbar";
import {
  BootSequence,
  Screensaver,
  SystemDialog,
  type DialogKind,
} from "./os/System";
import {
  DesktopIcon,
  MyComputerWindow,
  RecycleBinWindow,
  StoryFileList,
  type DesktopItem,
} from "./os/DesktopContents";
import { DESKTOP_ICONS } from "./os/PixelIcons";
import { allComplete, countComplete } from "@/lib/recovery-progress";
import type { GameId } from "./games/RecoveryDesk";

const GAME_TITLES: Record<GameId, string> = {
  fileSort: "FILE_SORT.EXE — Migration Helper",
  diskSweeper: "DISK_SWEEPER.EXE — Sector Repair",
  typeRacer: "TYPE_RACER.EXE — Command Input",
};

type ProgramId = "computer" | "games" | "bin" | "webmaster" | GameId;

const GAME_ICON: Record<GameId, "game"> = {
  fileSort: "game",
  diskSweeper: "game",
  typeRacer: "game",
};

export function AfterhoursTerminal({ serverPathname }: { serverPathname?: string }) {
  const clientPathname = usePathname();
  const pathname = serverPathname ?? clientPathname;
  const requested = useMemo(() => {
    const raw = pathname ?? "/";
    return raw.length > 120 ? raw.slice(0, 120) + "…" : raw;
  }, [pathname]);

  const { progress, complete } = useRecoveryProgress();
  const [booted, setBooted] = useState(false);
  const [windows, setWindows] = useState<ProgramId[]>([]);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<"none" | "help" | "exit">("none");
  const [dialog, setDialog] = useState<{
    kind: DialogKind;
    title: string;
    message: string;
    detail?: string;
  } | null>(null);
  const [savedFlash, setSavedFlash] = useState<string | null>(null);
  const [saver, setSaver] = useState(false);
  const idleRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  const finished = allComplete(progress);
  const doneCount = countComplete(progress);

  // Screensaver: 90s of inactivity, only after boot and when idle resets.
  useEffect(() => {
    if (!booted) return;
    const reset = () => {
      setSaver(false);
      if (idleRef.current !== null) window.clearTimeout(idleRef.current);
      idleRef.current = window.setTimeout(() => setSaver(true), 90_000);
    };
    reset();
    window.addEventListener("keydown", reset);
    window.addEventListener("pointerdown", reset);
    window.addEventListener("mousemove", reset);
    return () => {
      if (idleRef.current !== null) window.clearTimeout(idleRef.current);
      window.removeEventListener("keydown", reset);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("mousemove", reset);
    };
  }, [booted]);

  // One-time "system restored" fanfare once all three games are done.
  useEffect(() => {
    if (!finished || completedRef.current) return;
    completedRef.current = true;
    setDialog({
      kind: "success",
      title: "RECOVERY COMPLETE",
      message:
        "All three tasks are finished. The directory has been restored and the WEBMASTER folder is unlocked.",
      detail: "A shortcut has been added to your desktop.",
    });
    setSavedFlash("PROGRESS SAVED");
  }, [finished]);

  const openProgram = useCallback((id: ProgramId) => {
    setWindows((w) => (w.includes(id) ? w : [...w, id]));
  }, []);

  const closeProgram = useCallback((id: ProgramId) => {
    setWindows((w) => w.filter((x) => x !== id));
  }, []);

  const handleOpen = useCallback(
    (item: DesktopItem) => {
      if (item.action === "locked") {
        setDialog({
          kind: "error",
          title: "ACCESS DENIED",
          message: "WEBMASTER is locked.",
          detail: "Complete the three recovery tasks to unlock this folder.",
        });
        return;
      }
      if (item.action === "open" || item.action === "bin" || item.action === "story") {
        openProgram(item.id as ProgramId);
        return;
      }
      openProgram(item.id as ProgramId);
    },
    [openProgram],
  );

  const startOpen = useCallback(
    (target: StartTarget) => openProgram(target as ProgramId),
    [openProgram],
  );

  // Global shortcuts. Never intercepted while typing in a field.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F1") {
        e.preventDefault();
        setOverlay((o) => (o === "help" ? "none" : "help"));
        return;
      }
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

      if (typing || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "Escape") {
        e.preventDefault();
        if (overlay === "help") setOverlay("none");
        else if (dialog) setDialog(null);
        else if (windows.length > 0) closeProgram(windows[windows.length - 1]);
        return;
      }

      if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        setOverlay("help");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [overlay, dialog, windows, closeProgram]);

  const items: DesktopItem[] = useMemo(
    () => [
      { id: "computer", label: "My Computer", icon: "computer", action: "open" },
      { id: "games", label: "Games", icon: "folder", action: "open" },
      {
        id: "webmaster",
        label: "WEBMASTER",
        icon: finished ? "folder" : "folderLocked",
        action: finished ? "story" : "locked",
      },
      { id: "bin", label: "Recycle Bin", icon: "bin", action: "bin" },
    ],
    [finished],
  );

  const gameComplete = (id: GameId) => {
    complete(id);
    setSavedFlash("PROGRESS SAVED TO DISK");
  };

  const gameNodes: Record<GameId, ReactElement> = {
    fileSort: <FileSortGame onComplete={() => gameComplete("fileSort")} />,
    diskSweeper: <DiskSweeperGame onComplete={() => gameComplete("diskSweeper")} />,
    typeRacer: <TypeRacerGame onComplete={() => gameComplete("typeRacer")} />,
  };

  return (
    <TerminalWindow title="MORROW OS 93 — TERMINAL 04-C">
      {!booted && <BootSequence onDone={() => setBooted(true)} />}

      {booted && (
        <div className="os-desktop">
          <p className="os-errline" aria-live="polite">
            ERR 404 — {requested} IS NOT IN THE ALLOCATION TABLE.{" "}
            {doneCount}/3 RECOVERY TASKS COMPLETE.
          </p>

          <div className="os-icons" role="list" aria-label="Desktop icons">
            {items.map((item) => (
              <div role="listitem" key={item.id}>
                <DesktopIcon
                  item={item}
                  selected={selectedIcon === item.id}
                  onSelect={() => setSelectedIcon(item.id)}
                  onOpen={handleOpen}
                />
              </div>
            ))}
          </div>

          {windows.includes("computer") && (
            <OsWindow
              title="My Computer"
              icon={<DESKTOP_ICONS.computer className="os-bar-art" />}
              initial={{ x: 40, y: 30 }}
              width={430}
              onClose={() => closeProgram("computer")}
            >
              <MyComputerWindow />
            </OsWindow>
          )}

          {windows.includes("games") && (
            <OsWindow
              title="C:\MORROW\GAMES\"
              icon={<DESKTOP_ICONS.folder className="os-bar-art" />}
              initial={{ x: 90, y: 60 }}
              width={560}
              onClose={() => closeProgram("games")}
            >
              <div className="os-gamegrid">
                {(Object.keys(GAME_TITLES) as GameId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="os-desk-icon"
                    onDoubleClick={() => openProgram(id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        openProgram(id);
                      }
                    }}
                    aria-label={`Open ${GAME_TITLES[id]}${progress[id] ? " (completed)" : ""}`}
                  >
                    {(() => {
                      const Icon = DESKTOP_ICONS[GAME_ICON[id]];
                      return <Icon className="os-desk-icon-art" />;
                    })()}
                    <span className="os-desk-icon-label">{GAME_TITLES[id].split(" — ")[0]}</span>
                    <span className="os-desk-icon-meta">
                      {progress[id] ? "COMPLETE" : "NOT RUN"}
                    </span>
                  </button>
                ))}
              </div>
              <p className="ah-dim">
                Double-click an icon (or focus it and press Enter). Progress: {doneCount}/3.
              </p>
            </OsWindow>
          )}

          {windows.includes("bin") && (
            <OsWindow
              title="Recycle Bin"
              icon={<DESKTOP_ICONS.bin className="os-bar-art" />}
              initial={{ x: 140, y: 90 }}
              width={420}
              onClose={() => closeProgram("bin")}
            >
              <RecycleBinWindow />
            </OsWindow>
          )}

          {windows.includes("webmaster") && (
            <OsWindow
              title="WEBMASTER"
              icon={<DESKTOP_ICONS.folder className="os-bar-art" />}
              initial={{ x: 60, y: 40 }}
              width={480}
              onClose={() => closeProgram("webmaster")}
            >
              <StoryFileList unlocked={finished} />
            </OsWindow>
          )}

          {(Object.keys(GAME_TITLES) as GameId[]).map((id) =>
            windows.includes(id) ? (
              <OsWindow
                key={id}
                title={GAME_TITLES[id]}
                icon={<DESKTOP_ICONS.game className="os-bar-art" />}
                initial={{
                  x: 120 + (id.length % 3) * 40,
                  y: 50 + id.length * 6,
                }}
                width={620}
                onClose={() => closeProgram(id)}
              >
                {gameNodes[id]}
              </OsWindow>
            ) : null,
          )}

          <Taskbar
            onOpen={startOpen}
            onHelp={() => setOverlay("help")}
            openPrograms={windows.map((w) =>
              GAME_TITLES[w as GameId]?.split(" — ")[0] ?? w.toUpperCase(),
            )}
            activeProgram={null}
            onSelectProgram={(id) => openProgram(id.toLowerCase() as ProgramId)}
          />
        </div>
      )}

      {savedFlash && (
        <SaveToast message={savedFlash} />
      )}

      {overlay === "help" && (
        <HelpOverlay
          onClose={() => setOverlay("none")}
          onEmergencyExit={() => setOverlay("exit")}
        />
      )}
      {overlay === "exit" && (
        <EmergencyExitConfirm onCancel={() => setOverlay("none")} />
      )}
      {dialog && (
        <SystemDialog
          kind={dialog.kind}
          title={dialog.title}
          message={dialog.message}
          detail={dialog.detail}
          actions={[
            { label: "OK", onClick: () => setDialog(null), primary: true },
          ]}
        />
      )}
      {saver && booted && <Screensaver onDismiss={() => setSaver(false)} />}
    </TerminalWindow>
  );
}
