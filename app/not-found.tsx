import type { Metadata } from "next";
import { headers } from "next/headers";
import { AfterhoursTerminal } from "@/components/AfterhoursTerminal";

// Static metadata only. No Suspense, loading boundary or streaming here:
// that keeps the response a genuine HTTP 404.
export const metadata: Metadata = {
  title: "Page not found | Morrow Studio",
  description: "This page was moved. Nobody finished the note.",
};

// Must match proxy.ts. Duplicated as a literal because proxy.ts is a
// separate runtime entry point and should not be imported from app code.
const PATHNAME_HEADER = "x-morrow-pathname";

// Root not-found handler: sits outside the (site) layout on purpose.
// The pathname comes from a header set by proxy.ts, so the requested URL,
// best guess and Home link are all in the server-rendered HTML.
export default async function NotFound() {
  const requested = (await headers()).get(PATHNAME_HEADER) ?? undefined;
  return <AfterhoursTerminal serverPathname={requested} />;
}
