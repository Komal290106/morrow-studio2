import type { ReactNode } from "react";

/**
 * The CRT monitor: bezel, curved screen, scanlines and the inverse-video
 * title bar. Purely presentational, so it renders fully on the server.
 */
export function TerminalWindow({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="ah-room">
      <div className="ah-monitor">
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
