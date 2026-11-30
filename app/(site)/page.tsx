import Link from "next/link";
import { Window } from "@/components/site/Window";

const SECTIONS = [
  { href: "/work", name: "Selected Work", blurb: "Identities, magazines and an atlas of rivers." },
  { href: "/experiments", name: "Experiments", blurb: "Small, strange prototypes from the lab shelf." },
  { href: "/journal", name: "Journal", blurb: "Notes from the desk, including one about moving house." },
  { href: "/studio", name: "Studio", blurb: "Who we are and how we have worked since 1993." },
  { href: "/contact", name: "Contact", blurb: "Got something to make? Say hello." },
];

export default function HomePage() {
  return (
    <main className="home-grid">
      <Window title="C:\MORROW\INDEX.HTM">
        <p className="eyebrow">Morrow Studio — Independent creative practice.</p>
        <h1 className="page-title page-title--pitch">
          We build identities, shape visual stories and experiment with the spaces where{" "}
          <span className="hl">design and technology meet.</span>
        </h1>
        <p className="lede">
          Morrow Studio is an independent creative studio working across visual identity,
          branding, editorial design and digital experiments. Small team, sharp pencils, long
          lunches, and a habit of drawing the grid by hand first.
        </p>
        <div className="btn-row">
          <Link href="/work" className="btn95 btn95--primary">
            SEE THE WORK
          </Link>
          <Link href="/studio" className="btn95">
            ABOUT THE STUDIO
          </Link>
        </div>
      </Window>

      <Window title="SERVICES.LST">
        <div className="specimen" aria-hidden="true">
          <p className="specimen-big">Aa Gg</p>
          <p className="specimen-small">TYPE SPECIMEN 01 · DRAWER 3</p>
        </div>
        <h2 className="eyebrow" style={{ margin: "1.25rem 0 0" }}>
          What we do
        </h2>
        <ul className="services">
          <li>Visual identity</li>
          <li>Branding</li>
          <li>Editorial design</li>
          <li>Digital experiments</li>
        </ul>
      </Window>

      <Window title="C:\MORROW\EXPLORE.LST" className="home-explore">
        <h2 className="eyebrow" style={{ margin: 0 }}>
          Where to next
        </h2>
        <ul className="explore">
          {SECTIONS.map((s) => (
            <li key={s.href}>
              <Link href={s.href}>
                <strong>{s.name} →</strong>
                <span>{s.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Window>

      <Window title="README.TXT" className="home-aside">
        <p className="aside-note">
          <strong>A small secret.</strong> This studio website was reorganised in December 2003
          and the forwarding notes were never finished. If you follow an old address, such as{" "}
          {/* Plain anchor on purpose: /lab is an old address that does not exist, so it
              should load the real 404 page rather than a client-side navigation. */}
          <a href="/lab">/lab</a>, the old computer is still switched on. It would like some help.
        </p>
      </Window>
    </main>
  );
}
