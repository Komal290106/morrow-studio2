"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "./game-props";

/**
 * TYPE_RACER.EXE — a vintage typing tutor. Type eight words in 45 seconds
 * with 80% accuracy. Physical keyboard on desktop, on-screen input on
 * mobile; correct letters invert, wrong flashes are counted.
 */

const WORDS = [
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
];

const TIME_LIMIT = 45;
const WORDS_NEEDED = 8;
const ACCURACY_NEEDED = 0.8;

const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

type Phase = "ready" | "running" | "won" | "lost";

export function TypeRacerGame({ onComplete }: GameProps) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [wordIndex, setWordIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TIME_LIMIT);
  const [wrongFlash, setWrongFlash] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const word = WORDS[wordIndex] ?? "";
  const total = correct + incorrect;
  const accuracy = total === 0 ? 1 : correct / total;

  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          setPhase("lost");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const reset = useCallback(() => {
    setPhase("ready");
    setWordIndex(0);
    setTyped("");
    setCorrect(0);
    setIncorrect(0);
    setSecondsLeft(TIME_LIMIT);
  }, []);

  const start = useCallback(() => {
    reset();
    setPhase("running");
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, [reset]);

  useEffect(() => {
    if (phase === "won") onComplete();
  }, [phase, onComplete]);

  const handleChar = useCallback(
    (ch: string) => {
      if (phase !== "running") return;
      if (ch === " " || ch === "Enter") return;
      const expected = word[typed.length];
      if (!expected) return;
      if (ch.toUpperCase() === expected) {
        const nextCorrect = correct + 1;
        setCorrect(nextCorrect);
        const nextTyped = typed + ch;
        setTyped(nextTyped);
        if (nextTyped.length === word.length) {
          const nextIndex = wordIndex + 1;
          setWordIndex(nextIndex);
          setTyped("");
          if (nextIndex >= WORDS_NEEDED) setPhase("won");
        }
      } else {
        const nextIncorrect = incorrect + 1;
        setIncorrect(nextIncorrect);
        setWrongFlash((n) => n + 1);
        const nextTotal = total + 1;
        const nextAccuracy = correct / nextTotal;
        if (nextTotal >= 5 && nextAccuracy < ACCURACY_NEEDED) setPhase("lost");
      }
    },
    [phase, word, typed, wordIndex, correct, incorrect, total],
  );

  useEffect(() => {
    if (phase !== "running") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        target !== inputRef.current &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.length === 1) {
        e.preventDefault();
        handleChar(e.key);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, handleChar]);

  const status =
    phase === "won"
      ? "COMMAND SEQUENCE ACCEPTED. THE OLD KEYBOARD STILL WORKS."
      : phase === "lost"
        ? wordIndex >= WORDS_NEEDED
          ? "TIME RAN OUT."
          : "ACCURACY BELOW 80%. THE KEYBOARD FORGIVES; THE TERMINAL DOES NOT."
        : phase === "ready"
          ? `TYPE ${WORDS_NEEDED} WORDS IN ${TIME_LIMIT} SECONDS. AT LEAST 80% ACCURACY.`
          : "";

  return (
    <div className="game-body tr-body">
      <p className="game-instructions">
        Type each word as it appears. Eight words, 45 seconds, 80% accuracy.
      </p>

      <div className="tr-hud" role="status" aria-live="polite">
        <span className="tr-hud-item">
          {phase === "running"
            ? `WORD ${Math.min(wordIndex + 1, WORDS_NEEDED)}/${WORDS_NEEDED}`
            : `${WORDS_NEEDED} WORDS`}
        </span>
        <span className="tr-hud-item tr-hud-time">{secondsLeft}s</span>
        <span className="tr-hud-item">ACC {Math.round(accuracy * 100)}%</span>
        <span className="tr-hud-item tr-progress" aria-label={`Progress ${Math.min(wordIndex, WORDS_NEEDED)} of ${WORDS_NEEDED}`}>
          {Array.from({ length: WORDS_NEEDED }, (_, i) => (
            <span key={i} className={i < wordIndex ? "tr-dot is-done" : "tr-dot"} />
          ))}
        </span>
      </div>

      {phase === "running" && (
        <>
          <p
            className={`tr-word${wrongFlash ? " tr-word-shake" : ""}`}
            key={wrongFlash}
            aria-label={`Current word: ${word}`}
          >
            <span className="tr-done" aria-hidden="true">
              {word.slice(0, typed.length)}
            </span>
            <span aria-hidden="true">{word.slice(typed.length)}</span>
          </p>

          <div className="tr-keyboard" aria-hidden="true">
            {KEY_ROWS.map((row, ri) => (
              <div className="tr-keyrow" key={ri}>
                {row.split("").map((k) => {
                  const idx = typed.length;
                  const expected = word[idx];
                  const isNext = expected === k;
                  const isDone = typed[idx - 1] === k;
                  return (
                    <span
                      key={k}
                      className={`tr-key${isNext ? " is-next" : ""}${isDone ? " is-done" : ""}`}
                    >
                      {k}
                    </span>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Mobile path: a real input so the on-screen keyboard works. */}
          <input
            ref={inputRef}
            className="tr-input"
            type="text"
            inputMode="text"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Type the current word"
            value={typed}
            onChange={(e) => {
              const value = e.target.value;
              const last = value[value.length - 1];
              if (!last) {
                setTyped(value.length === 0 ? "" : typed);
                return;
              }
              if (value.length > typed.length) handleChar(last);
            }}
          />
          <p className="ah-dim">
            TYPING ON A PHONE? USE THE FIELD ABOVE. ON A DESKTOP, JUST TYPE.
          </p>
        </>
      )}

      {phase === "ready" && (
        <div className="game-actions">
          <button type="button" className="ah-btn ah-btn--hot" onClick={start}>
            [ BEGIN SEQUENCE ]
          </button>
        </div>
      )}

      {(phase === "won" || phase === "lost") && (
        <>
          <p className={`game-status${phase === "lost" ? " game-error" : ""}`}>{status}</p>
          <div className="game-actions">
            <button type="button" className="ah-btn" onClick={start}>
              [ TRY AGAIN ]
            </button>
          </div>
        </>
      )}
    </div>
  );
}
