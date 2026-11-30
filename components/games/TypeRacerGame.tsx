"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import {
  GOAL_WORDS,
  MIN_ACCURACY,
  TIME_LIMIT_SECONDS,
  accuracyPct,
  applyInput,
  meetsAccuracy,
  startRun,
  type RacerRun,
} from "@/lib/type-racer";
import { GameFrame, type GameProps } from "./GameFrame";

type Phase = "idle" | "running" | "won" | "lost";
type LostReason = "time" | "accuracy";

const WIN_TEXT = [
  "COMMAND SEQUENCE ACCEPTED.",
  "",
  "THE OLD KEYBOARD STILL WORKS.",
  "SOMEHOW.",
  "",
  "RECOVERY TASK 03: COMPLETE",
];

const BLANK_RUN: RacerRun = { words: [], index: 0, value: "", typed: 0, correct: 0 };

export function TypeRacerGame({ completed, onComplete, onExit }: GameProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [reason, setReason] = useState<LostReason | null>(null);
  const [run, setRun] = useState<RacerRun>(BLANK_RUN);
  const [timeLeftMs, setTimeLeftMs] = useState(TIME_LIMIT_SECONDS * 1000);

  const inputRef = useRef<HTMLInputElement>(null);
  const endAt = useRef(0);

  // One interval, only while a run is live. It cleans itself up.
  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      const left = Math.max(0, endAt.current - Date.now());
      setTimeLeftMs(left);
      if (left <= 0) {
        setPhase((p) => (p === "running" ? "lost" : p));
        setReason("time");
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase]);

  const start = () => {
    endAt.current = Date.now() + TIME_LIMIT_SECONDS * 1000;
    setRun(startRun());
    setTimeLeftMs(TIME_LIMIT_SECONDS * 1000);
    setReason(null);
    setPhase("running");
    // Focus inside the tap itself so phones raise the keyboard.
    inputRef.current?.focus();
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (phase !== "running") return;
    const result = applyInput(run, e.target.value);
    setRun(result.run);
    if (result.finished) {
      if (meetsAccuracy(result.run)) {
        setPhase("won");
        onComplete();
      } else {
        setReason("accuracy");
        setPhase("lost");
      }
    }
  };

  const word = run.words[run.index] ?? "";
  const seconds = Math.ceil(timeLeftMs / 1000);
  const pct = accuracyPct(run);
  const wordsDone = Math.min(run.index, GOAL_WORDS);
  const running = phase === "running";

  let announce = "PRESS START. YOU HAVE 45 SECONDS FOR 8 WORDS.";
  if (running) announce = "GO.";
  if (phase === "won") announce = WIN_TEXT.join(" ");
  if (phase === "lost") {
    announce =
      reason === "accuracy"
        ? `ALL WORDS TYPED, BUT ACCURACY WAS ${pct}%. YOU NEED ${MIN_ACCURACY}%. TRY AGAIN.`
        : `TIME EXPIRED WITH ${wordsDone} OF ${GOAL_WORDS} WORDS DONE. TRY AGAIN.`;
  }

  return (
    <GameFrame
      exe="TYPE_RACER.EXE"
      title="TYPE RACER — THE LAST KEYBOARD"
      taskNumber="03"
      completed={completed}
      objective={`Type ${GOAL_WORDS} words in ${TIME_LIMIT_SECONDS} seconds with at least ${MIN_ACCURACY}% accuracy.`}
      progressLabel={`WORDS: ${wordsDone} / ${GOAL_WORDS} · [${"█".repeat(wordsDone)}${"░".repeat(GOAL_WORDS - wordsDone)}]`}
      announce={announce}
      onRestart={start}
      restartLabel={phase === "idle" ? "[ START ]" : "[ RESTART ]"}
      onExit={onExit}
    >
      <div className="ah-racer-stats">
        <p role="timer" aria-label="Time left">
          TIME <strong>{running || phase === "lost" || phase === "won" ? seconds : TIME_LIMIT_SECONDS}s</strong>
        </p>
        <p>
          ACCURACY <strong>{run.typed === 0 ? "--" : `${pct}%`}</strong>{" "}
          <span className="ah-dim">(NEED {MIN_ACCURACY}%)</span>
        </p>
      </div>

      <div className="ah-racer-word" aria-hidden={!running}>
        {running ? (
          word.split("").map((ch, i) => {
            const typed = run.value[i];
            const state =
              typed === undefined ? (i === run.value.length ? "next" : "todo") : typed === ch ? "ok" : "bad";
            return (
              <span key={i} data-state={state}>
                {ch}
              </span>
            );
          })
        ) : (
          <span className="ah-dim">{phase === "idle" ? "PRESS START" : "— — — —"}</span>
        )}
      </div>
      {running && (
        <p className="sr-only">
          Type the word {word.split("").join(" ")}. Word {run.index + 1} of {GOAL_WORDS}.
        </p>
      )}

      <label htmlFor="ah-racer-input" className="ah-racer-label">
        TYPE HERE
      </label>
      <input
        id="ah-racer-input"
        ref={inputRef}
        className="ah-input ah-racer-input"
        type="text"
        value={running ? run.value : ""}
        onChange={onChange}
        maxLength={Math.max(word.length, 1)}
        autoComplete="off"
        autoCapitalize="characters"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        inputMode="text"
        placeholder={running ? "" : "press START first"}
      />

      <p className="ah-dim">
        Wrong letters get a box and a line through them. Backspace fixes them for free, and words advance by themselves.
      </p>

      {phase === "idle" && (
        <p>
          <button type="button" className="ah-key ah-key--primary" onClick={start}>
            [ START ]
          </button>
        </p>
      )}

      {phase === "won" && (
        <div className="ah-result ah-result--win" role="group" aria-label="Result">
          {WIN_TEXT.map((line, i) => (
            <p key={i}>{line === "" ? "\u00a0" : line}</p>
          ))}
        </div>
      )}
      {phase === "lost" && (
        <div className="ah-result ah-result--lose" role="group" aria-label="Result">
          <p>
            {reason === "accuracy"
              ? `ACCURACY ${pct}%. THE KEYBOARD NEEDS ${MIN_ACCURACY}%. IT IS OLD AND PICKY.`
              : `TIME EXPIRED. ${wordsDone} OF ${GOAL_WORDS} WORDS. THE KEYBOARD FORGIVES YOU.`}
          </p>
          <p>
            <button type="button" className="ah-key ah-key--hot" onClick={start}>
              [ TRY AGAIN ]
            </button>
          </p>
        </div>
      )}
    </GameFrame>
  );
}
