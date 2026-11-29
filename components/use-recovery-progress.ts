"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  EMPTY_PROGRESS,
  STORAGE_KEY,
  isProgress,
  markComplete,
  type GameId,
  type RecoveryProgress,
} from "@/lib/recovery-progress";

/**
 * localStorage is an external store, so it is read through
 * useSyncExternalStore: the server snapshot is always the empty progress
 * (no hydration mismatch), and the client re-reads after mount.
 */

let cache: { raw: string | null; value: RecoveryProgress } | null = null;

function getSnapshot(): RecoveryProgress {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (cache && cache.raw === raw) return cache.value;
  let value = EMPTY_PROGRESS;
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isProgress(parsed)) value = parsed;
    } catch {
      value = EMPTY_PROGRESS;
    }
  }
  cache = { raw, value };
  return value;
}

function getServerSnapshot(): RecoveryProgress {
  return EMPTY_PROGRESS;
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function emit() {
  for (const listener of listeners) listener();
}

/** Completion is sticky and idempotent: marking an already-completed game
 *  writes nothing, creates no new snapshot and emits nothing. */
function complete(id: GameId) {
  const current = getSnapshot();
  if (current[id]) return;
  const next = markComplete(current, id);
  if (next === current) return;
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    /* private mode / quota: progress just won't persist */
  }
  cache = { raw, value: next };
  emit();
}

export function useRecoveryProgress() {
  const progress = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const completeGame = useCallback((id: GameId) => complete(id), []);
  return { progress, complete: completeGame };
}
