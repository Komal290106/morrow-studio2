"use client";

import type { RecoveryResult, MatchType } from "@/lib/recovery";

const MATCH_LABEL: Record<MatchType, string> = {
  exact: "EXACT MATCH",
  alias: "KNOWN OLD ADDRESS",
  similarity: "CLOSE SPELLING",
  fallback: "NO CLUE, HOME IS SAFE",
};

function confidenceBar(confidence: number): string {
  const filled = Math.round(confidence * 10);
  return `[${"#".repeat(filled)}${"-".repeat(10 - filled)}] ${Math.round(confidence * 100)}%`;
}

/*
 * The first thing a visitor sees. Everything here is in the server HTML,
 * including the requested URL. The plain-anchor Home link only appears for
 * visitors without JavaScript (the games cannot run for them), or once the
 * recovery is complete.
 */
/* eslint-disable @next/next/no-html-link-for-pages */
export function BootScreen({
  recovery,
  unlocked,
  count,
  total,
  onOpenDesk,
  onHelp,
}: {
  recovery: RecoveryResult;
  unlocked: boolean;
  count: number;
  total: number;
  onOpenDesk: () => void;
  onHelp: () => void;
}) {
  return (
    <section className="ah-notice ah-boot" aria-labelledby="ah-headline">
      <p className="ah-errline" aria-hidden="true">
        MORROW SYSTEMS — TERMINAL 04-C ░▒▓ ERR 404: PATH NOT IN ALLOCATION TABLE
      </p>
      <h1 id="ah-headline" className="ah-headline">
        THIS PAGE WAS MOVED. NOBODY FINISHED THE NOTE.
      </h1>

      <p className="ah-explain">
        You asked for <code className="ah-requested">{recovery.requestedPath}</code>. It isn&apos;t
        on this disk any more. Morrow Studio&apos;s old site was reorganised in December 2003, and
        the person who did it didn&apos;t finish the forwarding table.
      </p>

      <div className="ah-bootbox">
        <p className="ah-bootbox-title">SYSTEM RECOVERY INITIALIZED</p>
        <dl className="ah-kv">
          <div>
            <dt>REQUESTED URL</dt>
            <dd>{recovery.requestedPath}</dd>
          </div>
          <div>
            <dt>OLD WEBSITE</dt>
            <dd>FOUND</dd>
          </div>
          <div>
            <dt>NEW DIRECTORY</dt>
            <dd>PARTIALLY RESTORED</dd>
          </div>
          <div>
            <dt>FORWARDING TABLE</dt>
            <dd>INCOMPLETE</dd>
          </div>
          <div>
            <dt>USER LOCATION</dt>
            <dd>UNKNOWN</dd>
          </div>
          <div>
            <dt>LAST OPERATOR SESSION</dt>
            <dd>08 DEC 2003 — 21:47</dd>
          </div>
          <div>
            <dt>SYSTEM AGE</dt>
            <dd>33 YEARS</dd>
          </div>
          <div>
            <dt>CURRENT OPERATOR</dt>
            <dd>YOU, APPARENTLY.</dd>
          </div>
        </dl>
      </div>

      <p className="ah-warning">
        <span className="ah-warning-tag">WARNING</span> THE PREVIOUS WEBMASTER LEFT BEFORE THE
        MIGRATION WAS COMPLETE. THERE ARE {total} UNFINISHED TASKS. COMPLETE THE RECOVERY PROCESS
        TO RESTORE ACCESS TO THE MAIN DIRECTORY.
      </p>

      <p className="ah-boot-actions">
        <button type="button" className="ah-home ah-home--button" onClick={onOpenDesk}>
          [ OPEN RECOVERY DESK ]
        </button>
        <button type="button" className="ah-key" onClick={onHelp}>
          F1 — HELP
        </button>
      </p>
      <p className="ah-dim">
        {count > 0
          ? `SAVED PROGRESS FOUND: ${count} / ${total} TASKS ALREADY COMPLETE.`
          : "NO SAVED PROGRESS ON THIS MACHINE."}
      </p>

      <p className="ah-guess">
        BEST GUESS:{" "}
        {unlocked ? (
          <a href={recovery.suggestedPath} className="ah-guess-link">
            {recovery.suggestedPath}
          </a>
        ) : (
          <span className="ah-sealed">
            {recovery.suggestedPath} <span className="ah-dim">[LINK SEALED UNTIL RECOVERY IS COMPLETE]</span>
          </span>
        )}
      </p>
      <p className="ah-match">
        <span>MATCH: {MATCH_LABEL[recovery.matchType]}</span>
        <span aria-label={`Confidence ${Math.round(recovery.confidence * 100)} percent`}>
          CONFIDENCE {confidenceBar(recovery.confidence)}
        </span>
      </p>

      <noscript>
        <p className="ah-warning">
          JavaScript is off, so the recovery tasks cannot run here. You are not trapped:{" "}
          <a className="ah-guess-link" href="/">
            RETURN TO MAIN DIRECTORY
          </a>
        </p>
      </noscript>
    </section>
  );
}
