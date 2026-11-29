/**
 * Shared progress for the three recovery games, persisted to localStorage.
 * Pure helpers here (testable, no React); the hook lives in
 * components/use-recovery-progress.ts.
 */

export const GAME_IDS = ["fileSort", "diskSweeper", "typeRacer"] as const;
export type GameId = (typeof GAME_IDS)[number];

export type RecoveryProgress = Record<GameId, boolean>;

export const EMPTY_PROGRESS: RecoveryProgress = {
  fileSort: false,
  diskSweeper: false,
  typeRacer: false,
};

export function isProgress(value: unknown): value is RecoveryProgress {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.fileSort === "boolean" &&
    typeof v.diskSweeper === "boolean" &&
    typeof v.typeRacer === "boolean"
  );
}

/** Marks one game complete. Completion is sticky: returns the SAME object
 *  when the game is already complete, so callers can detect a no-op. */
export function markComplete(
  progress: RecoveryProgress,
  id: GameId,
): RecoveryProgress {
  if (progress[id]) return progress;
  return { ...progress, [id]: true };
}

export function countComplete(progress: RecoveryProgress): number {
  return GAME_IDS.filter((id) => progress[id]).length;
}

export function allComplete(progress: RecoveryProgress): boolean {
  return countComplete(progress) === GAME_IDS.length;
}

export const STORAGE_KEY = "morrow.recovery-progress.v1";
