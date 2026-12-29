"use client";

import Link from "next/link";
import { useCart } from "./cart";
import { ghs } from "@/lib/shop/money";

export default function V2Header() {
  const { count, total, ready } = useCart();
  return (
    <header className="v2-top">
      <Link href="/v2" className="v2-brand" aria-label="Store home">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Sunset Jams" width={900} height={362} />
        <span>
          The Motherland
          <br />
          Experience
        </span>
      </Link>
      <Link href="/v2/checkout" className={`v2-cartbtn${ready && count ? " has" : ""}`}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path fill="currentColor" d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM5.2 4l.6 3H21l-2.2 8.2a2 2 0 0 1-1.9 1.5H8.6a2 2 0 0 1-2-1.6L4.4 2H1V0h4.9l.4 2" />
        </svg>
        <span>{ready && count ? `${count} · ${ghs(total)}` : "Cart"}</span>
      </Link>
    </header>
  );
}
