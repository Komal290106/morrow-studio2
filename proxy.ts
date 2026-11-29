import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16 "proxy" (the successor to middleware).
 *
 * It does exactly one thing: copy the requested pathname into a request
 * header so app/not-found.tsx can render the real URL on the server.
 * (A not-found page does not receive the pathname as a prop, and without
 * this it would be prerendered as "/_not-found".)
 *
 * It never redirects or rewrites, so unknown URLs keep their genuine 404.
 * The incoming header is always overwritten, so clients cannot spoof it.
 */
export const PATHNAME_HEADER = "x-morrow-pathname";

export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set(PATHNAME_HEADER, request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // Skip static assets; everything else, including unknown URLs, passes through.
  matcher: ["/((?!_next/static|_next/image|icon.png|favicon.ico).*)"],
};
