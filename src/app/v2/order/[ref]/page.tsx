import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { getOrderForBuyer, merchLines } from "@/lib/shop/orders";
import { startPayment } from "@/lib/shop/payments";
import { ghs } from "@/lib/shop/money";
import PrintButton from "@/components/v2/PrintButton";

export const dynamic = "force-dynamic";

async function qr(text: string) {
  return QRCode.toString(text, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#0b0710", light: "#ffffff" } });
}

export default async function OrderPage({ params, searchParams }: { params: { ref: string }; searchParams: { k?: string } }) {
  const key = searchParams.k || "";
  const o = await getOrderForBuyer(params.ref, key);
  if (!o) notFound();

  if (o.status !== "paid" && o.status !== "refunded") {
    return (
      <section className="v2-section v2-narrow">
        <div className="ml-card">
          <h1 className="v2-h1">Order {o.ref}</h1>
          <p className="v2-sub">
            {o.status === "pending"
              ? "This order isn’t paid yet."
              : o.status === "expired"
                ? "This checkout expired before payment, so the items were released."
                : "This payment didn’t go through. Nothing was charged."}
          </p>
          {o.status === "pending" ? (
            <Link className="v2-add v2-wide" href={startPayment({ ref: o.ref, key })}>Finish payment</Link>
          ) : (
            <Link className="v2-add v2-wide" href="/v2">Start again</Link>
          )}
        </div>
      </section>
    );
  }

  const tickets = await Promise.all(o.tickets.map(async (t) => ({ ...t, svg: await qr(t.code) })));
  const merch = merchLines(o);
  const pickupSvg = merch.length ? await qr(`ORDER:${o.ref}`) : "";

  return (
    <section className="v2-section v2-order">
      <div className="v2-order-head">
        <span className="v2-done-mark" aria-hidden="true">✓</span>
        <div>
          <h1 className="v2-h1">{o.status === "refunded" ? "Order refunded" : "You’re going!"}</h1>
          <p className="v2-sub">
            Order <strong>{o.ref}</strong> · {o.buyerName} · paid {ghs(o.total)}
            {o.paymentRef ? ` · ref ${o.paymentRef}` : ""}
          </p>
          <p className="v2-fine">Bookmark this page or screenshot your QR codes. Each code works once at the gate.</p>
        </div>
        <PrintButton />
      </div>

      <h2 className="v2-h2">Your tickets</h2>
      <div className="v2-tickets">
        {tickets.map((t, n) => (
          <article key={t.id} className={`v2-ticket${t.status !== "valid" ? " used" : ""}`}>
            <div className="v2-ticket-qr" dangerouslySetInnerHTML={{ __html: t.svg }} />
            <div className="v2-ticket-info">
              <span className="v2-ticket-n">
                Ticket {n + 1} of {tickets.length}
              </span>
              <strong>{t.label}</strong>
              {t.admits > 1 && <span>Admits {t.admits}</span>}
              <code>{t.code}</code>
              {t.status === "used" && <span className="v2-ticket-status">Checked in</span>}
              {t.status === "void" && <span className="v2-ticket-status">Cancelled</span>}
            </div>
          </article>
        ))}
      </div>

      {merch.length > 0 && (
        <>
          <h2 className="v2-h2">Merch pickup</h2>
          <article className="v2-ticket v2-pickup-card">
            <div className="v2-ticket-qr" dangerouslySetInnerHTML={{ __html: pickupSvg }} />
            <div className="v2-ticket-info">
              <span className="v2-ticket-n">Show this at the merch booth</span>
              <ul>
                {merch.map((m) => (
                  <li key={m.id}>
                    {m.qty} × {m.kind === "ticket" ? m.detail : `${m.name}${m.detail ? ` · ${m.detail}` : ""}`}
                    {m.collectedQty >= m.qty ? " — collected" : ""}
                  </li>
                ))}
              </ul>
              <code>ORDER:{o.ref}</code>
            </div>
          </article>
        </>
      )}

      <p className="v2-fine">Questions? Call 057 208 0475 or 054 634 5449 with your order number.</p>
    </section>
  );
}
