# MORROW STUDIO — AFTERHOURS

**A forgotten website. An unfinished migration. One computer that never switched off.**

<pre>
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║     MORROW SYSTEMS                 RECOVERY UTILITY      ║
║                                                          ║
║     SYSTEM STATUS: OPERATIONAL                           ║
║     LAST OPERATOR: 08 DEC 2003                            ║
║     FORWARDING TABLE: INCOMPLETE                          ║
║                                                          ║
║     "Some things were never meant to be archived."       ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
</pre>

**Morrow Studio: Afterhours** is an interactive creative studio website and a love letter to the early internet.

Built for the **haX.baby 404 Hackathon — Transmission #002**, under File 04-C: *Old Computer / Insert Disk 404*.

Morrow Studio is a fictional independent creative practice working across visual identity, branding, editorial design and digital experiments. Its website takes inspiration from the visual language of 1990s computers, combining vintage desktop aesthetics with a playful, interactive experience.

But there's something wrong with the old website.

The original site was reorganised in December 2003. Most pages were successfully migrated, but the forwarding table was never finished. The webmaster left behind an old recovery utility, a collection of forgotten files and a few unfinished instructions.

The computer is still running.

And apparently, you're the new operator.

---

## The experience

Afterhours turns a conventional 404 error into an invitation to explore.

Instead of displaying a generic page-not-found message, the system attempts to recover the requested destination and helps visitors find their way around the old website.

**What you can discover:**

- **The recovery utility:** A DOS-inspired 404 experience that identifies broken addresses and suggests their intended destinations.
- **The file explorer:** Browse the computer's old recovery directory and uncover forgotten documents.
- **The command prompt:** Interact with a simulated command-line interface using a collection of built-in commands.
- **The unfinished migration:** Read the webmaster's notes and discover a small puzzle hidden among the recovery files.
- **The studio website:** Explore six actual pages documenting Morrow Studio and its creative work.

The experience is designed to reward curiosity. Not everything is explained immediately, and some details are waiting to be discovered.

## Visual direction

The interface draws inspiration from DOS utilities, CRT monitors, early desktop operating systems and the independent creative websites of the 1990s.

| Element | Design direction |
|---|---|
| Background | CRT charcoal — `#1a1a16` |
| Primary text | Amber phosphor — `#ffcf7b` |
| System status | Readable green — `#9dff7a` |
| Secondary text | Muted amber — `#b89a62` |
| Studio pages | Warm paper — `#e6ddc3` |
| Typography | VT323 and Courier Prime |

The experience uses self-hosted fonts, terminal-inspired layouts, window chrome, scanlines and restrained CRT effects.

The studio pages have their own visual identity while remaining part of the same fictional world.

## Explore the website

Morrow Studio contains six real pages:

| Route | Description |
|---|---|
| `/` | Studio homepage |
| `/work` | Selected creative projects |
| `/experiments` | Digital experiments and explorations |
| `/journal` | Notes and written pieces |
| `/studio` | About the studio |
| `/contact` | Contact and enquiries |

### Try the 404

Visit one of these addresses:

- `/projects/old-branding`
- `/wrk`
- `/banana`

Each address demonstrates a different recovery scenario.

**A little tip:** Read the files in the recovery directory in order. One of them ends with an unfinished command.

### Keyboard shortcuts

| Key | Action |
|---|---|
| `↑` / `↓` | Navigate file listings |
| `Enter` | Open selected file |
| `Esc` | Close the current view |
| `F1` | Open Help |
| `H` | Return Home |

Mouse and touch interactions are supported too.

---

## Built with

The project uses a lightweight modern web stack to recreate an older computing experience.

| Technology | Purpose |
|---|---|
| Next.js 16 | Application framework and routing |
| React 19 | Interactive user interface |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| ESLint | Code quality |
| Node.js | Development environment |
| Vercel | Deployment target |

No database, authentication system, external APIs, analytics or audio services are required.

## Getting started

### Requirements

- Node.js 20.9 or newer
- npm
- Git

Node.js 22 LTS is recommended.

### Installation

Clone the repository:

```bash
git clone https://github.com/Komal290106/morrow-studio2.git
cd morrow-studio2
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available commands

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm test` | Run recovery and command parser tests |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |

---

## Project architecture

The project separates the studio website, recovery experience and simulated computer utilities into distinct parts.

```text
morrow-studio/
│
├── app/
│   ├── layout.tsx
│   ├── globals.css
│   ├── not-found.tsx
│   ├── icon.png
│   ├── fonts/
│   │
│   └── (site)/
│       ├── layout.tsx
│       ├── page.tsx
│       ├── work/
│       ├── experiments/
│       ├── journal/
│       ├── studio/
│       └── contact/
│
├── components/
│   ├── AfterhoursTerminal.tsx
│   ├── TerminalWindow.tsx
│   ├── FileExplorer.tsx
│   ├── FileReader.tsx
│   ├── CommandPrompt.tsx
│   ├── HelpOverlay.tsx
│   │
│   └── site/
│       ├── SiteNav.tsx
│       └── Window.tsx
│
├── lib/
│   ├── routes.ts
│   ├── recovery.ts
│   ├── commands.ts
│   └── files.ts
│
├── scripts/
│   └── test-lib.mjs
│
├── proxy.ts
├── package.json
└── README.md
```

## Under the hood

### Route recovery

The recovery engine lives in `lib/recovery.ts` and uses the route registry in `lib/routes.ts`.

It supports:

- Exact route matching.
- Legacy URL aliases.
- Similarity matching using Levenshtein distance.
- A conservative fallback when no suitable destination is found.

For example:

| Requested URL | Suggested destination |
|---|---|
| `/projects` | `/work` |
| `/lab` | `/experiments` |
| `/journl` | `/journal` |
| `/about` | `/studio` |
| `/banana` | `/` |

The recovery engine suggests destinations instead of automatically redirecting visitors.

### Simulated command prompt

The command prompt is implemented as a safe, simulated environment.

Commands are matched against a predefined set of operations. They do not execute shell commands, launch processes or access the real filesystem.

### The real 404 response

Afterhours preserves actual HTTP 404 status codes for unknown URLs.

The implementation uses:

- `proxy.ts` to forward the requested pathname through a request header.
- `app/not-found.tsx` as the root not-found handler.
- `headers()` to retrieve the requested pathname and render the appropriate recovery information.

There is no catch-all route or automatic redirect that converts an unknown URL into a successful response.

### Testing HTTP status codes

Check the production build rather than relying exclusively on the development server.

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

Expected responses:

| URL | HTTP status |
|---|---|
| `/nope` | `404 Not Found` |
| `/a/b/c` | `404 Not Found` |
| `/` | `200 OK` |

---

## Design principles

A few decisions shaped the project:

- **Nostalgia without imitation:** Recreate the atmosphere of older computers while keeping the interface original.
- **Exploration over explanation:** Let visitors discover the story through interactions and files.
- **Real functionality:** The 404 is not just a visual mockup. Route suggestions, file browsing and command interactions are implemented.
- **Safety:** The simulated terminal never executes actual system commands.
- **Accessibility:** Keyboard navigation, mouse and touch interactions, and reduced-motion support are considered throughout the experience.
- **Lightweight architecture:** No unnecessary backend services or external dependencies.

## Credits and acknowledgements

**Fonts**

- [VT323](https://fonts.google.com/specimen/VT323) — Peter Hull
- [Courier Prime](https://fonts.google.com/specimen/Courier+Prime) — Courier Prime Project

Both fonts are distributed under the SIL Open Font License 1.1.

## AI disclosure

AI tools were used as part of the development process:

- **ChatGPT:** Initial concepts, architectural planning, creative direction and project development guidance.
- **Claude:** Initial project scaffold and implementation of the studio pages, recovery engine, 404 interface, file explorer, command parser and associated tests.

Final implementation, project decisions and integration were part of the development workflow.

---



*Somewhere in the old directory, a computer is still waiting for its next operator.*

`C:\MORROW\RECOVERY\_`
