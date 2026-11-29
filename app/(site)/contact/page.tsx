import type { Metadata } from "next";
import Link from "next/link";
import { Window } from "@/components/site/Window";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach Morrow Studio (a fictional project placeholder).",
};

export default function ContactPage() {
  return (
    <main>
      <Window title="C:\MORROW\CONTACT.CRD">
        <p className="eyebrow">Say hello</p>
        <h1 className="page-title">Contact</h1>
        <p className="lede">
          Got an identity to build, a magazine to set or a strange idea that needs a home? We
          like hearing about all three. Tell us a little about it and what you are hoping for.
        </p>

        <div className="bizcard">
          <p className="bizcard-name">Morrow Studio · Enquiries</p>
          <code className="bizcard-email">hello@morrow.studio</code>
          <p style={{ margin: 0 }}>
            <span className="tag tag--hot">Fictional project contact placeholder</span>
          </p>
          <p style={{ margin: "0.75rem 0 0" }}>
            This address is part of a fictional project. It is not a working inbox.
          </p>
        </div>

        <div className="btn-row">
          <Link href="/" className="btn95 btn95--primary">
            BACK TO HOME
          </Link>
        </div>
      </Window>
    </main>
  );
}
