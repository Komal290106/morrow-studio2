import type { Ref } from "react";
import { DRIVE_PATH, fileSize, type FileName, type RecoveryFile } from "@/lib/files";

export interface ExplorerEntry {
  file: RecoveryFile;
  locked: boolean;
}

function tagFor(entry: ExplorerEntry): string {
  if (entry.locked) return "LOCK";
  return entry.file.hidden ? "HID" : "TXT";
}

function describe(entry: ExplorerEntry, isOpen: boolean): string {
  const kind = entry.file.hidden ? "hidden text file" : "text file";
  if (entry.locked) return `locked, read-only ${kind}`;
  return isOpen ? `${kind}, open` : kind;
}

/**
 * Directory listing for C:\MORROW\RECOVERY\. Each file is a real button, so
 * mouse, touch and keyboard (Tab + Enter) all work. Arrow keys are handled
 * one level up so they behave the same wherever focus sits.
 */
export function FileExplorer({
  entries,
  selectedIndex,
  openName,
  onOpen,
  listRef,
}: {
  entries: ExplorerEntry[];
  selectedIndex: number;
  openName: FileName | null;
  onOpen: (index: number) => void;
  listRef?: Ref<HTMLUListElement>;
}) {
  return (
    <section className="ah-panel" aria-labelledby="ah-dir-heading">
      <h2 id="ah-dir-heading" className="ah-bar">
        DIRECTORY
      </h2>
      <p className="ah-path-line">{DRIVE_PATH}\</p>
      <ul className="ah-files" ref={listRef}>
        <li className="ah-row ah-row--dir">
          <span aria-hidden="true" />
          <span className="ah-tag">[DIR]</span>
          <span className="ah-name">
            .<span className="sr-only"> current directory</span>
          </span>
          <span />
        </li>
        {entries.map((entry, i) => {
          const selected = i === selectedIndex;
          const isOpen = entry.file.name === openName;
          const meta = isOpen
            ? "OPEN"
            : entry.locked
              ? "READ-ONLY"
              : entry.file.hidden
                ? "HIDDEN"
                : `${fileSize(entry.file)} B`;
          return (
            <li key={entry.file.name}>
              <button
                type="button"
                className="ah-row"
                data-file-index={i}
                data-selected={selected}
                data-open={isOpen}
                data-locked={entry.locked}
                onClick={() => onOpen(i)}
              >
                <span className="ah-mark" aria-hidden="true">
                  {selected ? ">" : ""}
                </span>
                <span className="ah-tag">[{tagFor(entry)}]</span>
                <span className="ah-name">
                  {entry.file.name}
                  <span className="sr-only">
                    , {describe(entry, isOpen)}
                    {selected ? ", selected" : ""}
                  </span>
                </span>
                <span className="ah-meta" aria-hidden="true">
                  {meta}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="ah-legend">
        &gt; selected &nbsp;[LOCK] read-only &nbsp;OPEN = in reader
      </p>
    </section>
  );
}
