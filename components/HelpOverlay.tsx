"use client";

import { useEffect, useRef } from "react";

const KEYS: Array<[string, string]> = [
  ["UP / DOWN", "previous / next file"],
  ["ENTER", "open the selected file"],
  ["ESC", "close the reader or this screen"],
  ["F1", "open or close this help"],
  ["H", "go to the main directory (Home)"],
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

/** Modal help screen (F1). Focus moves in on open and returns on close. */
export function HelpOverlay({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  // Keep Tab inside the dialog while it is open.
  const trapTab = (e: React.KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button, a[href]");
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

          <h3 className="ah-sub">COMMANDS</h3>
          <dl className="ah-deflist">
            {COMMANDS.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <h3 className="ah-sub">HOW THIS WORKS</h3>
          <p>
            Open the files and read them in order. One of them ends in the
            middle of a command. Finish it. You never have to solve anything
            to leave.
          </p>
          <p>
            {/* Plain anchor on purpose: a full page load that works without JavaScript. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="ah-home ah-home--small" href="/">
              [ RETURN TO MAIN DIRECTORY ]
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
