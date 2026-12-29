"use client";

import { useState } from "react";
import type { Catalog } from "@/lib/shop/admin";

type Status = { state: "idle" | "saving" | "saved" | "error"; msg?: string };

function useSaver() {
  const [status, setStatus] = useState<Record<string, Status>>({});
  async function save(key: string, body: Record<string, unknown>) {
    setStatus((s) => ({ ...s, [key]: { state: "saving" } }));
    const res = await fetch("/api/admin/shop/catalog", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const b = await res.json().catch(() => ({}));
    setStatus((s) => ({ ...s, [key]: res.ok ? { state: "saved" } : { state: "error", msg: b.error || "Failed" } }));
  }
  return { status, save };
}

const cedis = (p: number) => String(p / 100);
const toP = (v: string) => Math.round(Number(v) * 100);

function SaveState({ s }: { s?: Status }) {
  if (!s || s.state === "idle") return null;
  return <span className={`v2a-save ${s.state}`}>{s.state === "saving" ? "Saving…" : s.state === "saved" ? "Saved" : s.msg}</span>;
}

function TypeRow({ t, save, status }: { t: any; save: ReturnType<typeof useSaver>["save"]; status?: Status }) {
  const [price, setPrice] = useState(cedis(t.price));
  const [capacity, setCapacity] = useState(String(t.capacity));
  const [max, setMax] = useState(String(t.max_per_order));
  const [active, setActive] = useState<boolean>(t.active);
  const dirty = toP(price) !== t.price || Number(capacity) !== t.capacity || Number(max) !== t.max_per_order || active !== t.active;
  return (
    <tr>
      <td>
        {t.name}
        <div className="muted">{t.kind === "table" ? `${t.tier || "Table"} · admits ${t.admits}` : t.kind === "bundle" ? "Ticket + merch" : "Ticket"}</div>
      </td>
      <td>
        <span className="v2a-money">GH₵<input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} aria-label={`${t.name} price`} /></span>
      </td>
      <td><input className="v2a-num" inputMode="numeric" value={capacity} onChange={(e) => setCapacity(e.target.value)} aria-label={`${t.name} capacity`} /></td>
      <td><input className="v2a-num" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value)} aria-label={`${t.name} max per order`} /></td>
      <td><label className="v2a-check"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> On sale</label></td>
      <td>
        <button
          className="mini-btn good"
          disabled={!dirty || status?.state === "saving"}
          onClick={async () => {
            await save(`t${t.id}`, { table: "type", id: t.id, price: toP(price), capacity, max_per_order: max, active });
            Object.assign(t, { price: toP(price), capacity: Number(capacity), max_per_order: Number(max), active });
          }}
        >
          Save
        </button>{" "}
        <SaveState s={status} />
      </td>
    </tr>
  );
}

function ProductBlock({ p, variants, save, status }: { p: any; variants: any[]; save: ReturnType<typeof useSaver>["save"]; status: Record<string, Status> }) {
  const [price, setPrice] = useState(cedis(p.price));
  const [active, setActive] = useState<boolean>(p.active);
  const [stock, setStock] = useState<Record<number, string>>(Object.fromEntries(variants.map((v) => [v.id, String(v.stock)])));
  return (
    <div className="v2a-product">
      <div className="v2a-product-head">
        <strong>{p.name}</strong>
        <span className="v2a-money">GH₵<input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} aria-label={`${p.name} price`} /></span>
        <label className="v2a-check"><input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> On sale</label>
        <button
          className="mini-btn good"
          disabled={(toP(price) === p.price && active === p.active) || status[`p${p.id}`]?.state === "saving"}
          onClick={async () => {
            await save(`p${p.id}`, { table: "product", id: p.id, price: toP(price), active });
            Object.assign(p, { price: toP(price), active });
          }}
        >
          Save
        </button>
        <SaveState s={status[`p${p.id}`]} />
      </div>
      <div className="v2a-variants">
        {variants.map((v) => (
          <label key={v.id}>
            <span>{v.label}</span>
            <input
              className="v2a-num"
              inputMode="numeric"
              value={stock[v.id]}
              onChange={(e) => setStock((s) => ({ ...s, [v.id]: e.target.value }))}
              onBlur={async () => {
                if (Number(stock[v.id]) === v.stock) return;
                await save(`v${v.id}`, { table: "variant", id: v.id, stock: stock[v.id] });
                v.stock = Number(stock[v.id]);
              }}
              aria-label={`${p.name} ${v.label} stock`}
            />
            <SaveState s={status[`v${v.id}`]} />
          </label>
        ))}
      </div>
    </div>
  );
}

export default function CatalogEditor({ catalog }: { catalog: Catalog }) {
  const { status, save } = useSaver();
  return (
    <>
      <div className="admin-panel">
        <div className="admin-panel-head">
          <h2>Tickets, bundles & tables</h2>
          <span className="muted">Capacity is the total you’ll ever sell. Lowering it below what’s sold just stops further sales.</span>
        </div>
        <div className="table-scroll">
          <table className="admin-table v2a-edit">
            <thead>
              <tr>
                <th>Item</th>
                <th>Price</th>
                <th>Capacity</th>
                <th>Max / order</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {catalog.types.map((t) => (
                <TypeRow key={t.id} t={t} save={save} status={status[`t${t.id}`]} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-panel" style={{ marginTop: 18 }}>
        <div className="admin-panel-head">
          <h2>Merch</h2>
          <span className="muted">Stock per size saves when you leave the box. Bundle sizes come out of the same stock.</span>
        </div>
        <div className="v2a-products">
          {catalog.products.map((p) => (
            <ProductBlock key={p.id} p={p} variants={catalog.variants.filter((v) => v.product_id === p.id)} save={save} status={status} />
          ))}
        </div>
      </div>
    </>
  );
}
