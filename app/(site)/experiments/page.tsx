import type { Metadata } from "next";
import Link from "next/link";
import { Window } from "@/components/site/Window";

export const metadata: Metadata = {
  title: "Experiments",
  description: "Small, strange prototypes from the Morrow Studio lab.",
};

const EXPERIMENTS = [
  {
    file: "PROTO_A.EXE",
    title: "Kerning Court",
    status: "Prototype",
    body: "A two-player typography game: nudge letters into place and let a stranger judge your spacing.",
    glyph: "A<>V",
  },
  {
    file: "PROTO_B.EXE",
    title: "Slow Mail",
    status: "Prototype",
    body: "A tiny tool that holds your message for a day before sending, so you can reread it tomorrow.",
    glyph: "✉ 24h",
  },
  {
    file: "PROTO_C.EXE",
    title: "Margin Notes",
    status: "Prototype",
    body: "A browser toy that turns any article's margins into a scrapbook of your own scribbles.",
    glyph: "|~ ~|",
  },
];

export default function ExperimentsPage() {
  return (
    <main>
      <Window title="C:\MORROW\LAB\">
        <p className="eyebrow">Works in progress · 3 prototypes</p>
        <h1 className="page-title">Experiments</h1>
        <p className="lede">
          The lab is a shelf, a kettle and a lot of half-finished ideas. These are the ones
          that got far enough to name.
        </p>

        <ul className="card-grid" style={{ listStyle: "none", padding: 0 }}>
          {EXPERIMENTS.map((e) => (
            <li key={e.file} className="card">
              <div className="card-bar" aria-hidden="true">
                <span>{e.file}</span>
                <span>▲</span>
              </div>
              <div className="card-thumb" aria-hidden="true">
                <p className="card-thumb-glyph card-thumb-glyph--small">{e.glyph}</p>
              </div>
              <div className="card-body">
                <h2>{e.title}</h2>
                <span className="tag">{e.status}</span>
                <p>{e.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="btn-row">
          <Link href="/work" className="btn95 btn95--primary">
            SEE THE FINISHED WORK
          </Link>
          <Link href="/" className="btn95">
            BACK TO HOME
          </Link>
        </div>
      </Window>
    </main>
  );
}
