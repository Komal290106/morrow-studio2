/**
 * FILE SORTER 2003: the data and rules. No UI in here.
 * A wrong drop never changes the state, so nothing is ever penalised.
 */

export type FolderId = "/studio" | "/work" | "/experiments" | "/journal" | "/contact";

export interface SortFolder {
  id: FolderId;
  note: string;
}

export interface SortFile {
  id: string;
  name: string;
  dest: FolderId;
  date: string;
  size: string;
  note: string;
}

export const FOLDERS: readonly SortFolder[] = [
  { id: "/studio", note: "who we are, house rules, brand" },
  { id: "/work", note: "finished client projects" },
  { id: "/experiments", note: "tests and prototypes" },
  { id: "/journal", note: "notes and diary entries" },
  { id: "/contact", note: "how to reach the studio" },
];

export const SORT_FILES: readonly SortFile[] = [
  { id: "logo", name: "logo-final.bmp", dest: "/studio", date: "14-03-97", size: "412 KB", note: "the studio's own mark" },
  { id: "portfolio", name: "portfolio.htm", dest: "/work", date: "02-09-02", size: "38 KB", note: "selected projects page" },
  { id: "typetest", name: "type-test.gif", dest: "/experiments", date: "21-06-01", size: "96 KB", note: "an animated letter test" },
  { id: "diary", name: "diary.txt", dest: "/journal", date: "30-11-03", size: "6 KB", note: "mostly about tea" },
  { id: "contact", name: "contact.htm", dest: "/contact", date: "11-10-02", size: "4 KB", note: "a phone number and a map" },
  { id: "guide", name: "identity-guide.pdf", dest: "/studio", date: "19-05-99", size: "1.2 MB", note: "the studio's own brand rules" },
  { id: "archive", name: "project-archive.zip", dest: "/work", date: "07-12-03", size: "8.4 MB", note: "every finished job, zipped" },
  { id: "motion", name: "motion-test.avi", dest: "/experiments", date: "09-08-00", size: "2.1 MB", note: "a spinning letter at 2 fps" },
];

/** Placed files only: fileId -> the folder it now lives in (always the correct one). */
export type Placed = Readonly<Record<string, FolderId>>;

export interface PlaceResult {
  ok: boolean;
  placed: Placed;
  /** null when the id is unknown. */
  file: SortFile | null;
}

export function findSortFile(id: string): SortFile | null {
  return SORT_FILES.find((f) => f.id === id) ?? null;
}

export function tryPlace(placed: Placed, fileId: string, folder: FolderId): PlaceResult {
  const file = findSortFile(fileId);
  if (!file) return { ok: false, placed, file: null };
  if (placed[fileId]) return { ok: false, placed, file };
  if (file.dest !== folder) return { ok: false, placed, file };
  return { ok: true, placed: { ...placed, [fileId]: folder }, file };
}

export function remainingFiles(placed: Placed): SortFile[] {
  return SORT_FILES.filter((f) => !placed[f.id]);
}

export function isSorted(placed: Placed): boolean {
  return remainingFiles(placed).length === 0;
}

export function filesIn(placed: Placed, folder: FolderId): SortFile[] {
  return SORT_FILES.filter((f) => placed[f.id] === folder);
}
