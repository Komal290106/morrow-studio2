"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KNOWN_ROUTES, ROUTE_LABELS } from "@/lib/routes";

/** Mac-style menu bar. A client component only to mark the current page. */
export function SiteNav() {
  const pathname = usePathname();

  return (
    <header className="menubar">
      <nav className="menubar-inner" aria-label="Main">
        <Link href="/" className="menubar-logo">
          ◆ MORROW
        </Link>
        <ul className="menubar-links">
          {KNOWN_ROUTES.map((href) => (
            <li key={href}>
              <Link href={href} aria-current={pathname === href ? "page" : undefined}>
                {ROUTE_LABELS[href]}
              </Link>
            </li>
          ))}
        </ul>
        <p className="menubar-date" style={{ margin: 0 }}>
          LAST TIDIED 08 DEC 2003
        </p>
      </nav>
    </header>
  );
}
