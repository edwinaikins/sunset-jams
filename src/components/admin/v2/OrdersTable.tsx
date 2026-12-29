"use client";

import { useEffect, useMemo, useState } from "react";
import type { AdminOrderRow } from "@/lib/shop/admin";
import type { OrderView } from "@/lib/shop/orders";
import { ghs } from "@/lib/shop/money";

const STATUSES = ["all", "paid", "pending", "expired", "failed", "refunded", "cancelled"];
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");

export default function OrdersTable({ initialRows, openRef }: { initialRows: AdminOrderRow[]; openRef: string | null }) {
  const [rows, setRows] = useState(initialRows);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [hideSample, setHideSample] = useState(false);
  const [open, setOpen] = useState<string | null>(openRef);
  const [detail, setDetail] = useState<{ order: OrderView; buyerLink: string } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (status === "all" || r.status === status) &&
        (!hideSample || !r.isSample) &&
        (!s || r.ref.toLowerCase().includes(s) || r.buyerName.toLowerCase().includes(s) || r.phone.includes(s) || r.items.toLowerCase().includes(s))
    );
  }, [rows, q, status, hideSample]);

  const paidTotal = filtered.filter((r) => r.status === "paid").reduce((s, r) => s + r.total, 0);

  useEffect(() => {
    if (!open) return setDetail(null);
    setErr("");
    fetch(`/api/admin/shop/orders/${encodeURIComponent(open)}`)
      .then((r) => r.json())
      .then((b) => (b.order ? setDetail(b) : setErr(b.error || "Not found")));
  }, [open]);

  async function act(action: "refund" | "cancel") {
    if (!detail) return;
    const verb = action === "refund" ? "Refund" : "Cancel";
    if (!confirm(`${verb} order ${detail.order.ref}? Its tickets stop working at the gate and the stock goes back on sale.${action === "refund" ? "\n\n(Preview: no money moves. In the live version this also triggers the refund with the payment provider.)" : ""}`)) return;
    setBusy(true);
    const res = await fetch(`/api/admin/shop/orders/${encodeURIComponent(detail.order.ref)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const b = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setErr(b.error || "Failed");
    setRows((prev) => prev.map((r) => (r.ref === detail.order.ref ? { ...r, status: b.status } : r)));
    const again = await fetch(`/api/admin/shop/orders/${encodeURIComponent(detail.order.ref)}`).then((r) => r.json());
    setDetail(again);
  }

  return (
    <div className="v2a-orders">
      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2>
            Orders <span className="muted">· {filtered.length} shown · {ghs(paidTotal)} paid</span>
          </h2>
          <div className="v2a-filters">
            <input className="admin-search" placeholder="Order, name, phone, item…" value={q} onChange={(e) => setQ(e.target.value)} />
            <select className="admin-search" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "all" ? "All statuses" : s}
                </option>
              ))}
            </select>
            <label className="muted v2a-check">
              <input type="checkbox" checked={hideSample} onChange={(e) => setHideSample(e.target.checked)} /> Hide sample
            </label>
          </div>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state">{rows.length ? "No matches." : "No orders yet."}</div>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Buyer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Placed</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.ref} className={`v2a-row${open === r.ref ? " on" : ""}`} onClick={() => setOpen(r.ref)}>
                    <td>
                      <button className="v2a-link" type="button">{r.ref}</button>
                      {r.isSample && <span className="badge no v2a-sample-tag">sample</span>}
                    </td>
                    <td>
                      {r.buyerName}
                      <div className="muted">{r.phone}</div>
                    </td>
                    <td className="muted" style={{ maxWidth: 320 }}>{r.items}</td>
                    <td>{ghs(r.total)}</td>
                    <td>
                      <span className={`badge v2s-${r.status}`}>{r.status}</span>
                    </td>
                    <td className="muted">{when(r.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <aside className="admin-panel v2a-detail" aria-label="Order detail">
          <div className="admin-panel-head">
            <h2>{open}</h2>
            <button className="mini-btn" onClick={() => setOpen(null)} aria-label="Close">✕</button>
          </div>
          {!detail ? (
            <div className="empty-state">{err || "Loading…"}</div>
          ) : (
            <div className="v2a-detail-body">
              <p>
                <span className={`badge v2s-${detail.order.status}`}>{detail.order.status}</span>
                {detail.order.isSample && <span className="badge no v2a-sample-tag">sample</span>}
              </p>
              <dl>
                <dt>Buyer</dt>
                <dd>{detail.order.buyerName}</dd>
                <dt>Phone</dt>
                <dd>{detail.order.phone}</dd>
                {detail.order.email && (
                  <>
                    <dt>Email</dt>
                    <dd>{detail.order.email}</dd>
                  </>
                )}
                <dt>Placed</dt>
                <dd>{when(detail.order.createdAt)}</dd>
                <dt>Paid</dt>
                <dd>
                  {when(detail.order.paidAt)}
                  {detail.order.paymentMethod ? ` · ${detail.order.paymentMethod}` : ""}
                </dd>
              </dl>
              <h3>Items</h3>
              <ul className="v2a-items">
                {detail.order.items.map((i) => (
                  <li key={i.id}>
                    <span>
                      {i.qty} × {i.name}
                      {i.detail ? <em> · {i.detail}</em> : null}
                      {(i.kind === "product" || i.detail) && i.collectedQty > 0 ? <em> · collected</em> : null}
                    </span>
                    <span>{ghs(i.qty * i.unitPrice)}</span>
                  </li>
                ))}
                <li className="v2a-items-total">
                  <span>Total</span>
                  <strong>{ghs(detail.order.total)}</strong>
                </li>
              </ul>
              {detail.order.tickets.length > 0 && (
                <>
                  <h3>Tickets</h3>
                  <ul className="v2a-items">
                    {detail.order.tickets.map((t) => (
                      <li key={t.id}>
                        <span>
                          <code>{t.code}</code> {t.label}
                          {t.admits > 1 ? ` · admits ${t.admits}` : ""}
                        </span>
                        <span className={`badge v2t-${t.status}`}>{t.status === "used" ? `in ${when(t.checkedInAt)}` : t.status}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {err && <p className="admin-field-error">{err}</p>}
              <div className="row-actions">
                <a className="mini-btn" href={detail.buyerLink} target="_blank" rel="noreferrer">Buyer’s ticket page ↗</a>
                {detail.order.status === "paid" && (
                  <button className="mini-btn bad" disabled={busy} onClick={() => act("refund")}>Refund & void tickets</button>
                )}
                {detail.order.status === "pending" && (
                  <button className="mini-btn bad" disabled={busy} onClick={() => act("cancel")}>Cancel order</button>
                )}
              </div>
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
