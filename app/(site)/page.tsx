import Link from "next/link";
import { Window } from "@/components/site/Window";

export default function HomePage() {
  return (
    <main className="home-grid">
      <Window title="C:\MORROW\INDEX.HTM">
        <p className="eyebrow">Welcome · independent creative studio</p>
        <h1 className="page-title page-title--pitch">
          Morrow Studio is an independent creative practice.{" "}
          <span className="hl">
            We build identities, shape visual stories and experiment with the
            spaces where design and technology meet.
          </span>
        </h1>
        <p className="lede">
          Branding, visual identity, editorial design and digital experiments
          &mdash; made by a small team in a room full of type specimens. Have a
          look at <Link href="/work">the work</Link>, wander through the{" "}
          <Link href="/experiments">experiments</Link>, read the{" "}
          <Link href="/journal">journal</Link>, or{" "}
          <Link href="/contact">say hello</Link>.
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
    </main>
  );
}
