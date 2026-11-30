// Runs the pure lib/ tests with Node's built-in test runner.
// TypeScript (already a devDependency) transpiles lib/*.ts to a temp folder,
// so no extra packages are needed.  Usage: npm test
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = mkdtempSync(join(tmpdir(), "morrow-lib-"));
for (const f of readdirSync(join(root, "lib")).filter((f) => f.endsWith(".ts"))) {
  const src = readFileSync(join(root, "lib", f), "utf8");
  const js = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  writeFileSync(join(out, f.replace(/\.ts$/, ".js")), js);
}
const require = createRequire(import.meta.url);
const { recoverRoute, normalizePath } = require(join(out, "recovery.js"));
const { runCommand, INITIAL_PUZZLE_STATE, visibleFiles } = require(join(out, "commands.js"));
const { FILES, LAST_COMMAND } = require(join(out, "files.js"));
const { KNOWN_ROUTES } = require(join(out, "routes.js"));
const Progress = require(join(out, "recovery-progress.js"));
const Sorter = require(join(out, "file-sorter.js"));
const Sweeper = require(join(out, "disk-sweeper.js"));
const Racer = require(join(out, "type-racer.js"));

const r = (p) => recoverRoute(p);
const expectRoute = (p, path, type) => {
  const res = r(p);
  assert.equal(res.suggestedPath, path, `${p} -> path`);
  assert.equal(res.matchType, type, `${p} -> type`);
  assert.ok(res.confidence >= 0 && res.confidence <= 1);
  return res;
};

test("exact match", () => {
  assert.equal(expectRoute("/work", "/work", "exact").confidence, 1);
  for (const route of KNOWN_ROUTES) expectRoute(route, route, "exact");
});

test("aliases, nested aliases, case-insensitive", () => {
  const aliases = { projects: "/work", portfolio: "/work", lab: "/experiments", notes: "/journal", about: "/studio", team: "/studio", hello: "/contact", enquiries: "/contact" };
  for (const [a, route] of Object.entries(aliases)) expectRoute("/" + a, route, "alias");
  expectRoute("/projects/old-branding", "/work", "alias");
  expectRoute("/lab/type-test", "/experiments", "alias");
  expectRoute("/about/history", "/studio", "alias");
  expectRoute("/ABOUT", "/studio", "alias");
  assert.equal(r("/projects").confidence, 0.95);
});

test("similarity is meaningful but conservative", () => {
  expectRoute("/wrk", "/work", "similarity");
  expectRoute("/journl", "/journal", "similarity");
  expectRoute("/experiments-old", "/experiments", "similarity");
  expectRoute("/contacts", "/contact", "similarity");
  expectRoute("/stduio", "/studio", "similarity");
  for (const bad of ["/banana", "/xyz", "/zzz/yy", "/index.php", "/wp-admin", "/a/b/c", "/hellooooo-world-page"]) {
    const res = expectRoute(bad, "/", "fallback");
    assert.equal(res.confidence, 0);
  }
});

test("normalisation: empty, slashes, query, hash, malformed", () => {
  assert.equal(r("").matchType, "exact");
  assert.equal(r("").requestedPath, "/");
  assert.equal(r("work").suggestedPath, "/work");
  expectRoute("/work/", "/work", "exact");
  expectRoute("/work?x=1#top", "/work", "exact");
  expectRoute("/wrk?x=1", "/work", "similarity");
  assert.equal(r("/Projects/Old?x=1#y").requestedPath, "/Projects/Old");
  assert.equal(normalizePath("//a///b//").display, "/a/b");
  assert.equal(r("/%E0%A4%A").suggestedPath, "/");
  assert.equal(r(undefined).suggestedPath, "/");
  assert.equal(r(null).suggestedPath, "/");
  assert.equal(r("/../../etc/passwd").suggestedPath, "/");
  assert.equal(r("/constructor").suggestedPath, "/");
  assert.equal(r("/__proto__").suggestedPath, "/");
  assert.ok(r("/" + "a".repeat(5000)).requestedPath.length <= 201);
});

test("every suggestion comes from the registry", () => {
  for (const p of ["/x", "/work/a", "/lab", "/wrk", "/?", "///", "/%00", "/journal/2003"]) {
    assert.ok(KNOWN_ROUTES.includes(r(p).suggestedPath), p);
  }
});

const run = (cmd, s = INITIAL_PUZZLE_STATE) => runCommand(cmd, s);

test("files: four visible, hidden one absent until revealed", () => {
  assert.deepEqual(visibleFiles(INITIAL_PUZZLE_STATE).map((f) => f.name), ["MIGRATION_MEMO.TXT", "STUDIO_NOTES.TXT", "LAST_SESSION.TXT", "REDIRECT.TXT"]);
  assert.equal(visibleFiles({ ...INITIAL_PUZZLE_STATE, hiddenRevealed: true }).length, 5);
  assert.ok(FILES.find((f) => f.name === "LAST_SESSION.TXT").content.endsWith(LAST_COMMAND));
  assert.equal(LAST_COMMAND, "ATTRIB -R C:\\MORROW\\RECOVERY\\RED");
});

test("puzzle: short and full unlock commands", () => {
  for (const cmd of ["attrib -r redirect.txt", "ATTRIB -R REDIRECT.TXT", "  Attrib   -R   redirect.txt  ", "ATTRIB -R C:\\MORROW\\RECOVERY\\REDIRECT.TXT", "attrib -r c:/morrow/recovery/redirect.txt"]) {
    const res = run(cmd);
    assert.equal(res.next?.unlocked, true, cmd);
  }
});

test("puzzle: wrong commands never unlock", () => {
  for (const cmd of [LAST_COMMAND, "attrib -r red", "attrib redirect.txt", "attrib +r redirect.txt", "attrib -r", "attrib -r nothing.txt", "attrib -r d:\\other\\redirect.txt", "attrib -r redirect.txt extra", "del redirect.txt", "type redirect.txt", "rm -rf /", "attrib -r ..\\redirect.txt"]) {
    const res = run(cmd);
    assert.notEqual(res.next?.unlocked, true, cmd);
  }
  assert.match(run(LAST_COMMAND).lines.join(" "), /File not found - RED/);
});

test("type: locked denied, unlocked readable, hidden gated", () => {
  assert.match(run("type redirect.txt").lines.join("\n"), /Access denied/);
  const unlocked = { ...INITIAL_PUZZLE_STATE, unlocked: true };
  assert.match(run("type redirect.txt", unlocked).lines.join("\n"), /Please help them find their way\./);
  assert.match(run("type last_session.txt").lines.join("\n"), /ATTRIB -R C:\\MORROW\\RECOVERY\\RED/);
  assert.match(run("type .webmstr").lines.join("\n"), /File not found/);
  assert.match(run("type .webmstr", { ...INITIAL_PUZZLE_STATE, hiddenRevealed: true }).lines.join("\n"), /hidden file/);
  assert.match(run("type").lines.join(" "), /Required parameter/);
});

test("dir, dir /a, help, scandisk, cls, exit, unknown", () => {
  assert.doesNotMatch(run("dir").lines.join("\n"), /WEBMSTR/);
  assert.equal(run("dir").next, undefined);
  const a = run("DIR /A");
  assert.match(a.lines.join("\n"), /\.WEBMSTR/);
  assert.equal(a.next.hiddenRevealed, true);
  const help = run("help").lines.join("\n");
  for (const w of ["DIR", "DIR /A", "TYPE [FILENAME]", "ATTRIB -R REDIRECT.TXT", "SCANDISK", "CLS", "EXIT"]) assert.ok(help.includes(w), w);
  assert.match(run("scandisk").lines.join("\n"), /Hint/);
  assert.equal(run("cls").clear, true);
  assert.equal(run("exit").exit, true);
  const unk = run("banana split");
  assert.match(unk.lines.join("\n"), /Bad command/);
  assert.deepEqual(run("   ").lines, []);
  assert.doesNotThrow(() => run("\u0000\u202e%s%n{{}}<script>".repeat(30)));
});

test("input is never executed: parser is pure", () => {
  const src = readFileSync(join(root, "lib", "commands.ts"), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(src, /child_process|\beval\(|new Function|require\(|from "node:|exec\(|spawn/);
});

// ---------------------------------------------------------------------------
// Phase 7: recovery progress and the three games
// ---------------------------------------------------------------------------

// Small seeded generator so the game tests are repeatable.
function lcg(seed) {
  let s = seed >>> 0;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}

test("progress: malformed storage is treated as no progress", () => {
  assert.deepEqual(Progress.parseProgress(null), Progress.EMPTY_PROGRESS);
  for (const junk of ["", "{", "null", "[]", "42", '{"done":"x"}', '{"done":[1,{}]}', '{"done":["nope"]}']) {
    assert.equal(Progress.countComplete(Progress.parseProgress(junk)), 0, junk);
  }
});

test("progress: completion is sticky, round-trips and unlocks only when all three are done", () => {
  let p = Progress.completeTask(Progress.EMPTY_PROGRESS, "disk-sweeper");
  assert.equal(Progress.countComplete(p), 1);
  assert.equal(Progress.completeTask(p, "disk-sweeper"), p);
  const back = Progress.parseProgress(Progress.serializeProgress(p));
  assert.equal(back["disk-sweeper"], true);
  assert.equal(back["file-sorter"], false);
  assert.ok(!Progress.isAllComplete(p));
  p = Progress.completeTask(Progress.completeTask(p, "file-sorter"), "type-racer");
  assert.ok(Progress.isAllComplete(p));
  assert.ok(Progress.isAllComplete(Progress.parseProgress(Progress.serializeProgress(p))));
  assert.equal(Progress.TASKS.length, 3);
});

test("file sorter: wrong drops change nothing, right drops finish the job", () => {
  assert.ok(Sorter.SORT_FILES.length >= 6 && Sorter.SORT_FILES.length <= 8);
  const folders = new Set(Sorter.FOLDERS.map((f) => f.id));
  for (const f of Sorter.SORT_FILES) assert.ok(folders.has(f.dest), f.name);
  let placed = {};
  const wrong = Sorter.tryPlace(placed, "logo", "/work");
  assert.equal(wrong.ok, false);
  assert.equal(wrong.placed, placed);
  assert.equal(Sorter.tryPlace(placed, "nope", "/work").file, null);
  for (const f of Sorter.SORT_FILES) {
    assert.ok(!Sorter.isSorted(placed));
    const res = Sorter.tryPlace(placed, f.id, f.dest);
    assert.ok(res.ok, f.name);
    placed = res.placed;
  }
  assert.ok(Sorter.isSorted(placed));
  assert.equal(Sorter.filesIn(placed, "/studio").length, 2);
});

test("disk sweeper: first reveal is always safe and opens a patch", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rng = lcg(seed);
    for (let first = 0; first < Sweeper.SIZE * Sweeper.SIZE; first += 5) {
      let s = Sweeper.reveal(Sweeper.newState(), first, rng);
      assert.notEqual(s.status, "lost");
      assert.equal(s.cells.filter((c) => c.mine).length, Sweeper.MINES);
      assert.ok(!s.cells[first].mine);
      for (const n of Sweeper.neighborsOf(first)) assert.ok(!s.cells[n].mine);
      s.cells.forEach((c, i) =>
        assert.equal(c.adj, Sweeper.neighborsOf(i).filter((n) => s.cells[n].mine).length),
      );
      // Revealing every safe sector must win.
      for (let i = 0; i < s.cells.length; i++) if (!s.cells[i].mine) s = Sweeper.reveal(s, i, rng);
      assert.equal(s.status, "won");
    }
  }
});

test("disk sweeper: loss reveals the board and freezes it; flags win only when exact", () => {
  let s = Sweeper.reveal(Sweeper.newState(), 0, lcg(7));
  const mine = s.cells.findIndex((c) => c.mine);
  const lost = Sweeper.reveal(s, mine);
  assert.equal(lost.status, "lost");
  assert.equal(lost.exploded, mine);
  assert.ok(lost.cells.every((c) => c.revealed));
  assert.equal(Sweeper.reveal(lost, 0), lost);

  // Flagging a safe sector too blocks the flag win, and flagged sectors are protected.
  let t = Sweeper.reveal(Sweeper.newState(), 0, lcg(13));
  const safeHidden = t.cells.findIndex((c) => !c.mine && !c.revealed);
  if (t.status !== "won" && safeHidden >= 0) {
    t = Sweeper.toggleFlag(t, safeHidden);
    t.cells.forEach((c, i) => { if (c.mine) t = Sweeper.toggleFlag(t, i); });
    assert.equal(t.status, "playing");
    assert.equal(Sweeper.reveal(t, safeHidden), t);
    t = Sweeper.toggleFlag(t, safeHidden);
    assert.equal(t.status, "won");
  }
  // Flags before the first reveal are allowed and do not start the game.
  let u = Sweeper.toggleFlag(Sweeper.newState(), 3);
  assert.equal(u.cells[3].flagged, true);
  assert.equal(u.status, "ready");
});

test("type racer: scoring, accuracy threshold and word flow", () => {
  assert.equal(Racer.GOAL_WORDS, 8);
  assert.equal(Racer.TIME_LIMIT_SECONDS, 45);
  assert.equal(Racer.MIN_ACCURACY, 80);
  const run = Racer.startRun(lcg(5));
  assert.equal(run.words.length, 8);
  assert.equal(new Set(run.words).size, 8);
  assert.deepEqual(Racer.scoreInput("ABC", "", "AX"), { typed: 2, correct: 1 });
  assert.deepEqual(Racer.scoreInput("ABC", "AX", "A"), { typed: 0, correct: 0 });

  let cur = run;
  let done = 0;
  let finished = false;
  for (const w of run.words) {
    for (let i = 1; i <= w.length; i++) {
      const res = Racer.applyInput(cur, w.slice(0, i).toLowerCase());
      cur = res.run;
      if (res.wordDone) done++;
      finished = res.finished;
    }
  }
  assert.equal(done, 8);
  assert.ok(finished);
  assert.equal(Racer.accuracyPct(cur), 100);
  assert.ok(Racer.meetsAccuracy(cur));

  assert.equal(Racer.accuracyPct({ typed: 0, correct: 0 }), 100);
  assert.ok(Racer.meetsAccuracy({ typed: 5, correct: 4 }));
  assert.ok(!Racer.meetsAccuracy({ typed: 10, correct: 7 }));
  assert.equal(Racer.accuracyPct({ typed: 7, correct: 5 }), 71);

  // A typo costs accuracy but backspacing is free, and the word still completes.
  const start = Racer.startRun(() => 0.5);
  const w = start.words[0];
  let r1 = Racer.applyInput(start, "Z");
  assert.equal(r1.run.typed, 1);
  assert.equal(r1.run.correct, 0);
  r1 = Racer.applyInput(r1.run, "");
  assert.equal(r1.run.typed, 1);
  assert.ok(Racer.applyInput(start, w.toLowerCase() + "xxx").wordDone);
});

test("the real HTTP 404 plumbing is untouched", () => {
  const strip = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const proxy = strip(readFileSync(join(root, "proxy.ts"), "utf8"));
  assert.match(proxy, /NextResponse\.next\(/);
  assert.doesNotMatch(proxy, /redirect|rewrite/);
  const nf = strip(readFileSync(join(root, "app", "not-found.tsx"), "utf8"));
  assert.match(nf, /headers\(\)/);
  assert.match(nf, /AfterhoursTerminal/);
  assert.doesNotMatch(nf, /redirect\(|permanentRedirect|notFound\(/);
  // No catch-all route may exist: it would answer unknown URLs with 200.
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
      d.isDirectory() ? [d.name, ...walk(join(dir, d.name))] : [],
    );
  for (const name of walk(join(root, "app"))) assert.doesNotMatch(name, /^\[\[?\.\.\./, name);
});
