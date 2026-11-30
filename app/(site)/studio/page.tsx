import type { Metadata } from "next";
import Link from "next/link";
import { Window } from "@/components/site/Window";

export const metadata: Metadata = {
  title: "Studio",
  description: "A short history of Morrow Studio, independent since 1993.",
};

export default function StudioPage() {
  return (
    <main>
      <Window title="C:\MORROW\STUDIO\HISTORY.TXT">
        <p className="eyebrow">About · a short history</p>
        <h1 className="page-title">Studio</h1>
        <p className="lede">
          Who we are, how long we have been at it, and why the website has a few loose ends.
        </p>

        <div className="prose">
          <p>
            Morrow Studio began in 1993 as a couple of designers sharing one computer and a
            drawer of type specimens. It has remained independent ever since, and it still
            works across visual identity, branding, editorial design and digital experiments.
          </p>
        </div>

        <ol className="timeline">
          <li>
            <h2 className="timeline-year">1993</h2>
            <p>Two designers, one computer, one drawer of type specimens.</p>
          </li>
          <li>
            <h2 className="timeline-year">December 2003</h2>
            <p>
              We reorganised the website into new directories. Some of the forwarding notes for
              the old addresses were never completed.
            </p>
          </li>
          <li>
            <h2 className="timeline-year">Today</h2>
            <p>
              Still independent, still sketching the grid by hand, still working across identity,
              branding, editorial design and experiments.
            </p>
          </li>
        </ol>

        <p className="pull">We are fond of the loose ends, and still tidying them up.</p>

        <div className="btn-row">
          <Link href="/journal" className="btn95 btn95--primary">
            READ THE JOURNAL
          </Link>
          <Link href="/" className="btn95">
            BACK TO HOME
          </Link>
        </div>
      </Window>
    </main>
  );
}
