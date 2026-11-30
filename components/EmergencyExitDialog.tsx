"use client";

/* A plain anchor on purpose: a real page load, and it works even if scripts fail. */
/* eslint-disable @next/next/no-html-link-for-pages */

import { useRef } from "react";
import { useModalFocus } from "./useModalFocus";

/**
 * Confirmation for the emergency exit. Cancel has initial focus, so an
 * accidental Enter never leaves. Leaving never touches saved progress.
 */
export function EmergencyExitDialog({
  complete,
  onCancel,
}: {
  complete: boolean;
  onCancel: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const onKeyDown = useModalFocus(dialogRef, cancelRef);

  return (
    <div className="ah-overlay" onKeyDown={onKeyDown}>
      <div
        ref={dialogRef}
        className="ah-dialog ah-dialog--alert"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="ah-exit-title"
        aria-describedby="ah-exit-body"
      >
        <h2 id="ah-exit-title" className="ah-bar">
          EMERGENCY EXIT REQUESTED.
        </h2>
        <div id="ah-exit-body" className="ah-dialog-body">
          <p>
            {complete
              ? "THE RECOVERY PROCESS IS COMPLETE."
              : "THE RECOVERY PROCESS IS NOT COMPLETE."}
          </p>
          <p>LEAVE THE SYSTEM ANYWAY?</p>
          <p className="ah-dim">Your saved progress is kept either way.</p>
          <div className="ah-actions">
            <a className="ah-key" href="/">
              [ YES, EXIT ]
            </a>
            <button type="button" ref={cancelRef} className="ah-key ah-key--hot" onClick={onCancel}>
              [ CANCEL ]
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
