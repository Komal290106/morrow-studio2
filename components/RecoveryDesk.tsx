"use client";

/* A plain anchor on purpose: a real page load back to the studio. */
/* eslint-disable @next/next/no-html-link-for-pages */

import { RecoveryProgress } from "./RecoveryProgress";
import { TASKS, type Progress, type TaskId } from "@/lib/recovery-progress";

function formatBytes(n: number): string {
  return n.toLocaleString("en-US");
}

/** The hub: progress, the C:\MORROW\GAMES\ directory, and the exit. */
export function RecoveryDesk({
  progress,
  count,
  allComplete,
  celebrating,
  onOpenGame,
}: {
  progress: Progress;
  count: number;
  allComplete: boolean;
  celebrating: boolean;
  onOpenGame: (id: TaskId) => void;
}) {
  return (
    <section className="ah-desk" aria-labelledby="ah-desk-heading" data-celebrating={celebrating}>
      <div className="ah-desk-head">
        <h1 id="ah-desk-heading" className="ah-desk-title" tabIndex={-1}>
          RECOVERY DESK
        </h1>
        <p className="ah-dim">
          MIGRATION STATUS: {allComplete ? "COMPLETED BY YOU" : "LEFT UNFINISHED"} · LAST OPERATOR
          SESSION: 08 DEC 2003 — 21:47 · SYSTEM CLOCK: STOPPED
        </p>
      </div>

      <div className="ah-desk-grid">
        <RecoveryProgress progress={progress} count={count} />

        <section className="ah-panel" aria-labelledby="ah-games-heading">
          <h2 id="ah-games-heading" className="ah-bar">
            DIRECTORY
          </h2>
          <p className="ah-path-line">C:\MORROW\GAMES\</p>
          <ul className="ah-games">
            {TASKS.map((task) => {
              const done = progress[task.id];
              return (
                <li key={task.id}>
                  <button
                    type="button"
                    className="ah-game-row"
                    data-done={done}
                    onClick={() => onOpenGame(task.id)}
                  >
                    <span className="ah-game-line">
                      <span aria-hidden="true">[{done ? "✓" : " "}]</span>
                      <span className="ah-name">{task.exe}</span>
                      <span className="ah-meta" aria-hidden="true">
                        {formatBytes(task.size)} {task.date}
                      </span>
                    </span>
                    <span className="ah-game-desc">
                      TASK {task.number}: {task.label}. {task.blurb}
                      <span className="sr-only">{done ? " Completed." : " Not completed yet."}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="ah-legend">
            {TASKS.length} file(s) · [✓] completed · open any file to play
          </p>
        </section>
      </div>

      <section
        className="ah-panel ah-exit"
        data-unlocked={allComplete}
        aria-labelledby="ah-exit-heading"
      >
        <h2 id="ah-exit-heading" className="ah-bar">
          MAIN DIRECTORY ACCESS: {allComplete ? "RESTORED" : "SEALED"}
        </h2>
        <div className="ah-exit-body">
          {allComplete ? (
            <>
              <p className="ah-exit-text">
                ALL RECOVERY TASKS COMPLETE.
                <br />
                <br />
                THE DIRECTORY HAS BEEN RESTORED.
                <br />
                <br />
                THE PREVIOUS WEBMASTER WOULD HAVE BEEN VERY PLEASED.
                <br />
                <br />
                MAIN DIRECTORY ACCESS RESTORED.
              </p>
              <a className="ah-home ah-restore" href="/">
                [ RESTORE MAIN DIRECTORY ]
              </a>
            </>
          ) : (
            <>
              <p>
                {count} / {TASKS.length} TASKS COMPLETE. FINISH ALL {TASKS.length} TO UNLOCK THE
                EXIT.
              </p>
              <button type="button" className="ah-home ah-home--locked" disabled>
                [ RESTORE MAIN DIRECTORY ] — LOCKED
              </button>
            </>
          )}
        </div>
      </section>
    </section>
  );
}
