# MORROW STUDIO — AFTERHOURS

### A forgotten website. An unfinished migration. One computer that never switched off.

<pre>
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   MORROW SYSTEMS                    RECOVERY UTILITY     ║
║                                                          ║
║   SYSTEM STATUS: OPERATIONAL                             ║
║   LAST OPERATOR: 08 DEC 2003                              ║
║   FORWARDING TABLE: INCOMPLETE                            ║
║                                                          ║
║   "Some things were never meant to be archived."         ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
</pre>

**Morrow Studio: Afterhours** is an interactive creative studio website that turns the familiar 404 error into a journey through a forgotten computer.

Created for the **haX.baby 404 Hackathon — Transmission #002**, under **File 04-C: Old Computer / Insert Disk 404**.

Morrow Studio is a fictional independent creative practice working across visual identity, branding, editorial design and digital experiments. Its website takes inspiration from the early internet and the visual language of 1990s computers.

But the old website has a problem.

The original site was reorganised in December 2003. Most files made it to their new directories, but the webmaster never finished the forwarding table. An old recovery utility was left running, surrounded by forgotten files, corrupted sectors and an unfinished command sequence.

The computer is still waiting.

**This time, you're the operator.**

<details>
<summary><strong>LIVE EXPERIENCE — MORROW STUDIO</strong></summary>

https://morrow-studio2.vercel.app/

</details>

---

## Start exploring

<badge color="success">Live deployment</badge> <badge color="success">Submission-ready</badge>

The fastest way to experience Afterhours is to visit a broken URL.

**[Open the live experience](https://morrow-studio2.vercel.app/wrk)**

### Your 30-second mission

1. Visit `/wrk`, a mistyped version of `/work`.
2. Discover the Afterhours recovery utility and open the recovery desk.
3. Complete three recovery tasks:
   - `FILE_SORT.EXE` — organise misplaced files into their correct directories.
   - `DISK_SWEEPER.EXE` — locate corrupted sectors in a Minesweeper-inspired disk scan.
   - `TYPE_RACER.EXE` — finish the webmaster's last command sequence.
4. Complete all three tasks to unlock **RESTORE MAIN DIRECTORY**.
5. Explore the original file explorer, command prompt and hidden migration puzzle.

Progress survives refreshes, so you can return to unfinished tasks.

**In a hurry?** Press `Ctrl/Cmd + Shift + H` to open the emergency exit confirmation.

---

## Inside Afterhours

The recovery experience is built around three playable games, an abandoned file system and a story waiting to be uncovered.

### The recovery desk

The central hub of the experience. It displays the unfinished migration, the available recovery programs and your progress towards restoring the main directory.

<details>
<summary><strong>01 — FILE_SORT.EXE</strong></summary>

**The files are everywhere. The folders are waiting.**

A drag-and-drop file organisation challenge. Sort misplaced files into the correct studio directories.

- Six files to organise.
- Five destination directories.
- Drag-and-drop, with keyboard and touch alternatives.
- Immediate feedback for correct and incorrect placements.

</details>

<details>
<summary><strong>02 — DISK_SWEEPER.EXE</strong></summary>

**Something is wrong with this disk. Find it.**

A Minesweeper-inspired recovery utility. Identify corrupted sectors while using adjacent-sector counts to navigate the board.

- 6 × 6 grid.
- Five corrupted sectors.
- Safe first reveal and flood-fill behaviour.
- Flag mode, right-click support and restart functionality.

</details>

<details>
<summary><strong>03 — TYPE_RACER.EXE</strong></summary>

**The last keyboard still works. Somehow.**

An old command sequence needs to be completed before the system can restore access.

- Eight words to type.
- 45-second countdown.
- Minimum 80% accuracy.
- Live typing feedback and progress tracking.

</details>

### More than just games

The recovery desk is only the beginning.

- **File Explorer:** Browse the old recovery disk and inspect forgotten documents.
- **Command Prompt:** Enter simulated commands and interact with the computer.
- **Migration Puzzle:** Discover an incomplete command and unlock the sealed `REDIRECT.TXT`.
- **Recovery Progress:** Track all three games, with completion saved locally.
- **Emergency Exit:** Leave the system at any time without losing saved progress.

The games are not isolated distractions. Each task contributes to the unfinished migration.

---

## The world of Morrow

The recovery utility is one side of the project. The other is the creative studio whose old website was left behind.

Morrow Studio has six real pages:

| Route | Destination |
|---|---|
| `/` | Studio homepage |
| `/work` | Selected creative projects |
| `/experiments` | Digital experiments |
| `/journal` | Notes and writing |
| `/studio` | About the studio |
| `/contact` | Contact and enquiries |

The recovery engine recognises old addresses and common typing mistakes, helping visitors find the right destination without automatically redirecting them.

### Try these addresses

| Requested URL | Suggested destination |
|---|---|
| `/projects` | `/work` |
| `/lab` | `/experiments` |
| `/journl` | `/journal` |
| `/about` | `/studio` |
| `/banana` | `/` |

Not every address has an answer. Sometimes the computer simply has to admit that it doesn't know.

---

## A computer from another time

The visual identity takes inspiration from DOS utilities, CRT monitors, early desktop operating systems and the independent websites of the 1990s.

The goal was not to reproduce a specific operating system, but to recreate the feeling of using an old computer that has somehow survived into the present.

| Element | Design token |
|---|---|
| CRT charcoal | `#1a1a16` |
| Amber phosphor | `#ffcf7b` |
| Readable green | `#9dff7a` |
| Secondary amber | `#b89a62` |
| Bezel ridge | `#666258` |
| Studio paper | `#e6ddc3` |

**Typography:** VT323 and Courier Prime, both self-hosted.

The interface uses terminal-inspired layouts, desktop window chrome, restrained CRT effects, scanlines and familiar computer-system details.

The studio pages have a warmer paper-inspired appearance, creating a contrast between the creative practice and its abandoned recovery system.

---

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `↑` / `↓` | Navigate file listings |
| `Enter` | Open selected file |
| `Esc` | Close dialog or return to recovery desk |
| `F1` | Open Help |
| `H` | Open Help |
| `Ctrl + Shift + H` | Emergency exit |
| `Cmd + Shift + H` | Emergency exit on macOS |

Shortcuts are ignored while typing in input fields, except for the emergency exit. Touch users can access the same exit through Help.

---

## Built with

A modern web stack powering a deliberately old-school experience.

| Technology | Role |
|---|---|
| Next.js 16 | Application framework and routing |
| React 19 | Interactive UI and state management |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| ESLint | Code quality |
| Node.js | Development environment |
| Vercel | Deployment |

No database, authentication, external APIs, analytics or audio services are required.

## Run locally

### Requirements

- Node.js 20.9+
- npm
- Git

Node.js 22 LTS is recommended.

### Installation

```bash
git clone https://github.com/Komal290106/morrow-studio2.git

cd morrow-studio2

npm install

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run lint` | Run ESLint |
| `npm test` | Run the test suite |
| `npm run build` | Create production build |
| `npm start` | Serve production build |

---

## Under the hood

### Route recovery engine

The recovery engine is implemented in `lib/recovery.ts`, using the route registry in `lib/routes.ts`.

It supports:

- Exact route matching.
- Legacy URL aliases.
- Similarity matching using Levenshtein distance.
- Conservative fallback behaviour.

It suggests destinations rather than automatically redirecting visitors.

### Simulated command prompt

The command prompt uses a predefined command parser in `lib/commands.ts`.

It never executes shell commands, launches processes or accesses the real filesystem.

### Persistent recovery progress

The three game completion states are shared through `RecoveryProvider` and stored in `localStorage`.

The implementation uses `useSyncExternalStore` so the server-rendered HTML and initial client render remain consistent.

- Progress survives refreshes.
- Replaying completed games does not remove completion.
- Losing a game does not reset other tasks.
- Invalid or unavailable storage falls back safely to in-memory state.

### Genuine HTTP 404 responses

Afterhours is not a normal page disguised as an error screen.

Unknown URLs return an actual HTTP 404 status.

The implementation uses:

- `proxy.ts` to forward the requested pathname through a request header.
- `app/not-found.tsx` as the root not-found handler.
- `headers()` to retrieve the original pathname.

There is no catch-all route or redirect that converts unknown URLs into HTTP 200 responses.

---

## Verification and testing

The final implementation was checked with:

- `tsc --noEmit`
- `npm run lint`
- `npm test` — **18 tests passed**
- `npm run build`

### Production route checks

The production server was tested rather than relying solely on the development server.

| URL | Expected | Result |
|---|---:|---:|
| `/nope` | 404 | Pass |
| `/a/b/c` | 404 | Pass |
| `/wrk` | 404 | Pass |
| `/banana` | 404 | Pass |
| `/` | 200 | Pass |
| `/work` | 200 | Pass |
| `/studio` | 200 | Pass |
| `/experiments` | 200 | Pass |
| `/journal` | 200 | Pass |
| `/contact` | 200 | Pass |

Additional checks:

- Initial 404 HTML contains the requested path, headline, suggested destination and Home link.
- All three games open and function.
- Recovery progress persists after refresh.
- The emergency exit confirms before navigating.
- ESC returns to the recovery desk.
- Chrome at 1440px and 360px showed no horizontal overflow or console errors.

**Not tested:** Physical mobile devices, screen readers, Safari and Firefox.

### Verify the 404 yourself

After starting the production server:

```bash
npm run build
npm start -- -p 3001
```

In another terminal:

```bash
curl -I http://localhost:3001/nope
curl -I http://localhost:3001/a/b/c
curl -I http://localhost:3001/
```

Expected:

```text
/nope       → 404 Not Found
/a/b/c      → 404 Not Found
/           → 200 OK
```

---

## Project structure

```text
app/
  layout.tsx
  globals.css
  extras.css
  not-found.tsx
  icon.png
  fonts/
  (site)/

components/
  AfterhoursTerminal
  BootScreen
  RecoveryDesk
  RecoveryProgress
  RecoveryProvider
  EmergencyExitDialog
  useModalFocus
  games/
    GameFrame
    FileSorterGame
    DiskSweeperGame
    TypeRacerGame
  TerminalWindow
  FileExplorer
  FileReader
  CommandPrompt
  HelpOverlay
  site/

lib/
  routes.ts
  recovery.ts
  commands.ts
  files.ts
  recovery-progress.ts
  file-sorter.ts
  disk-sweeper.ts
  type-racer.ts

scripts/
  test-lib.mjs

proxy.ts
package.json
README.md
```

---

## Credits

**Fonts**

- [VT323](https://fonts.google.com/specimen/VT323) — Peter Hull
- [Courier Prime](https://fonts.google.com/specimen/Courier+Prime) — Courier Prime Project

Both are distributed under the SIL Open Font License 1.1.

## AI disclosure

AI tools were used as collaborative development and design assistants throughout the project.

- **ChatGPT:** Concept development, creative direction, system architecture planning, feature ideation and technical guidance.
- **Claude:** Application scaffolding, frontend implementation, studio page development, 404 recovery system, route-matching logic, interactive file explorer, simulated command-line interface, game development, test implementation and final code verification.
- **Bolt:** Used for an early interface prototyping experiment. The generated implementation was subsequently reverted and is not included in the final codebase.

---

## Hackathon submission

**Event:** haX.baby 404 Hackathon — Transmission #002  
**Challenge:** File 04-C — Old Computer / Insert Disk 404  
**Sprint:** 29 November 2026, 17:17 IST – 30 November 2026, 17:17 IST  
**Status:** Complete and submission-ready

---

<pre>
C:\MORROW\RECOVERY\

3 TASKS COMPLETED.
DIRECTORY RESTORED.

THANK YOU, OPERATOR.

C:\MORROW\_ 
</pre>

*The computer can finally rest. Probably.*