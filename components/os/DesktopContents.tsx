"use client";

import { DESKTOP_ICONS, type DesktopIconName } from "./PixelIcons";

/**
 * Desktop contents: icon grid, folder windows, My Computer, Recycle Bin and
 * the hidden WEBMASTER folder that appears once all three games are done.
 */

export interface DesktopItem {
  id: string;
  label: string;
  icon: DesktopIconName;
  meta?: string;
  /** Opens a program window; omitted for inert items. */
  action?: "open" | "locked" | "bin" | "story";
  story?: string[];
}

export const STORY_FILES: Record<string, string[]> = {
  "MIGRATION_MEMO.TXT": [
    "TO: everyone (and future me)",
    "The old site was one enormous folder. We are sorting it into proper",
    "directories. The forwarding table is the bit that says where old",
    "addresses go. It is still unfinished.",
    "",
    "I know. I KNOW. It is on the list.",
    "-- the webmaster, 08 DEC 2003",
  ],
  "LAST_SESSION.TXT": [
    "21:44  /hello -> /contact. Fine.",
    "21:45  Forwarding table: not done.",
    "21:47  Kettle has gone cold. Phone is ringing. Back in a minute.",
    "",
    "(nobody came back)",
  ],
  "WEBMASTER.TXT": [
    "If you finished the three tasks, you did better than I did.",
    "",
    "The site was never quite finished. Neither was the kettle.",
    "Morrow Studio is still going, in the real pages of this site,",
    "and you just found your way there.",
    "",
    "Thank you for finishing my sentence.",
    "-- W.",
  ],
};

export function DesktopIcon({
  item,
  onOpen,
  selected,
  onSelect,
}: {
  item: DesktopItem;
  onOpen: (item: DesktopItem) => void;
  selected: boolean;
  onSelect: () => void;
}) {
  const Icon = DESKTOP_ICONS[item.icon];
  return (
    <button
      type="button"
      className={`os-desk-icon${selected ? " is-selected" : ""}`}
      onClick={onSelect}
      onDoubleClick={() => onOpen(item)}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          // Single Enter activates for keyboard users.
          e.preventDefault();
          onOpen(item);
        }
      }}
      aria-label={`${item.label}${item.action === "locked" ? " (locked)" : ""}`}
    >
      <Icon className="os-desk-icon-art" />
      <span className="os-desk-icon-label">{item.label}</span>
    </button>
  );
}

export function MyComputerWindow() {
  return (
    <div className="os-filelist" role="list" aria-label="Drives and folders">
      {[
        { label: "C: MORROW (HARD DISK)", icon: "computer" as const, meta: "08-12-03" },
        { label: "GAMES", icon: "folder" as const, meta: "FILE FOLDER" },
        { label: "A: RECOVERY (FLOPPY)", icon: "floppy" as const, meta: "1.44 MB" },
      ].map((entry) => (
        <div role="listitem" key={entry.label} className="os-filerow">
          {(() => {
            const Icon = DESKTOP_ICONS[entry.icon];
            return <Icon className="os-file-art" />;
          })()}
          <span className="os-file-name">{entry.label}</span>
          <span className="os-file-meta">{entry.meta}</span>
        </div>
      ))}
    </div>
  );
}

export function RecycleBinWindow() {
  return (
    <div className="os-filelist" role="list" aria-label="Recycle bin contents">
      {[
        { name: "INDEX_OLD.HTM", size: "23 KB" },
        { name: "LOGO_DRAFT_7.BMP", size: "61 KB" },
        { name: "FORWARDING_TABLE.WIP", size: "0 KB" },
      ].map((f) => (
        <div role="listitem" key={f.name} className="os-filerow">
          {(() => {
            const Icon = DESKTOP_ICONS.file;
            return <Icon className="os-file-art" />;
          })()}
          <span className="os-file-name">{f.name}</span>
          <span className="os-file-meta">{f.size}</span>
        </div>
      ))}
      <p className="ah-dim os-file-note">FORWARDING_TABLE.WIP IS EMPTY. IT ALWAYS WAS.</p>
    </div>
  );
}

export function StoryFileList({ unlocked }: { unlocked: boolean }) {
  if (!unlocked) {
    return (
      <p className="ah-dim os-file-note">
        THIS FOLDER IS LOCKED. COMPLETE THE THREE RECOVERY TASKS TO UNLOCK IT.
      </p>
    );
  }
  return (
    <div className="os-filelist" role="list" aria-label="WEBMASTER folder contents">
      {Object.entries(STORY_FILES).map(([name, lines]) => (
        <details key={name} className="os-story">
          <summary>
            {(() => {
              const Icon = DESKTOP_ICONS.file;
              return <Icon className="os-file-art" />;
            })()}
            {name}
          </summary>
          <pre className="os-story-text">{lines.join("\n")}</pre>
        </details>
      ))}
    </div>
  );
}
