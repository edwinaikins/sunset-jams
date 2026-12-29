"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ghs } from "@/lib/shop/money";
import { useCart } from "./cart";

const NETWORKS = ["MTN MoMo", "Telecel Cash", "AirtelTigo Money"];

export default function MockPay({
  refCode,
  accessKey,
  total,
  status,
  expiresAt,
  phone,
  items,
}: {
  refCode: string;
  accessKey: string;
  total: number;
  status: string;
  expiresAt: string;
  phone: string;
  items: { name: string; detail: string | null; qty: number }[];
}) {
  const { clear } = useCart();
  const [method, setMethod] = useState<"momo" | "card">("momo");
  const [network, setNetwork] = useState(NETWORKS[0]);
  const [busy, setBusy] = useState<"" | "ok" | "fail">("");
  const [error, setError] = useState(status === "failed" ? "The last payment attempt was declined." : "");
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const expired = status === "expired" || left === 0;
  const closed = expired || status === "failed" || status === "cancelled";

  async function pay(outcome: "success" | "fail") {
    setBusy(outcome === "success" ? "ok" : "fail");
    setError("");
    const res = await fetch(`/api/shop/orders/${encodeURIComponent(refCode)}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: accessKey, outcome, method }),
    });
    const body = await res.json().catch(() => ({}));
    if (body.ok) {
      clear();
      window.location.href = body.orderUrl;
      return;
    }
    setError(body.error || "Payment failed.");
    setBusy("");
    if (outcome === "fail") window.location.reload();
  }

  const mm = left === null ? "--:--" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;

  return (
    <section className="v2-section v2-narrow">
      <div className="ml-card v2-pay">
        <span className="v2-testpill">Test payment</span>
        <h1 className="v2-h1">Pay {ghs(total)}</h1>
        <p className="v2-sub">
          Order <strong>{refCode}</strong> ·{" "}
          {items.map((i, n) => (
            <span key={n}>
              {n > 0 && ", "}
              {i.qty} × {i.name}
              {i.detail ? ` (${i.detail})` : ""}
            </span>
          ))}
        </p>

        {closed ? (
          <>
            <p className="ml-error" role="alert">
              {expired ? "This checkout expired, so your items were released." : status === "failed" ? "This payment was declined." : "This order is closed."}
            </p>
            <Link href="/v2/checkout" className="v2-add v2-wide">Back to checkout</Link>
          </>
        ) : (
          <>
            <p className="v2-hold">Items held for <strong>{mm}</strong></p>
            <div className="v2-methods" role="tablist">
              <button type="button" role="tab" aria-selected={method === "momo"} className={method === "momo" ? "on" : ""} onClick={() => setMethod("momo")}>Mobile money</button>
              <button type="button" role="tab" aria-selected={method === "card"} className={method === "card" ? "on" : ""} onClick={() => setMethod("card")}>Card</button>
            </div>
            {method === "momo" ? (
              <div className="v2-momo">
                <div className="v2-sizes" role="radiogroup" aria-label="Network">
                  {NETWORKS.map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={network === n} className={network === n ? "on" : ""} onClick={() => setNetwork(n)}>{n}</button>
                  ))}
                </div>
                <p className="v2-fine">In the live version a prompt appears on <strong>{phone}</strong> to approve with your PIN.</p>
              </div>
            ) : (
              <p className="v2-fine">In the live version you enter card details on the payment provider’s secure page.</p>
            )}
            {error && <p className="ml-error" role="alert">{error}</p>}
            <button type="button" className="ml-submit" onClick={() => pay("success")} disabled={!!busy}>
              {busy === "ok" ? "Confirming…" : "Approve test payment"}
            </button>
            <button type="button" className="v2-decline" onClick={() => pay("fail")} disabled={!!busy}>
              Simulate a declined payment
            </button>
          </>
        )}
      </div>
    </section>
  );
}
