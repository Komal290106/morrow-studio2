import type { ReactNode } from "react";

/** Props every recovery game receives from the desk. */
export interface GameProps {
  /** This task was completed earlier (it stays completed whatever happens now). */
  completed: boolean;
  /** Call once, at the moment the player wins. */
  onComplete: () => void;
  /** Back to the recovery desk. Progress is untouched. */
  onExit: () => void;
}

/**
 * The shared window around every game: title bar, objective, a live
 * region for results, and the restart / return controls.
 */
export function GameFrame({
  exe,
  title,
  taskNumber,
  completed,
  objective,
  progressLabel,
  announce,
  onRestart,
  restartLabel = "[ RESTART ]",
  onExit,
  children,
}: {
  exe: string;
  title: string;
  taskNumber: string;
  completed: boolean;
  objective: string;
  progressLabel: string;
  announce: string;
  onRestart: () => void;
  restartLabel?: string;
  onExit: () => void;
  children: ReactNode;
}) {
  return (
    <section className="ah-panel ah-game" aria-labelledby="ah-game-heading">
      <h1 id="ah-game-heading" className="ah-bar ah-bar--split">
        <span>
          C:\MORROW\GAMES\{exe}
        </span>
        <span className="ah-game-task">TASK {taskNumber}</span>
      </h1>

      <div className="ah-game-body">
        <p className="ah-game-title">{title}</p>
        {completed && (
          <p className="ah-done-tag">
            [✓] TASK {taskNumber} IS COMPLETE. REPLAYS ARE JUST FOR FUN; IT STAYS COMPLETE.
          </p>
        )}
        <p className="ah-objective">
          <span className="ah-dim">OBJECTIVE:</span> {objective}
        </p>
        <p className="ah-readout">{progressLabel}</p>

        {children}

        <p className="ah-announce" role="status" aria-live="polite">
          {announce}
        </p>

        <div className="ah-actions ah-actions--game">
          <button type="button" className="ah-key" onClick={onRestart}>
            {restartLabel}
          </button>
          <button type="button" className="ah-key ah-key--hot" onClick={onExit}>
            [ RETURN TO DESK ]
          </button>
        </div>
        <p className="ah-dim ah-game-hint">ESC returns to the desk · F1 help</p>
      </div>
    </section>
  );
}
