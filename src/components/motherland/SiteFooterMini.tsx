import type { SiteContent } from "@/lib/content";
import { phoneLinks, safeUrl } from "@/lib/content";
import { InstagramIcon, FacebookIcon, XIcon, TikTokIcon } from "../icons";

export default function SiteFooterMini({ footer, phones }: { footer: SiteContent["footer"]; phones: string }) {
  const socials = [
    { href: safeUrl(footer.instagram), icon: <InstagramIcon />, label: "Instagram" },
    { href: safeUrl(footer.facebook), icon: <FacebookIcon />, label: "Facebook" },
    { href: safeUrl(footer.x), icon: <XIcon />, label: "X" },
    { href: safeUrl(footer.tiktok), icon: <TikTokIcon />, label: "TikTok" },
  ].filter((s) => s.href);
  const nums = phoneLinks(phones);
  return (
    <footer className="ml-foot">
      {socials.length > 0 && (
        <div className="ml-socials">
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noopener" aria-label={s.label}>
              {s.icon}
            </a>
          ))}
        </div>
      )}
      {nums.length > 0 && (
        <p className="ml-phones">
          Enquiries:{" "}
          {nums.map((n, i) => (
            <span key={n.tel}>
              {i > 0 && " · "}
              <a href={`tel:${n.tel}`}>{n.label}</a>
            </span>
          ))}
        </p>
      )}
      <p className="ml-copy">
        {footer.copyright.replace(/·\s*Sunset Jams Vol\. 1/i, "· Sunset Jams")} <span>{footer.hashtag}</span>
      </p>
    </footer>
  );
}
