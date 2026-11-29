/**
 * Simulated DOS command prompt.
 *
 * This is a plain string parser over a fixed list of commands. It never runs
 * a shell, never spawns a process and never touches a real filesystem.
 * Input is only ever compared against known patterns.
 */

import {
  DRIVE_PATH,
  FILES,
  findFile,
  fileSize,
  type FileName,
  type RecoveryFile,
} from "./files";

export interface PuzzleState {
  /** REDIRECT.TXT has had its read-only attribute cleared. */
  unlocked: boolean;
  /** `dir /a` has revealed .WEBMSTR. */
  hiddenRevealed: boolean;
}

export const INITIAL_PUZZLE_STATE: PuzzleState = {
  unlocked: false,
  hiddenRevealed: false,
};

export interface CommandResult {
  lines: string[];
  /** Wipe the output buffer (CLS). */
  clear?: boolean;
  /** Close the command interface (EXIT). */
  exit?: boolean;
  /** Partial update to merge into the puzzle state. */
  next?: Partial<PuzzleState>;
  /** A file that the UI may want to select, e.g. after unlocking it. */
  focusFile?: FileName;
}

export const MAX_COMMAND_LENGTH = 120;

/** Files currently visible in the directory listing. */
export function visibleFiles(state: PuzzleState): RecoveryFile[] {
  return FILES.filter((f) => !f.hidden || state.hiddenRevealed);
}

export function isLocked(file: RecoveryFile, state: PuzzleState): boolean {
  return file.startsLocked && !(file.name === "REDIRECT.TXT" && state.unlocked);
}

const HELP_LINES = [
  "AVAILABLE COMMANDS",
  "",
  "DIR",
  "DIR /A",
  "TYPE [FILENAME]",
  "ATTRIB -R REDIRECT.TXT",
  "SCANDISK",
  "CLS",
  "EXIT",
  "",
  "F1 opens the full help screen.",
];

/** Strips an optional C:\MORROW\RECOVERY\ prefix (either slash style). */
function stripDirectory(arg: string): { name: string; wrongDir: boolean } {
  const cleaned = arg.replace(/\//g, "\\");
  const prefix = (DRIVE_PATH + "\\").toUpperCase();
  const upper = cleaned.toUpperCase();
  if (upper.startsWith(prefix)) {
    return { name: cleaned.slice(prefix.length), wrongDir: false };
  }
  if (cleaned.includes("\\") || /^[a-z]:/i.test(cleaned)) {
    return { name: cleaned, wrongDir: true };
  }
  return { name: cleaned, wrongDir: false };
}

function pad(text: string, width: number): string {
  return text.length >= width ? text + " " : text + " ".repeat(width - text.length);
}

function dirListing(state: PuzzleState, showHidden: boolean): string[] {
  const entries = FILES.filter((f) => showHidden || !f.hidden);
  const lines = [
    " Volume in drive C is MORROW",
    ` Directory of ${DRIVE_PATH}`,
    "",
    `${pad(".", 22)}<DIR>`,
  ];
  let bytes = 0;
  for (const file of entries) {
    const size = fileSize(file);
    bytes += size;
    const flags = [
      isLocked(file, state) ? "R" : "-",
      file.hidden ? "H" : "-",
    ].join("");
    lines.push(
      `${pad(file.name, 22)}${String(size).padStart(5)}  ${file.date}  ${flags}`,
    );
  }
  lines.push(
    "",
    `   ${entries.length} file(s)  ${bytes} bytes`,
    "   R = read-only   H = hidden",
  );
  if (!showHidden && !state.hiddenRevealed) {
    // Deliberately quiet: a nudge, not an answer.
    lines.push("   (use /A to show every file)");
  }
  return lines;
}

function typeFile(arg: string | undefined, state: PuzzleState): CommandResult {
  if (!arg) return { lines: ["Required parameter missing. Usage: TYPE [FILENAME]"] };

  const { name, wrongDir } = stripDirectory(arg);
  const file = wrongDir ? undefined : findFile(name);
  const notFound = { lines: [`File not found - ${name.toUpperCase()}`] };

  if (!file) return notFound;
  if (file.hidden && !state.hiddenRevealed) return notFound;
  if (isLocked(file, state)) {
    return {
      lines: [
        `Access denied - ${file.name} is read-only.`,
        "(The read-only flag is an attribute. ATTRIB changes attributes.)",
      ],
    };
  }
  return { lines: ["", ...file.content.split("\n"), ""] };
}

function attrib(args: string[], state: PuzzleState): CommandResult {
  const usage = { lines: ["Usage: ATTRIB -R [FILENAME]"] };
  if (args.length !== 2) return usage;

  const [flag, target] = args;
  if (flag.toLowerCase() !== "-r") {
    return { lines: [`Invalid switch - ${flag.toUpperCase()}`, ...usage.lines] };
  }

  const { name, wrongDir } = stripDirectory(target);
  if (wrongDir) return { lines: ["Path not found."] };

  const file = findFile(name);
  if (!file || (file.hidden && !state.hiddenRevealed)) {
    const shown = name.toUpperCase();
    const lines = [`File not found - ${shown}`];
    // A gentle nudge for the half-finished command from LAST_SESSION.TXT.
    if (shown.length >= 3 && "REDIRECT.TXT".startsWith(shown)) {
      lines.push("(That looks like the start of a longer name.)");
    }
    return { lines };
  }

  if (!file.startsLocked) {
    return { lines: [`${file.name} is not read-only. Nothing to change.`] };
  }
  if (state.unlocked) {
    return { lines: [`${file.name} is already unlocked.`] };
  }

  return {
    lines: [
      `Clearing read-only attribute on ${file.name} ... done.`,
      "",
      "REDIRECT.TXT is now readable.",
      "Try: TYPE REDIRECT.TXT   (or open it from the directory)",
    ],
    next: { unlocked: true },
    focusFile: "REDIRECT.TXT",
  };
}

function scandisk(state: PuzzleState): CommandResult {
  const readOnly = state.unlocked
    ? "no read-only files"
    : "1 read-only file (REDIRECT.TXT)";
  return {
    lines: [
      `SCANDISK v1.04 - checking ${DRIVE_PATH}`,
      "",
      "  Directory structure ....... OK",
      "  File allocation table ..... OK",
      "  Forwarding table .......... NOT FOUND",
      `  Attributes ................ ${readOnly}`,
      "  LAST_SESSION.TXT .......... ends mid-command",
      "",
      state.unlocked
        ? "Hint: the note is open. Home is always one click away."
        : "Hint: a command that stops halfway is waiting to be finished.",
    ],
  };
}

/** Parse and run one line of input against the current puzzle state. */
export function runCommand(raw: string, state: PuzzleState): CommandResult {
  const input = raw.slice(0, MAX_COMMAND_LENGTH).trim().replace(/\s+/g, " ");
  if (input === "") return { lines: [] };

  const [verb, ...args] = input.split(" ");

  switch (verb.toLowerCase()) {
    case "help":
    case "?":
      return { lines: HELP_LINES };

    case "dir": {
      if (args.length === 0) return { lines: dirListing(state, false) };
      if (args.length === 1 && args[0].toLowerCase() === "/a") {
        const wasHidden = !state.hiddenRevealed;
        const result: CommandResult = {
          lines: dirListing(state, true),
          next: { hiddenRevealed: true },
        };
        if (wasHidden) {
          result.lines.push("", "A hidden file turned up: .WEBMSTR");
        }
        return result;
      }
      return { lines: [`Invalid switch - ${args.join(" ").toUpperCase()}`] };
    }

    case "type":
      return args.length > 1
        ? { lines: ["Too many parameters. Usage: TYPE [FILENAME]"] }
        : typeFile(args[0], state);

    case "attrib":
      return attrib(args, state);

    case "scandisk":
      return scandisk(state);

    case "cls":
    case "clear":
      return { lines: [], clear: true };

    case "exit":
      return {
        lines: ["Closing command interface. The directory stays open."],
        exit: true,
      };

    default:
      return {
        lines: [
          `Bad command or file name: ${verb.toUpperCase()}`,
          "The computer is trying its best. Type HELP for a list.",
        ],
      };
  }
}
