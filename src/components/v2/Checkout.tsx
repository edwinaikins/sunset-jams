"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useCart } from "./cart";
import { ghs } from "@/lib/shop/money";
import { HOLD_MINUTES } from "@/lib/shop/types";

export default function Checkout() {
  const { items, total, count, ready, setQty, remove } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/shop/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: items.map((i) => i.line),
          buyer: { name: data.get("name"), phone: data.get("phone"), email: data.get("email") },
          website: data.get("website"),
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Could not start checkout.");
      window.location.href = body.payUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start checkout.");
      setBusy(false);
    }
  }

  if (!ready) return <section className="v2-section"><p className="v2-sub">Loading your cart…</p></section>;

  if (count === 0) {
    return (
      <section className="v2-section v2-narrow">
        <h1 className="v2-h1">Your cart is empty</h1>
        <p className="v2-sub">Pick your tickets, a bundle or some merch first.</p>
        <Link href="/v2" className="v2-add v2-wide">Browse tickets & merch</Link>
      </section>
    );
  }

  return (
    <section className="v2-section v2-checkout">
      <div>
        <h1 className="v2-h1">Checkout</h1>
        <ul className="v2-lines">
          {items.map((i) => (
            <li key={i.key}>
              <div>
                <strong>{i.name}</strong>
                {i.detail && <span>{i.detail}</span>}
                <span>{ghs(i.price)} each</span>
              </div>
              <div className="v2-line-actions">
                <div className="v2-stepper" role="group" aria-label={`Quantity for ${i.name}`}>
                  <button type="button" onClick={() => setQty(i.key, i.line.qty - 1)} aria-label="Fewer">−</button>
                  <span>{i.line.qty}</span>
                  <button type="button" onClick={() => setQty(i.key, i.line.qty + 1)} disabled={i.line.qty >= i.max} aria-label="More">+</button>
                </div>
                <strong className="v2-line-total">{ghs(i.price * i.line.qty)}</strong>
                <button type="button" className="v2-remove" onClick={() => remove(i.key)} aria-label={`Remove ${i.name}`}>✕</button>
              </div>
            </li>
          ))}
        </ul>
        <p className="v2-total">
          Total <strong>{ghs(total)}</strong>
        </p>
        <Link href="/v2" className="v2-back">← Keep shopping</Link>
      </div>

      <form className="ml-card v2-buyer" onSubmit={submit} noValidate>
        <h2>Your details</h2>
        <p className="ml-card-intro">Your QR tickets appear on your order page straight after payment. Use the number you pay with.</p>
        <div className="ml-field">
          <label htmlFor="co-name">Full name</label>
          <input id="co-name" name="name" required autoComplete="name" maxLength={120} />
        </div>
        <div className="ml-field">
          <label htmlFor="co-phone">Phone / mobile money number</label>
          <input id="co-phone" name="phone" type="tel" inputMode="tel" required autoComplete="tel" maxLength={40} placeholder="024 123 4567" />
        </div>
        <div className="ml-field">
          <label htmlFor="co-email">Email <em>(optional, for a receipt)</em></label>
          <input id="co-email" name="email" type="email" autoComplete="email" maxLength={160} />
        </div>
        <div className="ml-hp" aria-hidden="true">
          <label htmlFor="co-website">Website</label>
          <input id="co-website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        {error && <p className="ml-error" role="alert">{error}</p>}
        <button className="ml-submit" type="submit" disabled={busy}>
          {busy ? "Reserving your items…" : `Continue to payment · ${ghs(total)}`}
        </button>
        <p className="v2-fine">Your items are held for {HOLD_MINUTES} minutes while you pay.</p>
      </form>
    </section>
  );
}
