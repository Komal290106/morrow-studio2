import type { Metadata } from "next";
import Link from "next/link";
import { Window } from "@/components/site/Window";

export const metadata: Metadata = {
  title: "Work",
  description: "Selected projects from Morrow Studio: identity, editorial design and digital experience.",
};

const PROJECTS = [
  {
    file: "PROJ_01.PRJ",
    title: "Saltmarsh Bakehouse",
    discipline: "Visual identity",
    body: "A wordmark, stamp and packaging system for a coastal bakery, drawn from tide tables and flour-sack lettering.",
    glyph: "SB",
  },
  {
    file: "PROJ_02.PRJ",
    title: "The Lantern Quarterly",
    discipline: "Editorial design",
    body: "Typography and layout for a small literary magazine, built around one serif, one margin and a lot of white space.",
    glyph: "Aa¶",
  },
  {
    file: "PROJ_03.PRJ",
    title: "Fieldnotes for Rivers",
    discipline: "Digital experience",
    body: "An interactive atlas where a charity's volunteers log river conditions and watch a shared map fill in.",
    glyph: "≈≈≈\n~≈~",
  },
];

export default function WorkPage() {
  return (
    <main>
      <Window title="C:\MORROW\WORK\">
        <p className="eyebrow">Selected projects · 3 files</p>
        <h1 className="page-title">Work</h1>
        <p className="lede">
          A few recent things we are proud of. Every one started on paper.
        </p>

        <ul className="card-grid" style={{ listStyle: "none", padding: 0 }}>
          {PROJECTS.map((p) => (
            <li key={p.file} className="card">
              <div className="card-bar" aria-hidden="true">
                <span>{p.file}</span>
                <span>◆</span>
              </div>
              <div className="card-thumb" aria-hidden="true">
                <p className="card-thumb-glyph">{p.glyph}</p>
              </div>
              <div className="card-body">
                <h2>{p.title}</h2>
                <span className="tag tag--hot">{p.discipline}</span>
                <p>{p.body}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="btn-row">
          <Link href="/contact" className="btn95 btn95--primary">
            START A PROJECT
          </Link>
          <Link href="/" className="btn95">
            BACK TO HOME
          </Link>
        </div>
      </Window>
    </main>
  );
}
