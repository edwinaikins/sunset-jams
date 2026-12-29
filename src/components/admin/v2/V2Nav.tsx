"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin/v2", label: "Dashboard" },
  { href: "/admin/v2/orders", label: "Orders" },
  { href: "/admin/v2/catalog", label: "Prices & stock" },
  { href: "/admin/v2/scan", label: "Scanner" },
];

export default function V2Nav() {
  const path = usePathname();
  return (
    <div className="v2a-nav">
      <nav>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={path === l.href ? "on" : ""}>
            {l.label}
          </Link>
        ))}
      </nav>
      <span className="v2a-preview">Preview · test data · <a href="/v2" target="_blank" rel="noreferrer">open store ↗</a></span>
    </div>
  );
}
