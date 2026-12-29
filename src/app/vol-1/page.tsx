import type { Metadata } from "next";
import Link from "next/link";
import AboutSection from "@/components/AboutSection";
import SaveSection from "@/components/SaveSection";
import SponsorsSection from "@/components/SponsorsSection";
import SiteFooter from "@/components/SiteFooter";
import { getSiteContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Vol. 1 recap — Sunset Jams: The Homecoming",
    description:
      "Sunset Jams Vol. 1: The Homecoming — Sunday 6 December 2026 at Mary Villas Event Centre, Accra. The flyers, the partners and the story. Vol. 2, The Motherland Experience, lands in March 2027.",
  };
}

export default async function VolOnePage() {
  const c = await getSiteContent();
  const t = c.teaser;
  return (
    <>
      <div className="recap-bar">
        <Link href="/">← {t.title} {t.titleAccent}</Link>
        <span>Vol. 2 · {t.month}</span>
      </div>
      <header className="recap-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="recap-logo" src="/logo.png" alt="Sunset Jams" width={900} height={362} />
        <span className="eyebrow">Vol. 1 · The Homecoming</span>
        <h1>
          That was <span className="script">the Homecoming.</span>
        </h1>
        <p>
          Sunday, 6 December 2026 · Mary Villas Event Centre, Accra. Thank you to everyone who came through, and to the
          partners who made it happen.
        </p>
      </header>
      <main>
        <AboutSection c={c.about} />
        <SaveSection c={c.save} />
        <SponsorsSection c={c.sponsors} />
        <section className="recap-next">
          <div className="wrap">
            <span className="eyebrow">Up next · {t.month}</span>
            <h2>
              {t.title} <span className="script">{t.titleAccent}</span>
            </h2>
            <p>{t.tagline}. Join the list and be first when tickets and merch drop.</p>
            <Link className="btn btn-primary" href="/#notify">
              Get notified
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter c={c.footer} />
    </>
  );
}
