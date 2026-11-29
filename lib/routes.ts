/**
 * Central route registry for the six real Morrow Studio pages.
 * Every destination the recovery engine recommends comes from here, so a
 * suggestion can never point at a page that does not exist.
 */

export const KNOWN_ROUTES = [
  "/",
  "/work",
  "/experiments",
  "/journal",
  "/studio",
  "/contact",
] as const;

export type KnownRoute = (typeof KNOWN_ROUTES)[number];

/** Human labels, also used by the studio navigation. */
export const ROUTE_LABELS: Record<KnownRoute, string> = {
  "/": "Home",
  "/work": "Work",
  "/experiments": "Experiments",
  "/journal": "Journal",
  "/studio": "Studio",
  "/contact": "Contact",
};

/**
 * Old (pre-December-2003) section names and where they live now.
 * A Map, not an object literal, so keys like "constructor" or "__proto__"
 * can never resolve through the prototype chain.
 */
export const ROUTE_ALIASES: ReadonlyMap<string, KnownRoute> = new Map<
  string,
  KnownRoute
>([
  ["projects", "/work"],
  ["portfolio", "/work"],
  ["lab", "/experiments"],
  ["notes", "/journal"],
  ["about", "/studio"],
  ["team", "/studio"],
  ["hello", "/contact"],
  ["enquiries", "/contact"],
]);

const ROUTE_SET: ReadonlySet<string> = new Set(KNOWN_ROUTES);

export function isKnownRoute(value: string): value is KnownRoute {
  return ROUTE_SET.has(value);
}
