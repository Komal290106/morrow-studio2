"use client";

import { useRef, useState } from "react";
import { useModalFocus } from "./useModalFocus";

const SHORTCUTS: Array<[string, string]> = [
  ["F1", "OPEN HELP"],
  ["H", "OPEN HELP (NOT WHILE TYPING)"],
  ["ESC", "RETURN TO DESK / CLOSE"],
  ["CTRL + SHIFT + H", "EMERGENCY EXIT"],
  ["CMD + SHIFT + H", "EMERGENCY EXIT (MAC)"],
];

const DESK_KEYS: Array<[string, string]> = [
  ["UP / DOWN", "previous / next file"],
  ["ENTER", "open the selected file"],
];

const GAMES: Array<[string, string]> = [
  [
    "01 FILE SORTER",
    "Drag each file onto the folder it belongs in. No dragging? Click or tap a file, then click or tap a folder. A wrong folder just says so; nothing is lost.",
  ],
  [
    "02 DISK SWEEPER",
    "Click a sector to scan it. Numbers count corrupted neighbours. Right-click, or switch to FLAG mode, to mark a suspect. Win by scanning every safe sector, or by flagging exactly the corrupted ones. The first scan is always safe.",
  ],
  [
    "03 TYPE RACER",
    "Press START, then type each word as it appears. Finish 8 words in 45 seconds with at least 80% accuracy. Backspace is free.",
  ],
];

const COMMANDS: Array<[string, string]> = [
  ["HELP", "list commands"],
  ["DIR", "list files"],
  ["DIR /A", "list every file, even hidden ones"],
  ["TYPE [FILE]", "print a readable file"],
  ["ATTRIB -R [FILE]", "clear a read-only flag"],
  ["SCANDISK", "check the disk (it may have an opinion)"],
  ["CLS", "clear the output"],
  ["EXIT", "close the command prompt"],
];

/** Modal help screen. Available everywhere, including during a game. */
export function HelpOverlay({
  count,
  total,
  onClose,
  onEmergencyExit,
  onResetProgress,
}: {
  count: number;
  total: number;
  onClose: () => void;
  onEmergencyExit: () => void;
  onResetProgress: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onKeyDown = useModalFocus(dialogRef, closeRef);
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <div className="ah-overlay" onKeyDown={onKeyDown}>
      <div
        ref={dialogRef}
        className="ah-dialog ah-dialog--help"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ah-help-title"
      >
        <h2 id="ah-help-title" className="ah-bar ah-bar--split">
          <span>MORROW SYSTEM HELP</span>
          <button type="button" className="ah-bar-btn" onClick={onClose} aria-label="Close help">
            [ CLOSE ]
          </button>
        </h2>
        <div className="ah-dialog-body">
          <p>
            WELCOME TO RECOVERY MODE. The previous webmaster left the website migration
            unfinished. Complete the three recovery tasks to restore access to the main
            directory. ({count} of {total} done.)
          </p>

          <h3 className="ah-sub">KEYBOARD SHORTCUTS</h3>
          <dl className="ah-deflist">
            {SHORTCUTS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            {DESK_KEYS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="ah-dim">
            Shortcuts are ignored while you type in a box, except F1 and ESC. Some browsers
            keep CTRL + SHIFT + H for themselves; the button below always works.
          </p>

          <h3 className="ah-sub">AVAILABLE TASKS</h3>
          <dl className="ah-deflist ah-deflist--stack">
            {GAMES.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <h3 className="ah-sub">COMMAND PROMPT</h3>
          <dl className="ah-deflist">
            {COMMANDS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <h3 className="ah-sub">NEED TO LEAVE?</h3>
          <p>
            Use the emergency exit. It asks first, and it never erases your progress.
          </p>
          <div className="ah-actions">
            <button type="button" className="ah-key" onClick={onEmergencyExit}>
              [ EMERGENCY EXIT ]
            </button>
            <button type="button" className="ah-key ah-key--hot" onClick={onClose}>
              [ CLOSE HELP ]
            </button>
          </div>

          <h3 className="ah-sub">RECOVERY SETTINGS</h3>
          {confirmingReset ? (
            <div role="alert" className="ah-warn">
              <p>
                THIS ERASES ALL {total} TASKS ON THIS DEVICE. THE MAIN DIRECTORY WILL SEAL
                AGAIN. ARE YOU SURE?
              </p>
              <div className="ah-actions">
                <button
                  type="button"
                  className="ah-key"
                  onClick={() => {
                    onResetProgress();
                    setConfirmingReset(false);
                  }}
                >
                  [ YES, ERASE PROGRESS ]
                </button>
                <button
                  type="button"
                  className="ah-key ah-key--hot"
                  onClick={() => setConfirmingReset(false)}
                >
                  [ KEEP PROGRESS ]
                </button>
              </div>
            </div>
          ) : (
            <div className="ah-actions">
              <button type="button" className="ah-key" onClick={() => setConfirmingReset(true)}>
                [ RESET RECOVERY PROGRESS ]
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
