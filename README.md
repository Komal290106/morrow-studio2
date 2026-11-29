# Morrow Studio: Afterhours

Entry for the **haX.baby 404 Hackathon, Transmission #002**
(File 04-C: Old Computer / Insert Disk 404).

A fictional independent studio website with six real pages, styled like a
1990s desktop. Any URL that does not exist opens **Afterhours**, a 1993
DOS-style recovery utility left running by a kind, slightly unfinished
webmaster. It suggests where you probably meant to go, lets you browse the
old recovery disk, and hides a small puzzle in the files.

> Status: Phases 2 to 6 complete (studio pages, 404 experience, recovery
> engine, file explorer, command prompt and puzzle). Phase 7 polish and
> Phase 8 submission prep are not started.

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
| `npm test`      | Recovery engine, files and command parser tests |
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
`/banana`. Read the files in order. One of them ends mid-command. Keys:
Up/Down select, Enter open, Esc close, F1 help, H home. Everything also works
by mouse and touch. The Home link is a plain `<a href="/">` and always works.

## Structure

```
app/
  layout.tsx          Root layout, self-hosted fonts
  globals.css         Palette, 1990s studio styles, CRT styles
  not-found.tsx       Root 404 (outside the studio layout)
  icon.png            Favicon
  fonts/              VT323 + Courier Prime (SIL OFL)
  (site)/             Layout + the six real pages
components/
  AfterhoursTerminal  State, keyboard controls, 404 copy
  TerminalWindow      CRT bezel, scanlines, title bar
  FileExplorer        Directory listing
  FileReader          File reader, locked notice
  CommandPrompt       Simulated prompt, output, history
  HelpOverlay         F1 help dialog
  site/               Menu bar and window chrome for the studio pages
lib/
  routes.ts           Route registry + old-address aliases
  recovery.ts         recoverRoute(): exact, alias, similarity, fallback
  commands.ts         Safe command parser (pure string matching)
  files.ts            Story files as typed data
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
- **Recovery engine** never redirects. It only suggests routes from the
  registry. Similarity uses Levenshtein distance with a conservative
  threshold, so `/banana` falls back to Home with confidence 0.
- **Command prompt is simulated.** `lib/commands.ts` matches a fixed list of
  commands. It never runs a shell, a process or a real filesystem call. A test
  checks that the file contains no such APIs.
- **Self-hosted fonts** via `next/font/local`, so builds never depend on
  Google Fonts being reachable.
- **Reduced motion:** scanline sweep, power-on flash and cursor blink are
  disabled.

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
- **Claude:** Phase 1 scaffold, then Phases 2 to 6: studio pages and styling,
  recovery engine, 404 interface, file explorer, command parser, tests, and
  lint/build/status-code verification.

## Sprint note

Sprint window: 29 Nov 2026 17:17 IST to 30 Nov 2026 17:17 IST.
