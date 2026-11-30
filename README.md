# Morrow Studio: Afterhours

Entry for the **haX.baby 404 Hackathon, Transmission #002**
(File 04-C: Old Computer / Insert Disk 404).

A fictional independent studio website with six real pages, styled like a
1990s desktop. Any URL that does not exist opens **Afterhours**, an abandoned
1993 computer left running by a kind, slightly unfinished webmaster. To get the
main directory back you finish his migration: sort files, sweep a corrupted
disk and type the last command sequence on the last keyboard.

> Status: Phases 2 to 6 complete (studio pages, 404 experience, recovery
> engine, file explorer, command prompt and puzzle). Phase 7 (the Lost Computer
> System: recovery desk, three games, progress, help, emergency exit, clearer
> studio pages) is implemented. Phase 8 submission prep is not started.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, ESLint.
Vercel compatible. No database, auth, APIs, analytics or audio.

## Run it

Needs Node.js 20.9+ (22 LTS recommended).

```bash
npm install
npm run dev        # http://localhost:3000
```

| Command         | What it does                                  |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Dev server                                    |
| `npm run lint`  | ESLint                                        |
| `npm test`      | Recovery engine, command parser, game rules, progress and 404-plumbing tests |
| `npm run build` | Production build                              |
| `npm start`     | Serve the production build                    |

Check 404 behaviour against a production build, not `next dev`:

```bash
npm run build && npm start -- -p 3001
curl -I http://localhost:3001/nope     # 404 Not Found
curl -I http://localhost:3001/a/b/c    # 404 Not Found
curl -I http://localhost:3001/         # 200 OK
```

## Try the 404

Visit something that does not exist: `/projects/old-branding`, `/wrk`,
`/banana`, or follow the `/lab` link on the home page.

1. **Open the recovery desk.** Three tasks stand between you and the exit:
   `FILE_SORT.EXE` (drag files into folders, or select then pick a folder),
   `DISK_SWEEPER.EXE` (a Minesweeper-style 6x6 disk scan; right-click or FLAG
   mode to flag) and `TYPE_RACER.EXE` (8 words, 45 seconds, 80% accuracy).
2. **Progress is saved** in `localStorage`, survives refresh, and never goes
   backwards when you lose or replay a game.
3. **All three done** unlocks `[ RESTORE MAIN DIRECTORY ]` (the screen turns
   from amber to green). The old file explorer, command prompt and
   `REDIRECT.TXT` puzzle are still on the desk below.

Keys: F1 or H help, Esc back to the desk (or close a dialog), Ctrl/Cmd +
Shift + H emergency exit (asks first, never erases progress). Shortcuts are
ignored while typing in a box. The same emergency exit is a button in Help, so
touch users are never trapped, and visitors without JavaScript get a plain
Home link.

## Structure

```
app/
  layout.tsx          Root layout, self-hosted fonts
  globals.css         Palette, 1990s studio styles, CRT styles
  extras.css          Phase 7 styles (desk, games, studio additions)
  not-found.tsx       Root 404 (outside the studio layout)
  icon.png            Favicon
  fonts/              VT323 + Courier Prime (SIL OFL)
  (site)/             Layout + the six real pages
components/
  AfterhoursTerminal  State, keyboard controls, wiring of desk and games
  BootScreen          First screen: requested URL, story, open-the-desk button
  RecoveryDesk        Progress, C:\MORROW\GAMES\ listing, exit panel
  RecoveryProgress    Three-task checklist (live region)
  RecoveryProvider    Shared progress context over localStorage
  EmergencyExitDialog Confirmation for the emergency exit
  useModalFocus       Focus handling shared by the dialogs
  games/              GameFrame, FileSorterGame, DiskSweeperGame, TypeRacerGame
  TerminalWindow      CRT bezel, scanlines, title bar
  FileExplorer        Directory listing
  FileReader          File reader, locked notice
  CommandPrompt       Simulated prompt, output, history
  HelpOverlay         F1 help: shortcuts, how to play, emergency exit, reset
  site/               Menu bar and window chrome for the studio pages
lib/
  routes.ts           Route registry + old-address aliases
  recovery.ts         recoverRoute(): exact, alias, similarity, fallback
  commands.ts         Safe command parser (pure string matching)
  files.ts            Story files as typed data
  recovery-progress.ts Tasks, safe parse/serialise of saved progress
  file-sorter.ts      Files, folders and drop rules
  disk-sweeper.ts     Grid rules (first click safe, flood fill, win/loss)
  type-racer.ts       Word list, scoring and accuracy
proxy.ts              Forwards the pathname to not-found (see below)
scripts/test-lib.mjs  node:test suite, no extra dependencies
```

## Decisions worth knowing

- **Real 404s.** No catch-all route, no redirect. `app/not-found.tsx` is the
  root handler and returns HTTP 404.
- **Requested URL in the server HTML.** A not-found page is not given the
  pathname, and a static one would render `/_not-found`. `proxy.ts` (the
  Next.js 16 successor to middleware) copies the pathname into a request
  header, and `not-found.tsx` reads it with `headers()`. The headline, the
  requested path, the best guess and the Home link are all in the first
  response. Trade-off: this makes the app render on demand instead of
  prerendering the six studio pages.
- **The exit is earned, not hidden.** On the 404, the Home link and the best
  guess link stay sealed until all three tasks are done. The best guess is
  still shown as text. Escape hatches: the emergency exit, and a `<noscript>`
  Home link.
- **Progress storage.** `RecoveryProvider` reads `localStorage` with
  `useSyncExternalStore`, so server HTML and first client render match. Bad or
  missing data means "no progress"; blocked storage falls back to memory for
  the visit.
- **Recovery engine** never redirects. It only suggests routes from the
  registry. Similarity uses Levenshtein distance with a conservative
  threshold, so `/banana` falls back to Home with confidence 0.
- **Command prompt is simulated.** `lib/commands.ts` matches a fixed list of
  commands. It never runs a shell, a process or a real filesystem call. A test
  checks that the file contains no such APIs.
- **Self-hosted fonts** via `next/font/local`, so builds never depend on
  Google Fonts being reachable.
- **Reduced motion:** scanline sweep, power-on flash, cursor blink and the
  "screen stabilises" flicker are disabled.

## Palette

| Token            | Value     |
| ---------------- | --------- |
| CRT charcoal     | `#1a1a16` |
| Amber phosphor   | `#ffcf7b` |
| Readable green   | `#9dff7a` |
| Bezel ridge      | `#666258` (decoration only, never text) |
| Secondary amber  | `#b89a62` |
| Studio paper     | `#e6ddc3` (studio pages) |

## Credits

- **VT323** by Peter Hull and **Courier Prime** by the Courier Prime Project
  Authors, both under the [SIL Open Font License 1.1](https://openfontlicense.org).

## AI disclosure

- **ChatGPT:** initial project concepts, architectural planning and project
  direction (before the sprint).
- **Claude:** Phase 1 scaffold, then Phases 2 to 7: studio pages and styling,
  recovery engine, 404 interface, file explorer, command parser, the recovery
  desk and three games, tests, and lint/build/status-code verification.

## Sprint note

Sprint window: 29 Nov 2026 17:17 IST to 30 Nov 2026 17:17 IST.
