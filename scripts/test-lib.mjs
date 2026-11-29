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
