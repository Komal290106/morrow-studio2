"use client";

import Link from "next/link";
import { useMemo } from "react";
import { allComplete, countComplete, GAME_IDS, type RecoveryProgress } from "@/lib/recovery-progress";

const GAME_META = {
  fileSort: { exe: "FILE_SORT.EXE", label: "FILE SORTER", blurb: "SIX LOST FILES NEED THEIR NEW FOLDERS." },
  diskSweeper: { exe: "DISK_SWEEPER.EXE", label: "DISK SWEEPER", blurb: "FIVE CORRUPTED SECTORS TO ISOLATE." },
  typeRacer: { exe: "TYPE_RACER.EXE", label: "TYPE RACER", blurb: "EIGHT WORDS. FORTY-FIVE SECONDS." },
} as const;

export type GameId = keyof typeof GAME_META;

/**
 * The retro desktop: C:\MORROW\RECOVERY\ showing the games directory and
 * recovery progress across all three tasks.
 */
export function RecoveryDesk({
  progress,
  onOpenGame,
}: {
  progress: RecoveryProgress;
  onOpenGame: (id: GameId) => void;
}) {
  const complete = countComplete(progress);
  const finished = allComplete(progress);
  const entries = useMemo(
    () =>
      GAME_IDS.map((id) => ({
        id: id as GameId,
        ...GAME_META[id],
        done: progress[id],
      })),
    [progress],
  );

  return (
    <section className="ah-desk" aria-label="Recovery desk">
      <p className="ah-pathline">C:\MORROW\RECOVERY&gt; DIR GAMES</p>
      <p className="ah-pathline ah-dim">
        VOLUME: MIGRATION_2003 · LAST OPERATOR: 08 DEC 2003
      </p>

      <h2 className="ah-sub">RECOVERY PROGRESS</h2>
      <ul className="desk-progress">
        {entries.map((g) => (
          <li key={g.id}>
            <button
              type="button"
              className="desk-row"
              onClick={() => onOpenGame(g.id)}
              aria-label={`Open ${g.exe}, ${g.done ? "completed" : "not completed"}`}
            >
              <span className="desk-check" aria-hidden="true">
                {g.done ? "[x]" : "[ ]"}
              </span>
              <span className="desk-name">{g.exe}</span>
              <span className="desk-blurb">{g.blurb}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="ah-pathline" role="status" aria-live="polite">
        {complete} / 3 COMPLETE
      </p>

      {finished && (
        <div className="desk-unlock">
          <p>
            ALL RECOVERY TASKS COMPLETE.
            <br />
            THE DIRECTORY HAS BEEN RESTORED.
          </p>
          <Link className="ah-home" href="/">
            [ RESTORE MAIN DIRECTORY ]
          </Link>
        </div>
      )}

      <p className="ah-dim">
        THE PREVIOUS WEBMASTER LEFT BEFORE THE MIGRATION WAS COMPLETE. FINISH
        ALL THREE TASKS TO RESTORE ACCESS TO THE MAIN DIRECTORY.
      </p>
    </section>
  );
}
