"use client";

import { useState, type DragEvent, type KeyboardEvent } from "react";
import {
  FOLDERS,
  SORT_FILES,
  filesIn,
  isSorted,
  remainingFiles,
  tryPlace,
  type FolderId,
  type Placed,
} from "@/lib/file-sorter";
import { GameFrame, type GameProps } from "./GameFrame";

interface Feedback {
  kind: "info" | "ok" | "error";
  text: string;
}

const INTRO: Feedback = {
  kind: "info",
  text: "DRAG A FILE ONTO A FOLDER, OR CLICK A FILE THEN A FOLDER.",
};

const DONE_TEXT = [
  "MIGRATION COMPLETE.",
  "",
  "ALL FILES HAVE BEEN RESTORED.",
  "YOU DID BETTER THAN I DID.",
  "",
  "RECOVERY TASK 01: COMPLETE",
];

export function FileSorterGame({ completed, onComplete, onExit }: GameProps) {
  const [placed, setPlaced] = useState<Placed>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [hoverFolder, setHoverFolder] = useState<FolderId | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(INTRO);

  const remaining = remainingFiles(placed);
  const done = SORT_FILES.length - remaining.length;
  const finished = isSorted(placed);

  const place = (fileId: string, folder: FolderId) => {
    const result = tryPlace(placed, fileId, folder);
    if (!result.file) return;
    if (!result.ok) {
      setSelectedId(fileId);
      setFeedback({
        kind: "error",
        text: `ERROR: ${result.file.name} DOES NOT BELONG IN ${folder}. IT IS STILL HERE. TRY ANOTHER FOLDER.`,
      });
      return;
    }
    setPlaced(result.placed);
    setSelectedId(null);
    if (isSorted(result.placed)) {
      setFeedback({ kind: "ok", text: DONE_TEXT.join(" ") });
      onComplete();
    } else {
      setFeedback({ kind: "ok", text: `OK: ${result.file.name} MOVED TO ${folder}.` });
    }
  };

  const restart = () => {
    setPlaced({});
    setSelectedId(null);
    setDragId(null);
    setHoverFolder(null);
    setFeedback(INTRO);
  };

  const toggleSelect = (id: string) => {
    setSelectedId((current) => (current === id ? null : id));
    setFeedback(INTRO);
  };

  const onFileKey = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleSelect(id);
    }
  };

  const onFolderClick = (folder: FolderId) => {
    if (finished) return;
    if (!selectedId) {
      setFeedback({ kind: "info", text: "SELECT A FILE FIRST, THEN CHOOSE A FOLDER." });
      return;
    }
    place(selectedId, folder);
  };

  const onFolderDrop = (e: DragEvent, folder: FolderId) => {
    e.preventDefault();
    setHoverFolder(null);
    const id = e.dataTransfer.getData("text/plain") || dragId;
    setDragId(null);
    if (id) place(id, folder);
  };

  const selectedFile = SORT_FILES.find((f) => f.id === selectedId);

  return (
    <GameFrame
      exe="FILE_SORT.EXE"
      title="FILE SORTER 2003"
      taskNumber="01"
      completed={completed}
      objective="The webmaster left files in the wrong places. Put every file in the folder it belongs to."
      progressLabel={`MIGRATION: ${done} / ${SORT_FILES.length} FILES · [${"█".repeat(done)}${"░".repeat(SORT_FILES.length - done)}]`}
      announce={feedback.text}
      onRestart={restart}
      onExit={onExit}
    >
      {finished ? (
        <div className="ah-result ah-result--win" role="group" aria-label="Result">
          {DONE_TEXT.map((line, i) => (
            <p key={i}>{line === "" ? "\u00a0" : line}</p>
          ))}
        </div>
      ) : (
        <p className={`ah-feedback ah-feedback--${feedback.kind}`}>
          <span aria-hidden="true">
            {feedback.kind === "error" ? "[!] " : feedback.kind === "ok" ? "[OK] " : "[i] "}
          </span>
          {feedback.text}
        </p>
      )}

      <div className="ah-sort">
        <div className="ah-sort-col">
          <h3 className="ah-sub">UNSORTED ({remaining.length})</h3>
          {remaining.length === 0 ? (
            <p className="ah-dim">NOTHING LEFT TO SORT.</p>
          ) : (
            <ul className="ah-sort-files">
              {remaining.map((file) => (
                <li key={file.id}>
                  <div
                    role="button"
                    tabIndex={0}
                    aria-pressed={selectedId === file.id}
                    draggable
                    className="ah-sort-file"
                    data-selected={selectedId === file.id}
                    data-dragging={dragId === file.id}
                    onClick={() => toggleSelect(file.id)}
                    onKeyDown={(e) => onFileKey(e, file.id)}
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", file.id);
                      e.dataTransfer.effectAllowed = "move";
                      setDragId(file.id);
                      setSelectedId(file.id);
                    }}
                    onDragEnd={() => {
                      setDragId(null);
                      setHoverFolder(null);
                    }}
                  >
                    <span className="ah-sort-name">
                      <span aria-hidden="true">{selectedId === file.id ? "> " : "  "}</span>
                      {file.name}
                    </span>
                    <span className="ah-sort-meta">
                      {file.date} · {file.size} · {file.note}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="ah-sort-col">
          <h3 className="ah-sub">
            FOLDERS{selectedFile ? ` — MOVE ${selectedFile.name.toUpperCase()} TO…` : ""}
          </h3>
          <ul className="ah-sort-folders">
            {FOLDERS.map((folder) => {
              const inside = filesIn(placed, folder.id);
              return (
                <li key={folder.id}>
                  <button
                    type="button"
                    className="ah-sort-folder"
                    data-hover={hoverFolder === folder.id}
                    data-armed={selectedId !== null}
                    onClick={() => onFolderClick(folder.id)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = "move";
                      if (hoverFolder !== folder.id) setHoverFolder(folder.id);
                    }}
                    onDragLeave={() => setHoverFolder((h) => (h === folder.id ? null : h))}
                    onDrop={(e) => onFolderDrop(e, folder.id)}
                  >
                    <span className="ah-sort-name">[DIR] {folder.id}</span>
                    <span className="ah-sort-meta">{folder.note}</span>
                    <span className="ah-sort-inside">
                      {inside.length === 0
                        ? "(empty)"
                        : inside.map((f) => f.name).join(", ")}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </GameFrame>
  );
}
