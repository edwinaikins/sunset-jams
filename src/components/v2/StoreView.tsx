"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Store, StoreProduct, StoreTicket, StoreVariant } from "@/lib/shop/types";
import { ghs } from "@/lib/shop/money";
import { useCart } from "./cart";

function leftNote(n: number) {
  if (n <= 0) return "Sold out";
  if (n <= 20) return `Only ${n} left`;
  return null;
}

function Stepper({ value, max, onChange, label }: { value: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="v2-stepper" role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} disabled={value <= 1} aria-label="Fewer">
        −
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="More">
        +
      </button>
    </div>
  );
}

function Sizes({ variants, value, onChange, name }: { variants: StoreVariant[]; value: number | null; onChange: (id: number) => void; name: string }) {
  if (variants.length === 1 && variants[0].label === "One size") return <p className="v2-onesize">One size</p>;
  return (
    <div className="v2-sizes" role="radiogroup" aria-label={`Size for ${name}`}>
      {variants.map((v) => (
        <button
          key={v.id}
          type="button"
          role="radio"
          aria-checked={value === v.id}
          className={value === v.id ? "on" : ""}
          disabled={v.available <= 0}
          onClick={() => onChange(v.id)}
          title={v.available <= 0 ? "Sold out" : v.available <= 10 ? `${v.available} left` : undefined}
        >
          {v.label}
        </button>
      ))}
    </div>
  );
}

function TicketCard({ t }: { t: StoreTicket }) {
  const { add } = useCart();
  const variants = t.bundleProduct?.variants || [];
  const oneSize = variants.length === 1 ? variants[0].id : null;
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState<number | null>(oneSize);
  const sizeLeft = size ? variants.find((v) => v.id === size)?.available ?? 0 : Infinity;
  const max = Math.max(1, Math.min(t.maxPerOrder, t.available, sizeLeft));
  const soldOut = t.available <= 0 || (t.bundleProduct !== null && variants.every((v) => v.available <= 0));
  const disabled = soldOut || !t.onSale;
  const needsSize = t.bundleProduct !== null && !size;
  const note = soldOut ? "Sold out" : t.saleNote || leftNote(t.available);

  return (
    <article className={`v2-card v2-k-${t.kind}${disabled ? " off" : ""}`}>
      {t.badge && <span className="v2-badge">{t.badge}</span>}
      <div className="v2-card-head">
        {t.tier && <span className="v2-tier">{t.tier}</span>}
        <h3>{t.name}</h3>
        <p className="v2-price">{ghs(t.price)}</p>
        {t.kind === "table" && <p className="v2-admits">Admits {t.admits}</p>}
      </div>
      {t.description && <p className="v2-desc">{t.description}</p>}
      {t.perks.length > 0 && (
        <ul className="v2-perks">
          {t.perks.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
      {t.bundleProduct && !disabled && (
        <div className="v2-field">
          <span className="v2-label">{t.bundleProduct.name} size</span>
          <Sizes variants={variants} value={size} onChange={setSize} name={t.bundleProduct.name} />
        </div>
      )}
      <div className="v2-buy">
        {note && <span className={`v2-note${soldOut ? " out" : ""}`}>{note}</span>}
        {!disabled && (
          <div className="v2-buy-row">
            <Stepper value={Math.min(qty, max)} max={max} onChange={setQty} label={t.name} />
            <button
              type="button"
              className="v2-add"
              disabled={needsSize}
              onClick={() => {
                const v = variants.find((x) => x.id === size);
                add(
                  {
                    line: { kind: "ticket", ticketTypeId: t.id, qty: 1, bundleVariantId: t.bundleProduct ? size! : undefined },
                    name: t.name,
                    detail: t.bundleProduct && v ? `${t.bundleProduct.name} · ${v.label}` : null,
                    price: t.price,
                    max,
                  },
                  Math.min(qty, max)
                );
                setQty(1);
              }}
            >
              {needsSize ? "Pick a size" : "Add"}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

function ProductCard({ p }: { p: StoreProduct }) {
  const { add } = useCart();
  const oneSize = p.variants.length === 1 ? p.variants[0].id : null;
  const [size, setSize] = useState<number | null>(oneSize);
  const [qty, setQty] = useState(1);
  const v = p.variants.find((x) => x.id === size);
  const soldOut = p.variants.every((x) => x.available <= 0);
  const max = Math.max(1, Math.min(10, v?.available ?? 10));
  return (
    <article className={`v2-product${soldOut ? " off" : ""}`}>
      <div className="v2-product-img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.imageUrl ? <img src={p.imageUrl} alt={p.name} width={600} height={600} loading="lazy" /> : null}
      </div>
      <div className="v2-product-body">
        <h3>{p.name}</h3>
        <p className="v2-price">{ghs(p.price)}</p>
        <p className="v2-desc">{p.description}</p>
        {!soldOut && <Sizes variants={p.variants} value={size} onChange={setSize} name={p.name} />}
        <div className="v2-buy">
          {soldOut ? (
            <span className="v2-note out">Sold out</span>
          ) : (
            <div className="v2-buy-row">
              <Stepper value={Math.min(qty, max)} max={max} onChange={setQty} label={p.name} />
              <button
                type="button"
                className="v2-add"
                disabled={!v}
                onClick={() => {
                  if (!v) return;
                  add({ line: { kind: "product", variantId: v.id, qty: 1 }, name: p.name, detail: v.label === "One size" ? null : v.label, price: p.price, max }, Math.min(qty, max));
                  setQty(1);
                }}
              >
                {v ? "Add" : "Pick a size"}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function Toast() {
  const { lastAdded, count, total } = useCart();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!lastAdded) return;
    setShow(true);
    const id = setTimeout(() => setShow(false), 2600);
    return () => clearTimeout(id);
  }, [lastAdded]);
  return (
    <>
      <div className={`v2-toast${show ? " on" : ""}`} role="status" aria-live="polite">
        {lastAdded ? `Added ${lastAdded.name}` : ""}
      </div>
      {count > 0 && (
        <Link href="/v2/checkout" className="v2-cartbar">
          <span>
            {count} item{count === 1 ? "" : "s"} · <strong>{ghs(total)}</strong>
          </span>
          <span className="v2-cartbar-go">Checkout →</span>
        </Link>
      )}
    </>
  );
}

export default function StoreView({ store }: { store: Store }) {
  const tickets = store.tickets.filter((t) => t.kind === "ticket");
  const bundles = store.tickets.filter((t) => t.kind === "bundle");
  const tables = store.tickets.filter((t) => t.kind === "table");
  const date = store.event.startsAt
    ? new Date(store.event.startsAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Accra" })
    : "Date TBA";

  return (
    <>
      <section className="v2-hero">
        <div>
          <span className="ml-eyebrow">Sunset Jams presents</span>
          <h1>
            <span className="ml-title">{store.event.name}</span>
          </h1>
          <p className="v2-hero-meta">
            <span>{date}</span>
            <span>{store.event.venue}</span>
          </p>
          <p className="ml-motto">{store.event.tagline}</p>
          <nav className="v2-chips" aria-label="Jump to">
            <a href="#tickets">Tickets</a>
            <a href="#bundles">Ticket + merch</a>
            <a href="#tables">Tables</a>
            <a href="#merch">Merch</a>
          </nav>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="v2-hero-flyer" src="/flyers/motherland-teaser.jpg" alt="The Motherland Experience flyer" width={1170} height={1280} />
      </section>

      <section className="v2-section" id="tickets">
        <h2>Tickets</h2>
        <p className="v2-sub">One QR ticket per person. Show it at the gate on your phone.</p>
        <div className="v2-grid">{tickets.map((t) => <TicketCard key={t.id} t={t} />)}</div>
      </section>

      {bundles.length > 0 && (
        <section className="v2-section" id="bundles">
          <h2>Ticket + merch bundles</h2>
          <p className="v2-sub">Save on the pair. Choose your size now and collect your merch at the booth on the day.</p>
          <div className="v2-grid">{bundles.map((t) => <TicketCard key={t.id} t={t} />)}</div>
        </section>
      )}

      {tables.length > 0 && (
        <section className="v2-section" id="tables">
          <h2>Table packages</h2>
          <p className="v2-sub">Bottles and mixers included. One QR admits your whole table.</p>
          <div className="v2-grid">{tables.map((t) => <TicketCard key={t.id} t={t} />)}</div>
        </section>
      )}

      <section className="v2-section" id="merch">
        <h2>Merch</h2>
        <p className="v2-sub">Order now, pick up at the event — no queues, no sold-out sizes on the day.</p>
        <div className="v2-products">{store.products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      <Toast />
    </>
  );
}
