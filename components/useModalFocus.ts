"use client";

import { useEffect, type KeyboardEvent, type RefObject } from "react";

/**
 * Shared focus handling for the modal dialogs: focus moves in on open,
 * returns to where it was on close, and Tab stays inside the dialog.
 * Returns an onKeyDown handler for the overlay element.
 */
export function useModalFocus(
  dialogRef: RefObject<HTMLElement | null>,
  initialRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    initialRef.current?.focus();
    return () => previous?.focus?.();
  }, [initialRef]);

  return (e: KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      "button:not(:disabled), a[href]",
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
}
