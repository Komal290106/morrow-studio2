/**
 * Recovery progress: which of the three tasks are done.
 * Pure functions only. Storage lives in components/RecoveryProvider.tsx,
 * and everything read from storage is treated as untrusted.
 */

export const STORAGE_KEY = "morrow-afterhours-recovery-v1";

export const TASKS = [
  {
    id: "file-sorter",
    number: "01",
    label: "FILE SORTER",
    exe: "FILE_SORT.EXE",
    date: "08-12-03",
    size: 14336,
    blurb: "Put the misfiled pages back in their folders.",
  },
  {
    id: "disk-sweeper",
    number: "02",
    label: "DISK SWEEPER",
    exe: "DISK_SWEEPER.EXE",
    date: "02-12-03",
    size: 9728,
    blurb: "Find the corrupted sectors without touching them.",
  },
  {
    id: "type-racer",
    number: "03",
    label: "TYPE RACER",
    exe: "TYPE_RACER.EXE",
    date: "05-12-03",
    size: 11264,
    blurb: "Finish the command sequence on the last keyboard.",
  },
] as const;

export type TaskId = (typeof TASKS)[number]["id"];
export type Progress = Readonly<Record<TaskId, boolean>>;

export const EMPTY_PROGRESS: Progress = {
  "file-sorter": false,
  "disk-sweeper": false,
  "type-racer": false,
};

/** Never throws. Anything unexpected (null, junk, wrong shape) is "no progress". */
export function parseProgress(raw: string | null | undefined): Progress {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return EMPTY_PROGRESS;
    const done = (data as { done?: unknown }).done;
    if (!Array.isArray(done)) return EMPTY_PROGRESS;
    const next: Record<TaskId, boolean> = { ...EMPTY_PROGRESS };
    for (const task of TASKS) {
      if (done.includes(task.id)) next[task.id] = true;
    }
    return next;
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function serializeProgress(progress: Progress): string {
  return JSON.stringify({
    version: 1,
    done: TASKS.filter((t) => progress[t.id]).map((t) => t.id),
  });
}

/** Marks a task done. Completion is sticky: there is no "uncomplete". */
export function completeTask(progress: Progress, id: TaskId): Progress {
  if (progress[id]) return progress;
  return { ...progress, [id]: true };
}

export function countComplete(progress: Progress): number {
  return TASKS.filter((t) => progress[t.id]).length;
}

export function isAllComplete(progress: Progress): boolean {
  return countComplete(progress) === TASKS.length;
}
