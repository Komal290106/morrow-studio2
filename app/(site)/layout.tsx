import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";

// Shared layout for the six real studio pages. The 404 lives outside this group.
export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="site">
      <SiteNav />

      <div className="masthead">
        <p className="wordmark">
          <Link href="/">MORROW STUDIO</Link>
        </p>
        <p className="masthead-sub">independent creative studio · est. 1993</p>
        <p className="masthead-rule" aria-hidden="true">
          {"═".repeat(120)}
        </p>
      </div>

      <div className="site-main">{children}</div>

      <footer className="statusbar">
        <div className="statusbar-inner">
          <p>&copy; 1993&ndash;2026 Morrow Studio. A fictional studio.</p>
          <p>Visitor no. 004,093 (also fictional)</p>
          <p>Best viewed at 800&times;600, but fine at any size.</p>
        </div>
      </footer>
    </div>
  );
}
