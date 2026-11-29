/**
 * The contents of C:\MORROW\RECOVERY\, as typed local data.
 * Nothing here touches a real filesystem.
 */

export const DRIVE_PATH = "C:\\MORROW\\RECOVERY";
export const PROMPT = `${DRIVE_PATH}>`;

/** The unfinished command the webmaster left behind. */
export const LAST_COMMAND = "ATTRIB -R C:\\MORROW\\RECOVERY\\RED";

export type FileName =
  | "MIGRATION_MEMO.TXT"
  | "STUDIO_NOTES.TXT"
  | "LAST_SESSION.TXT"
  | "REDIRECT.TXT"
  | ".WEBMSTR";

export type FileKind = "TXT" | "LOCK" | "HID";

export interface RecoveryFile {
  name: FileName;
  /** Static tag shown in the directory. LOCK and HID are resolved at runtime. */
  kind: FileKind;
  /** DD-MM-YY, as DOS printed it. */
  date: string;
  /** Starts read-only; `attrib -r` clears it. */
  startsLocked: boolean;
  /** Absent from `dir` until `dir /a` has been run. */
  hidden: boolean;
  /** Plain text, shown with preserved line breaks. */
  content: string;
}

// Prose is stored as real paragraphs (wrapped by the reader), and structured
// lines are kept under ~34 columns so they never break on a 360px screen.

const MIGRATION_MEMO = `MORROW STUDIO / MIGRATION MEMO
==============================
TO:   everyone (and future me)
FROM: the webmaster (still me)
DATE: 08 DEC 2003
RE:   moving the website

The old site was one enormous folder and it had stopped being kind to us. So we are sorting it into proper directories. Here is where things are going:

  /projects   -> /work
  /portfolio  -> /work
  /lab        -> /experiments
  /notes      -> /journal
  /about      -> /studio
  /team       -> /studio
  /hello      -> /contact
  /enquiries  -> /contact

STATUS
  [x] pages copied across
  [x] pictures re-linked (mostly)
  [x] link colours argued over
  [ ] old-address forwarding table

The forwarding table is the bit that says "if somebody asks for the old address, point them at the new one". Until it exists, anybody holding an old link lands on nothing at all.

I know. I KNOW. It is on the list.

Tomorrow, properly.

-- the webmaster`;

const STUDIO_NOTES = `STUDIO NOTES (not official)
===========================

THE WORK
Identities, mostly. Some magazines. One atlas of rivers that took a whole summer and a great deal of tea. We draw the grid by hand before it goes near a screen.

THE HISTORY
Morrow began in 1993: two designers, one computer, and one drawer of type specimens that nobody is allowed to tidy. Still independent. Still a bit proud of that.

THE PEOPLE
Odile does letters and margins, and has strong opinions about commas. Tomas does layouts, the good chair and the bad jokes. W. looks after the website and the kettle.

THE COMPUTER
A beige tower called Biscuit. The fan sounds like a small aircraft and the floppy drive only reads disks if you ask it nicely. We keep meaning to replace it.

HOUSE RULES
  1. Back up on Fridays.
  2. No reorganising on Mondays.
  3. (This one is new.)`;

const LAST_SESSION = `SESSION LOG / LAST SESSION
USER: WEBMASTER
DATE: 08 DEC 2003
==========================

21:02  Logged in. Kettle on.
21:15  /projects -> /work. Fine.
21:31  /lab -> /experiments. Fine.
21:38  /notes -> /journal. Fine.
21:40  /about -> /studio. Fine.
21:44  /hello -> /contact. Fine.
21:45  Forwarding table: not done.

ABOUT THE OLD ADDRESSES
People will keep using them. Bookmarks outlive everything. One day somebody will arrive at an address that is not here any more, and this machine will not know where to send them. I'd hate that.

TO WHOEVER FINDS THIS COMPUTER
Hello. I'm surprised it's still switched on. Please be kind to it; it is old and it means well. The lock on REDIRECT.TXT is only a read-only flag. I set it so nobody would overwrite my note by accident. Finish the command below and the note is yours.

21:47  Kettle has gone cold.
       Phone is ringing.
       Back in a minute.

THE LAST THING I TYPED:
ATTRIB -R C:\\MORROW\\RECOVERY\\RED`;

const REDIRECT = `REDIRECT.TXT
============
(attributes: none. you did it.)

If you're reading this, the old addresses are probably still circulating. I couldn't finish every note. Please help them find their way.

Every person who lands in the wrong place was trying to reach us, and that matters more than the wrong place. If the machine's best guess is off, send them Home. The front door always works.

The forwarding table was meant to be tidy. It never was. I like to think the loose ends are how people know that somebody was here.

Thank you for finishing my sentence.

-- the webmaster
   08 DEC 2003, 21:46`;

const WEBMSTR = `.WEBMSTR
========

You went looking for the hidden file. Good. I always check too.

THINGS I NEVER PUT ON THE SITE
  - the first logo sketch, drawn
    on a pizza box
  - the studio tea recipe: two bags,
    stewed, no apologies
  - the fact that I liked this job
    more than any other

If the best guess on the old pages was wrong, I'm sorry. I'll fix it tomorrow. I always say tomorrow.

-- W.`;

export const FILES: readonly RecoveryFile[] = [
  {
    name: "MIGRATION_MEMO.TXT",
    kind: "TXT",
    date: "08-12-03",
    startsLocked: false,
    hidden: false,
    content: MIGRATION_MEMO,
  },
  {
    name: "STUDIO_NOTES.TXT",
    kind: "TXT",
    date: "21-11-03",
    startsLocked: false,
    hidden: false,
    content: STUDIO_NOTES,
  },
  {
    name: "LAST_SESSION.TXT",
    kind: "TXT",
    date: "08-12-03",
    startsLocked: false,
    hidden: false,
    content: LAST_SESSION,
  },
  {
    name: "REDIRECT.TXT",
    kind: "LOCK",
    date: "08-12-03",
    startsLocked: true,
    hidden: false,
    content: REDIRECT,
  },
  {
    name: ".WEBMSTR",
    kind: "HID",
    date: "08-12-03",
    startsLocked: false,
    hidden: true,
    content: WEBMSTR,
  },
];

export function findFile(name: string): RecoveryFile | undefined {
  const upper = name.toUpperCase();
  return FILES.find((f) => f.name === upper);
}

export function fileSize(file: RecoveryFile): number {
  return file.content.length;
}
