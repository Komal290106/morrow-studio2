"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "./game-props";
import { dragNotSupported } from "./game-props";

/**
 * FILE_SORT.EXE — sort six files into the right folders. Drag-and-drop on
 * pointer devices; select-then-assign for touch and keyboard users.
 */

interface LooseFile {
  name: string;
  target: string;
}

const FILES: LooseFile[] = [
  { name: "logo-final.bmp", target: "/studio" },
  { name: "portfolio.htm", target: "/work" },
  { name: "type-test.gif", target: "/experiments" },
  { name: "diary.txt", target: "/journal" },
  { name: "contact.htm", target: "/contact" },
  { name: "identity-guide.pdf", target: "/studio" },
];

const FOLDERS = ["/studio", "/work", "/experiments", "/journal", "/contact"];

export function FileSortGame({ onComplete }: GameProps) {
  const [unsorted, setUnsorted] = useState<LooseFile[]>(FILES);
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorSeq, setErrorSeq] = useState(0);
  const errorTimer = useRef<number | null>(null);

  const done = unsorted.length === 0;

  useEffect(
    () => () => {
      if (errorTimer.current !== null) window.clearTimeout(errorTimer.current);
    },
    [],
  );

  const flashError = useCallback((msg: string) => {
    setError(msg);
    setErrorSeq((n) => n + 1);
    if (errorTimer.current !== null) window.clearTimeout(errorTimer.current);
    errorTimer.current = window.setTimeout(() => setError(null), 1600);
  }, []);

  const place = useCallback(
    (fileName: string, folder: string) => {
      const file = FILES.find((f) => f.name === fileName);
      if (!file) return;
      if (file.target === folder) {
        setUnsorted((prev) => prev.filter((f) => f.name !== fileName));
        setPlaced((prev) => ({ ...prev, [fileName]: folder }));
        setSelected(null);
        setError(null);
      } else {
        flashError(`ACCESS ERROR: ${fileName} DOES NOT BELONG IN ${folder}`);
      }
    },
    [flashError],
  );

  const onDrop = useCallback(
    (e: React.DragEvent, folder: string) => {
      e.preventDefault();
      const name = e.dataTransfer.getData("text/plain");
      if (name) place(name, folder);
    },
    [place],
  );

  const reset = useCallback(() => {
    setUnsorted(FILES);
    setPlaced({});
    setSelected(null);
    setError(null);
  }, []);

  useEffect(() => {
    if (done) onComplete();
  }, [done, onComplete]);

  return (
    <div className="game-body">
      <p className="game-instructions">
        Six files lost their home in the move. Drag each one into the folder it
        belongs to &mdash; or tap a file, then tap a folder.
      </p>

      <p className="game-status" role="status" aria-live="polite">
        {done
          ? "MIGRATION COMPLETE. ALL FILES RESTORED. YOU DID BETTER THAN I DID."
          : `${unsorted.length} OF 6 FILES STILL UNPLACED`}
      </p>
      {error && (
        <p className="game-error" role="alert" key={errorSeq}>
          {error}
        </p>
      )}

      {!done && (
        <>
          <h3 className="game-sub">UNSORTED FILES</h3>
          <ul className="fs-filelist">
            {unsorted.map((f) => (
              <li key={f.name}>
                <button
                  type="button"
                  className={`fs-file${selected === f.name ? " is-selected" : ""}`}
                  draggable={!dragNotSupported()}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", f.name);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onClick={() => {
                    setSelected((prev) => (prev === f.name ? null : f.name));
                    setError(null);
                  }}
                  aria-pressed={selected === f.name}
                  aria-label={`Select ${f.name} for sorting`}
                >
                  {f.name}
                </button>
              </li>
            ))}
          </ul>

          <h3 className="game-sub">DESTINATION FOLDERS</h3>
          <ul className="fs-folders">
            {FOLDERS.map((folder) => (
              <li key={folder}>
                <button
                  type="button"
                  className="fs-folder"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => onDrop(e, folder)}
                  onClick={() => {
                    if (selected) place(selected, folder);
                    else flashError("SELECT A FILE FIRST, THEN A FOLDER.");
                  }}
                  aria-label={`Move the selected file to ${folder}`}
                >
                  {folder}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {done && (
        <ul className="fs-folders" aria-label="Restored files">
          {FOLDERS.map((folder) => (
            <li key={folder}>
              <span className="fs-folder is-filled" aria-hidden="true">
                {folder}
                {Object.entries(placed)
                  .filter(([, f]) => f === folder)
                  .map(([name]) => ` ${name}`)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="game-actions">
        <button type="button" className="ah-btn" onClick={reset}>
          [ RESTART ]
        </button>
      </div>
    </div>
  );
}
