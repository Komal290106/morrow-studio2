/**
 * URL recovery engine. Pure functions, no UI, no side effects.
 *
 * It only ever SUGGESTS a destination from the route registry. It never
 * redirects, and arbitrary input can never create a destination of its own.
 */

import {
  KNOWN_ROUTES,
  ROUTE_ALIASES,
  isKnownRoute,
  type KnownRoute,
} from "./routes";

export type MatchType = "exact" | "alias" | "similarity" | "fallback";

export interface RecoveryResult {
  /** The path the visitor asked for, cleaned for display (case preserved). */
  requestedPath: string;
  suggestedPath: KnownRoute;
  matchType: MatchType;
  /** 0 to 1. */
  confidence: number;
}

const MAX_DISPLAY_LENGTH = 200;
const ALIAS_CONFIDENCE = 0.95;
const SECTION_CONFIDENCE = 0.9;
const SIMILARITY_CAP = 0.9;
const TOKEN_CONFIDENCE = 0.8;
const MIN_SIMILARITY_CONFIDENCE = 0.6;

export interface NormalizedPath {
  /** Cleaned for display: leading slash, no query/hash/trailing slash, case kept. */
  display: string;
  /** Lower-cased path segments used for matching. */
  segments: string[];
}

/**
 * Accepts paths with or without a leading slash, strips query strings and
 * hash fragments and trailing slashes, and copes with empty or malformed input.
 */
export function normalizePath(input: unknown): NormalizedPath {
  let raw = typeof input === "string" ? input : "";

  // Query and hash first, so "?" or "#" inside them cannot confuse later steps.
  raw = raw.split("#")[0].split("?")[0];

  // Decode percent-escapes, but keep the raw text if it is malformed (e.g. "%E0%A4%A").
  try {
    raw = decodeURIComponent(raw);
  } catch {
    /* keep raw */
  }

  raw = raw
    .replace(/[\u0000-\u001f\u007f]/g, "") // control characters
    .replace(/\\/g, "/") // Windows-style separators
    .trim()
    .replace(/\/{2,}/g, "/"); // collapse "//"

  if (raw.length > MAX_DISPLAY_LENGTH) {
    raw = raw.slice(0, MAX_DISPLAY_LENGTH);
  }

  if (!raw.startsWith("/")) raw = "/" + raw;
  if (raw.length > 1) raw = raw.replace(/\/+$/, "") || "/";

  const segments = raw
    .toLowerCase()
    .split("/")
    .filter((s) => s.length > 0 && s !== "." && s !== "..");

  return { display: raw, segments };
}

/** Classic Levenshtein edit distance (insert, delete, substitute). */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[b.length];
}

/** Names we can fuzzy-match against: section routes plus the old aliases. */
const SIMILARITY_TARGETS: ReadonlyArray<readonly [string, KnownRoute]> = [
  ...KNOWN_ROUTES.filter((r) => r !== "/").map(
    (r) => [r.slice(1), r] as const,
  ),
  ...Array.from(ROUTE_ALIASES.entries()).map(([k, v]) => [k, v] as const),
];

function maxAllowedDistance(length: number): number {
  if (length <= 4) return 1;
  if (length <= 8) return 2;
  return 3;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

function findSimilar(
  segment: string,
): { route: KnownRoute; confidence: number } | null {
  if (segment.length < 3) return null;

  let best: { route: KnownRoute; confidence: number } | null = null;
  const consider = (route: KnownRoute, confidence: number) => {
    if (confidence < MIN_SIMILARITY_CONFIDENCE) return;
    if (!best || confidence > best.confidence) best = { route, confidence };
  };

  // "experiments-old", "work_2002": a known name sitting between separators.
  const tokens = segment.split(/[-_.\s]+/).filter(Boolean);
  const hasTokens = tokens.length > 1;

  for (const [name, route] of SIMILARITY_TARGETS) {
    // Edit distance against the whole segment.
    const dist = levenshtein(segment, name);
    if (dist <= maxAllowedDistance(Math.max(segment.length, name.length))) {
      const similarity = 1 - dist / Math.max(segment.length, name.length);
      consider(route, round2(Math.min(SIMILARITY_CAP, similarity)));
    }

    if (hasTokens && tokens.includes(name)) {
      consider(route, TOKEN_CONFIDENCE);
    }

    // Unfinished typing: "stud", "journ". Needs real coverage of the name.
    if (
      segment.length >= 4 &&
      segment.length < name.length &&
      name.startsWith(segment) &&
      segment.length / name.length >= 0.5
    ) {
      consider(route, round2(0.5 + 0.3 * (segment.length / name.length)));
    }
  }

  return best;
}

export function recoverRoute(pathname: string): RecoveryResult {
  const { display, segments } = normalizePath(pathname);
  const result = (
    suggestedPath: KnownRoute,
    matchType: MatchType,
    confidence: number,
  ): RecoveryResult => ({
    requestedPath: display,
    suggestedPath,
    matchType,
    confidence,
  });

  // 1. Exact (case-insensitive, trailing slash already removed).
  const joined = "/" + segments.join("/");
  if (isKnownRoute(joined)) return result(joined, "exact", 1);

  const first = segments[0];

  if (first !== undefined) {
    // 2. Alias, including nested paths: /projects/old-branding -> /work.
    const alias = ROUTE_ALIASES.get(first);
    if (alias) return result(alias, "alias", ALIAS_CONFIDENCE);

    // A real section with an unknown child: /work/old-thing -> /work.
    const section = ("/" + first) as string;
    if (isKnownRoute(section)) {
      return result(section, "alias", SECTION_CONFIDENCE);
    }

    // 3. Conservative similarity on the first segment.
    const similar = findSimilar(first);
    if (similar) {
      return result(similar.route, "similarity", similar.confidence);
    }
  }

  // 4. Nothing meaningful: point at Home with zero confidence.
  return result("/", "fallback", 0);
}
