"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  STORAGE_KEY,
  completeTask,
  countComplete,
  isAllComplete,
  parseProgress,
  serializeProgress,
  EMPTY_PROGRESS,
  TASKS,
  type Progress,
  type TaskId,
} from "@/lib/recovery-progress";

/*
 * A tiny external store over localStorage, read with useSyncExternalStore.
 * The server snapshot is always "no progress", so server HTML and the first
 * client render match; the saved state arrives right after hydration.
 *
 * If storage is blocked (private mode, quota), progress is kept in memory for
 * the rest of the visit instead of silently vanishing.
 */
const listeners = new Set<() => void>();
let memory: string | null = null;

function readStored(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return ""; /* storage unavailable */
  }
}

function getSnapshot(): string {
  return memory ?? readStored();
}

function getServerSnapshot(): string {
  return "";
}

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      memory = null; // another tab wrote: its value wins
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function write(raw: string) {
  memory = raw;
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    /* storage unavailable: memory keeps it for this visit */
  }
  emit();
}

export interface CompleteResult {
  /** True only the first time this task is completed. */
  newlyDone: boolean;
  /** True when all three tasks are now complete. */
  allDone: boolean;
}

interface RecoveryContextValue {
  progress: Progress;
  count: number;
  total: number;
  allComplete: boolean;
  complete: (id: TaskId) => CompleteResult;
  /** Deliberate only: callers must confirm with the user first. */
  reset: () => void;
}

const RecoveryContext = createContext<RecoveryContextValue | null>(null);

export function RecoveryProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const progress = useMemo(() => parseProgress(raw), [raw]);

  const complete = useCallback((id: TaskId): CompleteResult => {
    const current = parseProgress(getSnapshot());
    if (current[id]) return { newlyDone: false, allDone: isAllComplete(current) };
    const next = completeTask(current, id);
    write(serializeProgress(next));
    return { newlyDone: true, allDone: isAllComplete(next) };
  }, []);

  const reset = useCallback(() => {
    write(serializeProgress(EMPTY_PROGRESS));
  }, []);

  const value = useMemo<RecoveryContextValue>(
    () => ({
      progress,
      count: countComplete(progress),
      total: TASKS.length,
      allComplete: isAllComplete(progress),
      complete,
      reset,
    }),
    [progress, complete, reset],
  );

  return <RecoveryContext.Provider value={value}>{children}</RecoveryContext.Provider>;
}

export function useRecovery(): RecoveryContextValue {
  const ctx = useContext(RecoveryContext);
  if (!ctx) throw new Error("useRecovery must be used inside <RecoveryProvider>");
  return ctx;
}
