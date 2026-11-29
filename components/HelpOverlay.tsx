"use client";

import { useEffect, useRef } from "react";

const KEYS: Array<[string, string]> = [
  ["F1", "open or close this help"],
  ["H", "open this help"],
  ["ESC", "return to the recovery desk"],
  ["CTRL + SHIFT + H", "emergency exit to the main directory"],
];

const GAMES: Array<[string, string]> = [
  ["FILE_SORT.EXE", "sort six lost files into the new folders"],
  ["DISK_SWEEPER.EXE", "isolate five corrupted sectors on a 6x6 disk"],
  ["TYPE_RACER.EXE", "type eight words in 45 seconds, 80% accuracy"],
];

/**
 * Modal help screen (F1 / H). Also carries the visible emergency exit.
 * Focus moves in on open and returns on close; Tab is trapped while open.
 */
export function HelpOverlay({
  onClose,
  onEmergencyExit,
}: {
  onClose: () => void;
  onEmergencyExit: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      "button, a[href]",
    );
    if (!focusable || focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="ah-overlay" onKeyDown={trapTab}>
      <div
        ref={dialogRef}
        className="ah-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ah-help-title"
      >
        <h2 id="ah-help-title" className="ah-bar ah-bar--split">
          <span>HELP</span>
          <button type="button" className="ah-bar-btn" onClick={onClose} aria-label="Close help">
            [ CLOSE ]
          </button>
        </h2>
        <div className="ah-dialog-body">
          <h3 className="ah-sub">KEYS</h3>
          <dl className="ah-deflist">
            {KEYS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <h3 className="ah-sub">THE RECOVERY TASKS</h3>
          <dl className="ah-deflist">
            {GAMES.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p>
            Complete all three from the recovery desk (C:\MORROW\GAMES\) to
            restore the main directory. Progress is saved on this machine, so
            you can leave and come back.
          </p>

          <h3 className="ah-sub">EMERGENCY EXIT</h3>
          <p>
            If you need to leave right now, this goes straight to the main
            directory. Your progress is kept. Recovery does not have to be
            finished today.
          </p>
          <p>
            <button type="button" className="ah-btn" onClick={onEmergencyExit}>
              [ EMERGENCY EXIT TO MAIN DIRECTORY ]
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Confirmation dialog for the emergency exit. Explains what leaving means,
 * then navigates to "/" without erasing saved progress.
 */
export function EmergencyExitConfirm({
  onCancel,
}: {
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  return (
    <div className="ah-overlay">
      <div
        className="ah-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="ah-exit-title"
      >
        <h2 id="ah-exit-title" className="ah-bar">
          EMERGENCY EXIT
        </h2>
        <div className="ah-dialog-body">
          <p>
            Recovery is not complete. If you leave now, the tasks you have
            already finished stay saved on this machine, but the directory
            itself stays broken.
          </p>
          <p className="ah-dim">
            You can come back later and pick up where you left off.
          </p>
          <div className="game-actions">
            <button
              type="button"
              className="ah-btn"
              ref={cancelRef}
              onClick={onCancel}
            >
              [ STAY AND KEEP RECOVERING ]
            </button>
            {/* Plain anchor: a real full-page load that works without JS. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="ah-btn" href="/">
              [ LEAVE TO MAIN DIRECTORY ]
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
