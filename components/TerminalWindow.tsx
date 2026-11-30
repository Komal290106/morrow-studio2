import type { ReactNode } from "react";

/**
 * The CRT monitor: bezel, curved screen, scanlines and the inverse-video
 * title bar. Purely presentational. When the recovery is complete the
 * title bar, status bar and power LED turn from amber to green; the brief
 * "stabilising" flicker plays only when it has just happened.
 */
export function TerminalWindow({
  title,
  restored = false,
  celebrating = false,
  children,
}: {
  title: string;
  restored?: boolean;
  celebrating?: boolean;
  children: ReactNode;
}) {
  return (
    <main className="ah-room">
      <div className="ah-monitor" data-restored={restored} data-celebrating={celebrating}>
        <div className="ah-screen">
          <div className="ah-titlebar">
            <span>{title}</span>
            <span className="ah-titlebar-dots" aria-hidden="true">
              ░▒▓
            </span>
          </div>
          {children}
          <div className="ah-sweep" aria-hidden="true" />
        </div>
        <div className="ah-chin" aria-hidden="true">
          <span className="ah-chin-label">MORROW·VIEW 14&Prime;</span>
          <span className="ah-chin-slot" />
          <span className="ah-chin-led" />
        </div>
      </div>
    </main>
  );
}
