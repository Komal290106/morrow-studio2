"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GameProps } from "./game-props";
import { dragNotSupported } from "./game-props";
import { DESKTOP_ICONS, type DesktopIconName } from "@/components/os/PixelIcons";

/**
 * FILE_SORT.EXE — a retro file manager. Sort six files into the right
 * folders by drag-and-drop, or tap/select for touch and keyboard users.
 */

type FileKind = "image" | "html" | "text" | "pdf";

interface LooseFile {
  name: string;
  target: string;
  kind: FileKind;
  size: string;
  date: string;
}

const FILES: LooseFile[] = [
  { name: "logo-final.bmp", target: "/studio", kind: "image", size: "38 KB", date: "07-12-03" },
  { name: "portfolio.htm", target: "/work", kind: "html", size: "12 KB", date: "30-11-03" },
  { name: "type-test.gif", target: "/experiments", kind: "image", size: "24 KB", date: "02-12-03" },
  { name: "diary.txt", target: "/journal", kind: "text", size: "3 KB", date: "08-12-03" },
  { name: "contact.htm", target: "/contact", kind: "html", size: "5 KB", date: "30-11-03" },
  { name: "identity-guide.pdf", target: "/studio", kind: "pdf", size: "112 KB", date: "01-12-03" },
];

const FOLDERS = ["/studio", "/work", "/experiments", "/journal", "/contact"];

const KIND_ICON: Record<FileKind, DesktopIconName> = {
  image: "image",
  html: "html",
  text: "file",
  pdf: "pdf",
};

function fileTypeIcon(kind: FileKind) {
  const Icon = DESKTOP_ICONS[KIND_ICON[kind]];
  return <Icon className="fs-art" />;
}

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
        Drag each file onto the folder it belongs to — or select a file, then a
        folder.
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
          <ul className="fs-filelist" aria-label="Unsorted files">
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
                  aria-label={`Select ${f.name}, ${f.size}, last modified ${f.date}`}
                >
                  {fileTypeIcon(f.kind)}
                  <span className="fs-file-name">{f.name}</span>
                  <span className="fs-file-size">{f.size}</span>
                  <span className="fs-file-date">{f.date}</span>
                </button>
              </li>
            ))}
          </ul>

          <ul className="fs-folders" aria-label="Destination folders">
            {FOLDERS.map((folder) => (
              <li key={folder}>
                <button
                  type="button"
                  className={`fs-folder${selected ? " is-armed" : ""}`}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => onDrop(e, folder)}
                  onClick={() => {
                    if (selected) place(selected, folder);
                    else flashError("SELECT A FILE FIRST, THEN A FOLDER.");
                  }}
                  aria-label={`Move the selected file to ${folder}`}
                >
                  {(() => {
                    const Icon = DESKTOP_ICONS.folder;
                    return <Icon className="fs-art" />;
                  })()}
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
                {(() => {
                  const Icon = DESKTOP_ICONS.folder;
                  return <Icon className="fs-art" />;
                })()}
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
