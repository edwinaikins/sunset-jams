import type { Metadata } from "next";
import Link from "next/link";
import Countdown from "@/components/motherland/Countdown";
import WaitlistForm from "@/components/motherland/WaitlistForm";
import SiteFooterMini from "@/components/motherland/SiteFooterMini";
import { getSiteContent } from "@/lib/content-store";
import { paragraphs, safeUrl } from "@/lib/content";

// Content is edited from /admin/content, so render on every request.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { teaser } = await getSiteContent();
  const flyer = safeUrl(teaser.flyerUrl);
  return {
    title: teaser.metaTitle,
    description: teaser.metaDescription,
    openGraph: {
      title: teaser.metaTitle,
      description: teaser.metaDescription,
      images: flyer ? [{ url: flyer, alt: teaser.flyerAlt }] : undefined,
    },
    twitter: { card: "summary_large_image", title: teaser.metaTitle, description: teaser.metaDescription },
  };
}

export default async function HomePage() {
  const c = await getSiteContent();
  const t = c.teaser;
  const flyer = safeUrl(t.flyerUrl);
  const recapImg = safeUrl(c.save.imageUrl) || safeUrl(c.about.imageUrl);
  const shareText = `${t.eyebrow} ${t.title} ${t.titleAccent} — ${t.month}. Join the list to be first when tickets drop:`;

  return (
    <div className="ml">
      <div className="ml-bg" aria-hidden="true" />
      <div className="ml-kente ml-kente-l" aria-hidden="true" />
      <div className="ml-kente ml-kente-r" aria-hidden="true" />

      <header className="ml-top">
        <Link href="/" className="ml-brand" aria-label="Sunset Jams home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Sunset Jams" width={900} height={362} />
        </Link>
        <nav className="ml-top-links">
          <Link href="/vol-1">Vol. 1 recap</Link>
          <a href="#notify" className="ml-top-cta">
            Get notified
          </a>
        </nav>
      </header>

      <main className="ml-hero">
        <div className="ml-head">
          <span className="ml-eyebrow">{t.eyebrow}</span>
          <h1>
            <span className="ml-title">{t.title}</span>
            {t.titleAccent && <span className="ml-accent">{t.titleAccent}</span>}
          </h1>
          {t.tagline && <p className="ml-tagline">{t.tagline}</p>}
          {t.month && (
            <p className="ml-month">
              <span className="ml-flagline" aria-hidden="true" />
              {t.month}
            </p>
          )}
          {t.motto && <p className="ml-motto">{t.motto}</p>}
          {paragraphs(t.intro).map((p, i) => (
            <p className="ml-intro" key={i}>
              {p}
            </p>
          ))}
        </div>

        {flyer && (
          <figure className="ml-flyer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={flyer} alt={t.flyerAlt} width={1170} height={1280} />
          </figure>
        )}

        <div className="ml-action">
          <Countdown to={t.countdownTo} label={t.countdownLabel} />
          <WaitlistForm
            heading={t.formHeading}
            intro={t.formIntro}
            buttonLabel={t.buttonLabel}
            success={t.success}
            shareText={shareText}
          />
        </div>
      </main>

      <section className="ml-recap">
        <Link href="/vol-1" className="ml-recap-card">
          {recapImg && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={recapImg} alt="" width={1080} height={1920} />
          )}
          <div>
            <span className="ml-eyebrow">Vol. 1 · The Homecoming</span>
            <h2>{t.recapHeading}</h2>
            <p>{t.recapBody}</p>
            <span className="ml-recap-btn">
              {t.recapLabel} <span aria-hidden="true">→</span>
            </span>
          </div>
        </Link>
      </section>

      <SiteFooterMini footer={c.footer} phones={c.packages.phones} />
    </div>
  );
}
