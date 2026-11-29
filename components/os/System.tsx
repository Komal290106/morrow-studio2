"use client";

import { useEffect, useState } from "react";
import { FloppyIcon } from "./PixelIcons";

/**
 * Boot sequence, inactivity screensaver, and modal system dialog.
 * All presentational; the shell decides when to mount them.
 */

const BOOT_LINES = [
  "MORROW SYSTEMS BIOS v2.1a",
  "640K BASE MEMORY ... OK",
  "CRT PHOSPHOR WARM-UP ... OK",
  "MOUSE ... NOT FOUND (USING TABLE)",
  "C:\\> MIRROR C:\\MORROW /S",
  "RECOVERY SET 03/03 CRITICAL",
  "LAST OPERATOR: WEBMASTER, 08 DEC 2003 21:47",
  "C:\\> AFTERHOURS.EXE",
];

export function BootSequence({ onDone }: { onDone: () => void }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown >= BOOT_LINES.length) {
      const t = window.setTimeout(onDone, 650);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setShown((s) => s + 1), 260);
    return () => window.clearTimeout(t);
  }, [shown, onDone]);

  // Skippable: any key or click jumps to the desktop.
  useEffect(() => {
    const skip = () => onDone();
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [onDone]);

  return (
    <div className="os-boot" aria-label="Boot sequence, press any key to skip">
      {BOOT_LINES.slice(0, shown).map((line, i) => (
        <p key={i} className={i === BOOT_LINES.length - 1 ? "os-boot-cursor" : ""}>
          {line}
        </p>
      ))}
      <p className="os-boot-skip ah-dim">PRESS ANY KEY TO SKIP</p>
    </div>
  );
}

/** Dim starfield screensaver after 90s idle; any input dismisses it. */
export function Screensaver({ onDismiss }: { onDismiss: () => void }) {
  const [seed] = useState(() => Math.floor(Math.random() * 1000));
  useEffect(() => {
    const dismiss = () => onDismiss();
    window.addEventListener("keydown", dismiss);
    window.addEventListener("pointerdown", dismiss);
    window.addEventListener("mousemove", dismiss);
    return () => {
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("mousemove", dismiss);
    };
  }, [onDismiss]);

  const stars = Array.from({ length: 40 }, (_, i) => {
    const x = ((seed * (i + 7) * 37) % 100) + ((i * 13) % 7);
    const y = ((seed * (i + 3) * 53) % 90) + ((i * 29) % 11);
    return { x: x % 100, y: y % 100, i };
  });

  return (
    <div className="os-screensaver" role="presentation">
      {stars.map(({ x, y, i }) => (
        <span
          key={i}
          className="os-star"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 10) * 0.3}s` }}
        />
      ))}
      <p className="os-screensaver-text">MORROW OS 93</p>
      <p className="os-screensaver-sub ah-dim">PRESS ANY KEY</p>
    </div>
  );
}

export type DialogKind = "error" | "info" | "success";

/** Small modal system dialog in the OS chrome. */
export function SystemDialog({
  kind,
  title,
  message,
  detail,
  actions,
}: {
  kind: DialogKind;
  title: string;
  message: string;
  detail?: string;
  actions: Array<{ label: string; onClick: () => void; primary?: boolean }>;
}) {
  return (
    <div className="os-dialog-backdrop" role="presentation">
      <div
        className={`os-dialog os-dialog--${kind}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="os-dialog-title"
      >
        <div className="os-dialog-bar">{title}</div>
        <div className="os-dialog-body">
          <p className="os-dialog-msg">{message}</p>
          {detail && <p className="os-dialog-detail ah-dim">{detail}</p>}
          <div className="os-dialog-actions">
            {actions.map((a) => (
              <button
                key={a.label}
                type="button"
                className={`os-btn${a.primary ? " os-btn--primary" : ""}`}
                onClick={a.onClick}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Small inline "saving to floppy" indicator, used by the shell after wins. */
export function FloppySave({ label }: { label: string }) {
  return (
    <span className="os-floppy-save" role="status" aria-live="polite">
      <FloppyIcon className="os-floppy-spin" />
      {label}
    </span>
  );
}
