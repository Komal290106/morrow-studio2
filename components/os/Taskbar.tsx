"use client";

import { useEffect, useRef, useState } from "react";

const MENU_ITEMS = [
  { id: "computer", label: "My Computer" },
  { id: "games", label: "Games" },
  { id: "bin", label: "Recycle Bin" },
] as const;

export type StartTarget = (typeof MENU_ITEMS)[number]["id"];

/**
 * Bottom taskbar: Start menu, indicators for open programs and the stuck
 * system clock (08 DEC 2003, 21:47 — the minute the webmaster left).
 */
export function Taskbar({
  onOpen,
  onHelp,
  openPrograms,
  activeProgram,
  onSelectProgram,
}: {
  onOpen: (target: StartTarget) => void;
  onHelp: () => void;
  openPrograms: string[];
  activeProgram: string | null;
  onSelectProgram: (id: string) => void;
}) {
  const [startOpen, setStartOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!startOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setStartOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [startOpen]);

  return (
    <div className="os-taskbar" ref={rootRef}>
      {startOpen && (
        <div className="os-startmenu" role="menu" aria-label="Start menu">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className="os-startitem"
              onClick={() => {
                onOpen(item.id);
                setStartOpen(false);
              }}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            role="menuitem"
            className="os-startitem"
            onClick={() => {
              onHelp();
              setStartOpen(false);
            }}
          >
            Help
          </button>
        </div>
      )}
      <button
        type="button"
        className="os-start"
        aria-expanded={startOpen}
        onClick={() => setStartOpen((o) => !o)}
      >
        <span aria-hidden="true">◆</span> Start
      </button>
      <div className="os-tasks" aria-label="Open programs">
        {openPrograms.map((id) => (
          <button
            key={id}
            type="button"
            className={`os-task${activeProgram === id ? " is-active" : ""}`}
            onClick={() => onSelectProgram(id)}
          >
            {id}
          </button>
        ))}
      </div>
      <span className="os-clock" aria-label="System clock, stuck at 08 December 2003">
        21:47
      </span>
      <span className="os-date" aria-hidden="true">
        08 DEC 2003
      </span>
    </div>
  );
}
