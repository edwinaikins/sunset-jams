import { ensureSchema, getPool } from "@/lib/db";
import { getEventId, seedSampleCatalog } from "./catalog";
import { confirmPayment, createOrder, OrderError } from "./orders";

const iso = (d: any) => (d ? new Date(d).toISOString() : null);

// ---------- dashboard ----------

export async function getDashboard() {
  await ensureSchema();
  const pool = getPool();
  const eventId = await getEventId();

  const [money, types, variants, checkins, recent, scans] = await Promise.all([
    pool.query(
      `SELECT COALESCE(SUM(total) FILTER (WHERE status='paid'),0)::int AS revenue,
              COUNT(*) FILTER (WHERE status='paid')::int AS paid,
              COUNT(*) FILTER (WHERE status='paid' AND is_sample)::int AS sample_paid,
              COUNT(*) FILTER (WHERE status='pending' AND expires_at > now())::int AS holding,
              COUNT(*) FILTER (WHERE status IN ('failed','expired') OR (status='pending' AND expires_at <= now()))::int AS dropped,
              COALESCE(SUM(total) FILTER (WHERE status='paid' AND paid_at > now() - interval '24 hours'),0)::int AS revenue_24h
         FROM shop_orders WHERE event_id = $1`,
      [eventId]
    ),
    pool.query(
      `SELECT t.id, t.kind, t.tier, t.name, t.price, t.capacity, t.admits, t.active,
              COALESCE(SUM(i.qty) FILTER (WHERE o.status='paid'),0)::int AS sold,
              COALESCE(SUM(i.qty) FILTER (WHERE o.status='pending' AND o.expires_at > now()),0)::int AS held,
              COALESCE(SUM(i.qty * i.unit_price) FILTER (WHERE o.status='paid'),0)::int AS revenue
         FROM shop_ticket_types t
         LEFT JOIN shop_order_items i ON i.ticket_type_id = t.id AND i.kind='ticket'
         LEFT JOIN shop_orders o ON o.id = i.order_id
        WHERE t.event_id = $1 GROUP BY t.id ORDER BY t.sort, t.id`,
      [eventId]
    ),
    pool.query(
      `SELECT v.id, p.id AS product_id, p.name AS product, v.label, v.stock,
              COALESCE(SUM(i.qty) FILTER (WHERE o.status='paid'),0)::int AS sold,
              COALESCE(SUM(i.qty) FILTER (WHERE o.status='pending' AND o.expires_at > now()),0)::int AS held,
              COALESCE(SUM(i.collected_qty) FILTER (WHERE o.status='paid'),0)::int AS collected
         FROM shop_variants v JOIN shop_products p ON p.id = v.product_id
         LEFT JOIN shop_order_items i ON (i.variant_id = v.id OR i.bundle_variant_id = v.id)
         LEFT JOIN shop_orders o ON o.id = i.order_id
        WHERE p.event_id = $1 GROUP BY v.id, p.id ORDER BY p.sort, p.id, v.sort, v.id`,
      [eventId]
    ),
    pool.query(
      `SELECT COUNT(*) FILTER (WHERE k.status <> 'void')::int AS tickets,
              COUNT(*) FILTER (WHERE k.status='used')::int AS used,
              COALESCE(SUM(k.admits) FILTER (WHERE k.status <> 'void'),0)::int AS people,
              COALESCE(SUM(k.admits) FILTER (WHERE k.status='used'),0)::int AS people_in
         FROM shop_tickets k JOIN shop_orders o ON o.id = k.order_id WHERE o.event_id = $1`,
      [eventId]
    ),
    pool.query(
      `SELECT ref, buyer_name, phone, status, total, is_sample, created_at, expires_at, paid_at FROM shop_orders
        WHERE event_id = $1 ORDER BY created_at DESC LIMIT 8`,
      [eventId]
    ),
    pool.query(`SELECT mode, code, result, at FROM shop_scans ORDER BY at DESC LIMIT 8`),
  ]);

  return {
    money: money.rows[0],
    types: types.rows,
    variants: variants.rows,
    checkins: checkins.rows[0],
    recent: recent.rows.map(orderRow),
    scans: scans.rows.map((s: any) => ({ ...s, at: iso(s.at) })),
  };
}

function orderRow(r: any) {
  const expired = r.status === "pending" && new Date(r.expires_at).getTime() < Date.now();
  return {
    ref: r.ref as string,
    buyerName: r.buyer_name as string,
    phone: r.phone as string,
    status: (expired ? "expired" : r.status) as string,
    total: r.total as number,
    isSample: r.is_sample as boolean,
    createdAt: iso(r.created_at)!,
    paidAt: iso(r.paid_at),
    items: (r.items as string) || "",
  };
}
export type AdminOrderRow = ReturnType<typeof orderRow>;

// ---------- orders ----------

export async function listOrders() {
  await ensureSchema();
  const eventId = await getEventId();
  const { rows } = await getPool().query(
    `SELECT o.ref, o.buyer_name, o.phone, o.status, o.total, o.is_sample, o.created_at, o.expires_at, o.paid_at,
            string_agg(i.qty || ' × ' || i.name || COALESCE(' (' || i.detail || ')', ''), ', ' ORDER BY i.kind DESC, i.id) AS items
       FROM shop_orders o LEFT JOIN shop_order_items i ON i.order_id = o.id
      WHERE o.event_id = $1 GROUP BY o.id ORDER BY o.created_at DESC LIMIT 1000`,
    [eventId]
  );
  return rows.map(orderRow);
}

/** Cancel (unpaid) or refund (paid). Voids tickets so the gate rejects them; stock returns automatically. */
export async function closeOrder(ref: string, to: "cancelled" | "refunded") {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(`SELECT id, status FROM shop_orders WHERE ref=$1 FOR UPDATE`, [ref]);
    const o = rows[0];
    if (!o) throw new OrderError("Order not found.");
    if (to === "refunded" && o.status !== "paid") throw new OrderError("Only paid orders can be refunded.");
    if (to === "cancelled" && o.status !== "pending") throw new OrderError("Only unpaid orders can be cancelled — refund paid ones.");
    await client.query(`UPDATE shop_orders SET status=$2, closed_at=now() WHERE id=$1`, [o.id, to]);
    await client.query(`UPDATE shop_tickets SET status='void' WHERE order_id=$1 AND status <> 'used'`, [o.id]);
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

// ---------- catalog ----------

export async function getCatalog() {
  await ensureSchema();
  const eventId = await getEventId();
  const pool = getPool();
  const [types, products, variants] = await Promise.all([
    pool.query(`SELECT id, kind, tier, name, price, capacity, admits, max_per_order, active FROM shop_ticket_types WHERE event_id=$1 ORDER BY sort, id`, [eventId]),
    pool.query(`SELECT id, name, price, active FROM shop_products WHERE event_id=$1 ORDER BY sort, id`, [eventId]),
    pool.query(`SELECT v.id, v.product_id, v.label, v.stock FROM shop_variants v JOIN shop_products p ON p.id=v.product_id WHERE p.event_id=$1 ORDER BY v.sort, v.id`, [eventId]),
  ]);
  return { types: types.rows, products: products.rows, variants: variants.rows };
}
export type Catalog = Awaited<ReturnType<typeof getCatalog>>;

const int = (v: any, min = 0, max = 100_000_000) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < min || n > max) throw new OrderError("Please enter a valid number.");
  return n;
};

export async function updateCatalogItem(body: any) {
  const pool = getPool();
  const id = int(body.id, 1);
  if (body.table === "type") {
    await pool.query(`UPDATE shop_ticket_types SET price=$2, capacity=$3, max_per_order=$4, active=$5 WHERE id=$1`, [
      id, int(body.price), int(body.capacity), int(body.max_per_order, 1, 100), Boolean(body.active),
    ]);
  } else if (body.table === "product") {
    await pool.query(`UPDATE shop_products SET price=$2, active=$3 WHERE id=$1`, [id, int(body.price), Boolean(body.active)]);
  } else if (body.table === "variant") {
    await pool.query(`UPDATE shop_variants SET stock=$2 WHERE id=$1`, [id, int(body.stock)]);
  } else throw new OrderError("Unknown item.");
}

// ---------- sample data ----------

const FIRST = ["Ama", "Kofi", "Akosua", "Kwame", "Abena", "Yaw", "Efua", "Kojo", "Adwoa", "Kwesi", "Esi", "Nana", "Afia", "Fiifi", "Selasi", "Edem"];
const LAST = ["Mensah", "Owusu", "Boateng", "Asante", "Addo", "Ofori", "Appiah", "Darko", "Quaye", "Tetteh", "Agyeman", "Amoah"];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export async function resetSampleData() {
  await ensureSchema();
  await seedSampleCatalog();
  await getPool().query(`DELETE FROM shop_scans`);
}

export async function generateSampleOrders(n: number) {
  await ensureSchema();
  const pool = getPool();
  const eventId = await getEventId();
  const { rows: types } = await pool.query(`SELECT id, kind, bundle_product_id, max_per_order FROM shop_ticket_types WHERE event_id=$1 AND active`, [eventId]);
  const { rows: variants } = await pool.query(`SELECT v.id, v.product_id FROM shop_variants v JOIN shop_products p ON p.id=v.product_id WHERE p.event_id=$1`, [eventId]);
  let made = 0;
  for (let k = 0; k < n; k++) {
    const t = pick(types.filter((x: any) => x.kind !== "table" || Math.random() < 0.25));
    const lines: any[] = [];
    const qty = t.kind === "table" ? 1 : 1 + Math.floor(Math.random() * Math.min(3, t.max_per_order));
    const bv = t.bundle_product_id ? pick(variants.filter((v: any) => v.product_id === t.bundle_product_id)) : null;
    lines.push({ kind: "ticket", ticketTypeId: t.id, qty, bundleVariantId: bv?.id });
    if (Math.random() < 0.35) lines.push({ kind: "product", variantId: pick(variants).id, qty: 1 });
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    const phone = `02${pick(["4", "0", "7"])}${String(Math.floor(1e6 + Math.random() * 8.99e6)).slice(0, 7)}`;
    try {
      const { ref } = await createOrder(lines, { name, phone }, { sample: true });
      if (Math.random() < 0.88) {
        await confirmPayment(ref, { provider: "mock", method: Math.random() < 0.8 ? "momo" : "card", reference: `SAMPLE-${ref}` });
      }
      made++;
    } catch {
      /* sold out etc — skip */
    }
  }
  return made;
}

// ---------- scanning ----------

async function logScan(mode: string, code: string, result: string, ticketId: number | null, orderId: number | null) {
  await getPool().query(`INSERT INTO shop_scans (mode, code, result, ticket_id, order_id) VALUES ($1,$2,$3,$4,$5)`, [mode, code.slice(0, 80), result, ticketId, orderId]);
}

export type ScanResult = {
  ok: boolean;
  result: "admitted" | "already_used" | "void" | "unpaid" | "not_found" | "merch" | "collected" | "wrong_mode";
  title: string;
  detail?: string;
  buyer?: string;
  ref?: string;
  admits?: number;
  usedAt?: string | null;
  merch?: { id: number; label: string; qty: number; collected: number }[];
};

export async function scanEntry(raw: string): Promise<ScanResult> {
  await ensureSchema();
  const code = raw.trim().toUpperCase();
  if (code.startsWith("ORDER:")) {
    await logScan("entry", code, "wrong_mode", null, null);
    return { ok: false, result: "wrong_mode", title: "That’s a merch pickup code", detail: "Switch to Merch mode, or scan the guest’s ticket QR." };
  }
  const pool = getPool();
  // Atomic: only one scan can flip valid → used.
  const upd = await pool.query(
    `UPDATE shop_tickets k SET status='used', checked_in_at=now()
       FROM shop_orders o WHERE o.id = k.order_id AND k.code=$1 AND k.status='valid' AND o.status='paid'
     RETURNING k.id, k.label, k.admits, o.id AS order_id, o.ref, o.buyer_name`,
    [code]
  );
  if (upd.rows[0]) {
    const r = upd.rows[0];
    await logScan("entry", code, "admitted", r.id, r.order_id);
    return { ok: true, result: "admitted", title: r.admits > 1 ? `Admit ${r.admits}` : "Admit 1", detail: r.label, buyer: r.buyer_name, ref: r.ref, admits: r.admits };
  }
  const { rows } = await pool.query(
    `SELECT k.id, k.label, k.status, k.checked_in_at, o.id AS order_id, o.ref, o.buyer_name, o.status AS ostatus
       FROM shop_tickets k JOIN shop_orders o ON o.id=k.order_id WHERE k.code=$1`,
    [code]
  );
  const t = rows[0];
  if (!t) {
    await logScan("entry", code, "not_found", null, null);
    return { ok: false, result: "not_found", title: "Ticket not found", detail: "Check the code, or send the guest to the box office." };
  }
  if (t.status === "used") {
    await logScan("entry", code, "already_used", t.id, t.order_id);
    return { ok: false, result: "already_used", title: "Already checked in", detail: t.label, buyer: t.buyer_name, ref: t.ref, usedAt: iso(t.checked_in_at) };
  }
  const result = t.status === "void" ? "void" : "unpaid";
  await logScan("entry", code, result, t.id, t.order_id);
  return { ok: false, result, title: t.status === "void" ? "Ticket cancelled" : "Order not paid", detail: `${t.label} · order ${t.ostatus}`, buyer: t.buyer_name, ref: t.ref };
}

async function merchFor(orderId: number) {
  const { rows } = await getPool().query(
    `SELECT id, kind, name, detail, qty, collected_qty FROM shop_order_items
      WHERE order_id=$1 AND (kind='product' OR (kind='ticket' AND bundle_variant_id IS NOT NULL)) ORDER BY id`,
    [orderId]
  );
  return rows.map((i: any) => ({
    id: i.id,
    label: i.kind === "ticket" ? `${i.detail} (with ${i.name})` : `${i.name}${i.detail ? ` · ${i.detail}` : ""}`,
    qty: i.qty,
    collected: i.collected_qty,
  }));
}

/** Merch booth: look up an order's merch; with collect=true hand everything outstanding over. */
export async function scanMerch(raw: string, collect: boolean): Promise<ScanResult> {
  await ensureSchema();
  const code = raw.trim().toUpperCase();
  const pool = getPool();
  let ref = code.startsWith("ORDER:") ? code.slice(6) : code;
  // Allow scanning a ticket too: find its order.
  if (/^T-/.test(ref)) {
    const { rows } = await pool.query(`SELECT o.ref FROM shop_tickets k JOIN shop_orders o ON o.id=k.order_id WHERE k.code=$1`, [ref]);
    if (rows[0]) ref = rows[0].ref;
  }
  const { rows } = await pool.query(`SELECT id, ref, buyer_name, status FROM shop_orders WHERE ref=$1`, [ref]);
  const o = rows[0];
  if (!o) {
    await logScan("merch", code, "not_found", null, null);
    return { ok: false, result: "not_found", title: "Order not found" };
  }
  if (o.status !== "paid") {
    await logScan("merch", code, "unpaid", null, o.id);
    return { ok: false, result: o.status === "refunded" ? "void" : "unpaid", title: o.status === "refunded" ? "Order refunded" : "Order not paid", buyer: o.buyer_name, ref: o.ref };
  }
  let merch = await merchFor(o.id);
  if (!merch.length) {
    await logScan("merch", code, "not_found", null, o.id);
    return { ok: false, result: "not_found", title: "No merch on this order", buyer: o.buyer_name, ref: o.ref };
  }
  const outstanding = merch.some((m) => m.collected < m.qty);
  if (collect && outstanding) {
    await pool.query(
      `UPDATE shop_order_items SET collected_qty = qty, collected_at = now()
        WHERE order_id=$1 AND collected_qty < qty AND (kind='product' OR (kind='ticket' AND bundle_variant_id IS NOT NULL))`,
      [o.id]
    );
    merch = await merchFor(o.id);
    await logScan("merch", code, "collected", null, o.id);
    return { ok: true, result: "collected", title: "Handed over", buyer: o.buyer_name, ref: o.ref, merch };
  }
  await logScan("merch", code, outstanding ? "merch" : "already_used", null, o.id);
  return outstanding
    ? { ok: true, result: "merch", title: "Merch to hand over", buyer: o.buyer_name, ref: o.ref, merch }
    : { ok: false, result: "already_used", title: "Already collected", buyer: o.buyer_name, ref: o.ref, merch };
}

