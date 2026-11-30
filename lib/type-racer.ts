/**
 * TYPE RACER: the last keyboard. Rules and scoring only.
 * Accuracy counts every character typed, so fixing a typo still costs a
 * little, but backspacing is free. All counting is integer arithmetic.
 */

export const WORDS = [
  "MIGRATION",
  "DIRECTORY",
  "FORWARD",
  "RECOVERY",
  "MORROW",
  "REDIRECT",
  "ARCHIVE",
  "SYSTEM",
  "RESTORE",
  "AFTERHOURS",
] as const;

export const GOAL_WORDS = 8;
export const TIME_LIMIT_SECONDS = 45;
export const MIN_ACCURACY = 80;

export type Rng = () => number;

export interface RacerRun {
  words: string[];
  index: number;
  /** What is in the box right now (upper case). */
  value: string;
  typed: number;
  correct: number;
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function startRun(rng: Rng = Math.random): RacerRun {
  return {
    words: shuffle(WORDS, rng).slice(0, GOAL_WORDS),
    index: 0,
    value: "",
    typed: 0,
    correct: 0,
  };
}

/** Counts only characters that were added. Deleting never counts for or against. */
export function scoreInput(target: string, prev: string, next: string): { typed: number; correct: number } {
  if (next.length <= prev.length) return { typed: 0, correct: 0 };
  let typed = 0;
  let correct = 0;
  for (let i = prev.length; i < next.length; i++) {
    typed++;
    if (next[i] === target[i]) correct++;
  }
  return { typed, correct };
}

export interface InputResult {
  run: RacerRun;
  wordDone: boolean;
  finished: boolean;
}

export function applyInput(run: RacerRun, rawNext: string): InputResult {
  const word = run.words[run.index];
  if (word === undefined) return { run, wordDone: false, finished: true };

  const next = rawNext.toUpperCase().slice(0, word.length);
  const s = scoreInput(word, run.value, next);
  const typed = run.typed + s.typed;
  const correct = run.correct + s.correct;

  if (next === word) {
    const index = run.index + 1;
    return {
      run: { ...run, index, value: "", typed, correct },
      wordDone: true,
      finished: index >= run.words.length,
    };
  }
  return { run: { ...run, value: next, typed, correct }, wordDone: false, finished: false };
}

/** Whole-number accuracy, rounded down so the screen never overstates it. 100 before any typing. */
export function accuracyPct(run: Pick<RacerRun, "typed" | "correct">): number {
  if (run.typed === 0) return 100;
  return Math.floor((run.correct * 100) / run.typed);
}

export function meetsAccuracy(run: Pick<RacerRun, "typed" | "correct">): boolean {
  return run.correct * 100 >= run.typed * MIN_ACCURACY;
}
