"use client";

import { useEffect, useRef, type FormEvent, type KeyboardEvent, type Ref } from "react";
import { MAX_COMMAND_LENGTH } from "@/lib/commands";
import { PROMPT } from "@/lib/files";

export interface OutputLine {
  id: number;
  kind: "echo" | "out";
  text: string;
}

const QUICK_COMMANDS = ["HELP", "DIR", "SCANDISK", "CLS"] as const;

/**
 * Simulated command prompt. All parsing happens in lib/commands.ts; this
 * component only handles input, history and rendering.
 */
export function CommandPrompt({
  isOpen,
  output,
  value,
  history,
  onChange,
  onSubmit,
  onReopen,
  inputRef,
}: {
  isOpen: boolean;
  output: OutputLine[];
  value: string;
  history: string[];
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onReopen: () => void;
  inputRef: Ref<HTMLInputElement>;
}) {
  const logRef = useRef<HTMLDivElement>(null);
  // -1 means "not browsing history".
  const historyPos = useRef(-1);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [output]);

  const submit = (text: string) => {
    historyPos.current = -1;
    onSubmit(text);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(value);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    if (history.length === 0) return;
    e.preventDefault();
    if (e.key === "ArrowUp") {
      historyPos.current = Math.min(historyPos.current + 1, history.length - 1);
    } else {
      historyPos.current = Math.max(historyPos.current - 1, -1);
    }
    onChange(historyPos.current === -1 ? "" : history[history.length - 1 - historyPos.current]);
  };

  if (!isOpen) {
    return (
      <section className="ah-panel ah-cmd ah-cmd--closed" aria-labelledby="ah-cmd-heading">
        <h2 id="ah-cmd-heading" className="ah-bar">
          COMMAND PROMPT
        </h2>
        <div className="ah-cmd-closed-body">
          <p className="ah-dim">COMMAND INTERFACE CLOSED.</p>
          <button type="button" className="ah-btn" onClick={onReopen}>
            [ OPEN COMMAND PROMPT ]
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="ah-panel ah-cmd" aria-labelledby="ah-cmd-heading">
      <h2 id="ah-cmd-heading" className="ah-bar">
        COMMAND PROMPT
      </h2>

      <div
        ref={logRef}
        className="ah-output"
        role="log"
        aria-live="polite"
        aria-label="Command output"
        tabIndex={0}
      >
        {output.length === 0 ? (
          <p className="ah-dim">Type HELP and press ENTER.</p>
        ) : (
          output.map((line) => (
            <pre key={line.id} className={line.kind === "echo" ? "ah-line ah-line--echo" : "ah-line"}>
              {line.text === "" ? " " : line.text}
            </pre>
          ))
        )}
      </div>

      <form className="ah-form" onSubmit={handleSubmit}>
        <label htmlFor="ah-command" className="ah-prompt-label">
          {PROMPT}
        </label>
        <input
          id="ah-command"
          ref={inputRef}
          className="ah-input"
          type="text"
          value={value}
          maxLength={MAX_COMMAND_LENGTH}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-describedby="ah-command-hint"
        />
        <button type="submit" className="ah-btn ah-btn--enter">
          [ ENTER ]
        </button>
      </form>

      <p id="ah-command-hint" className="ah-quick">
        <span className="ah-dim">Quick:</span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            className="ah-chip"
            onClick={() => submit(cmd)}
            aria-label={`Run ${cmd}`}
          >
            {cmd}
          </button>
        ))}
        <span className="sr-only">Press Up and Down in the box to reuse earlier commands.</span>
      </p>
    </section>
  );
}
