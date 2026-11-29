"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type WindowLayer = "normal" | "alwaysOnTop";

/**
 * A retro draggable application window. Mouse and touch drag on the title
 * bar; position is viewport-clamped. The window is a plain positioned div,
 * so it never escapes the desktop area.
 */
export function OsWindow({
  title,
  icon,
  onClose,
  onFocus,
  initial,
  children,
  width = 520,
  layer = "normal",
}: {
  title: string;
  icon?: ReactNode;
  onClose?: () => void;
  onFocus?: () => void;
  /** Initial position; further drags are free. */
  initial: { x: number; y: number };
  children: ReactNode;
  width?: number;
  layer?: WindowLayer;
}) {
  const [pos, setPos] = useState(initial);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("button")) return;
      e.preventDefault();
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: pos.x,
        originY: pos.y,
      };
      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
      onFocus?.();
    },
    [pos, onFocus],
  );

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const maxX = Math.max(0, window.innerWidth - 160);
    const maxY = Math.max(0, window.innerHeight - 80);
    setPos({
      x: Math.min(Math.max(drag.originX + e.clientX - drag.startX, -width + 120), maxX),
      y: Math.min(Math.max(drag.originY + e.clientY - drag.startY, 0), maxY),
    });
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) dragRef.current = null;
  }, []);

  return (
    <section
      className={`os-window${layer === "alwaysOnTop" ? " os-window--top" : ""}`}
      style={{ left: pos.x, top: pos.y, width: `min(${width}px, calc(100vw - 12px))` }}
      role="dialog"
      aria-label={title}
    >
      <div
        className="os-window-bar"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <span className="os-window-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="os-window-title">{title}</span>
        {onClose && (
          <button type="button" className="os-window-btn" onClick={onClose} aria-label={`Close ${title}`}>
            ×
          </button>
        )}
      </div>
      <div className="os-window-body">{children}</div>
    </section>
  );
}

/**
 * Compact save toast with a floppy animation. Auto-dismisses; the timer is
 * cleaned up on unmount and whenever a new toast replaces the old one.
 */
export function SaveToast({ message }: { message: string }) {
  useEffect(() => {
    const t = window.setTimeout(() => {
      const el = document.getElementById("os-save-toast");
      if (el) el.remove();
    }, 2600);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <output id="os-save-toast" className="os-toast" aria-live="polite">
      <svg
        className="os-toast-floppy"
        viewBox="0 0 12 12"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <rect x="1" y="1" width="10" height="9" fill="var(--amber-phosphor)" />
        <rect x="3" y="2" width="6" height="3" fill="#0a0a08" />
        <rect x="4" y="2" width="1" height="2" fill="var(--amber-phosphor)" />
        <rect x="3" y="6" width="6" height="4" fill="#0a0a08" />
      </svg>
      {message}
    </output>
  );
}
