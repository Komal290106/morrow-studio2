import type { Metadata } from "next";
import Link from "next/link";
import { Window } from "@/components/site/Window";

export const metadata: Metadata = {
  title: "Journal",
  description: "Notes from the Morrow Studio desk.",
};

const ENTRIES = [
  {
    iso: "2026-11-03",
    date: "3 November 2026",
    title: "Why we still sketch the grid by hand",
    body: "Before any layout goes near a screen, we rule it up on paper. A short note on what the pencil catches that the software forgives.",
    archive: false,
  },
  {
    iso: "2003-12-08",
    date: "8 December 2003",
    title: "Moving the website, December 2003",
    body: "We spent the evening reorganising the site into new directories. Most pages found their new homes; the forwarding notes for the old addresses are still on the to-do list.",
    archive: true,
  },
];

export default function JournalPage() {
  return (
    <main>
      <Window title="C:\MORROW\JOURNAL\">
        <p className="eyebrow">Notes from the desk · 2 entries</p>
        <h1 className="page-title">Journal</h1>
        <p className="lede">
          Short notes on how we work, what we are making and what we forgot to finish.
        </p>

        <ol className="entries">
          {ENTRIES.map((e) => (
            <li key={e.iso}>
              <article className="entry">
                <div>
                  <time className="entry-date" dateTime={e.iso}>
                    {e.date}
                  </time>
                  {e.archive && (
                    <p style={{ margin: "0.5rem 0 0" }}>
                      <span className="tag">Archive</span>
                    </p>
                  )}
                </div>
                <div>
                  <h2>{e.title}</h2>
                  <p>{e.body}</p>
                </div>
              </article>
            </li>
          ))}
        </ol>

        <div className="btn-row">
          <Link href="/studio" className="btn95 btn95--primary">
            ABOUT THE STUDIO
          </Link>
          <Link href="/" className="btn95">
            BACK TO HOME
          </Link>
        </div>
      </Window>
    </main>
  );
}
