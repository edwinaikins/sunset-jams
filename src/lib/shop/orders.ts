import { randomBytes, randomInt } from "crypto";
import { ensureSchema, getPool } from "@/lib/db";
import { getEventId, ticketAvailability, variantAvailability } from "./catalog";
import { HOLD_MINUTES, type CartLine } from "./types";

export class OrderError extends Error {}

// Unambiguous alphabet (no 0/O, 1/I/L) so codes can be read out or typed at the gate.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
function code(len: number): string {
  let s = "";
  for (let i = 0; i < len; i++) s += ALPHABET[randomInt(ALPHABET.length)];
  return s;
}
export const newOrderRef = () => `MX-${code(6)}`;
export const newTicketCode = () => `T-${code(4)}-${code(4)}`;

export type Buyer = { name: string; phone: string; email?: string };

function phoneKey(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("233")) d = d.slice(3);
  if (d.startsWith("0")) d = d.slice(1);
  return d;
}

export function validateBuyer(b: any): Buyer {
  const name = String(b?.name || "").trim().slice(0, 120);
  const phone = String(b?.phone || "").trim().slice(0, 40);
  const email = String(b?.email || "").trim().slice(0, 160);
  if (!name) throw new OrderError("Please enter your name.");
  const k = phoneKey(phone);
  if (k.length < 7 || k.length > 15) throw new OrderError("Please enter a valid phone number for your mobile money and tickets.");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new OrderError("That email address doesn’t look right.");
  return { name, phone, email: email || undefined };
}

function cleanLines(input: any): CartLine[] {
  if (!Array.isArray(input) || input.length === 0) throw new OrderError("Your cart is empty.");
  if (input.length > 30) throw new OrderError("Too many items in one order.");
  return input.map((l: any) => {
    const qty = Math.floor(Number(l?.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > 20) throw new OrderError("Invalid quantity.");
    if (l?.kind === "ticket") {
      return { kind: "ticket", ticketTypeId: Number(l.ticketTypeId), qty, bundleVariantId: l.bundleVariantId ? Number(l.bundleVariantId) : undefined };
    }
    if (l?.kind === "product") return { kind: "product", variantId: Number(l.variantId), qty };
    throw new OrderError("Invalid cart item.");
  });
}

// Creates a pending order that holds its tickets/stock for HOLD_MINUTES.
// Runs in one transaction with the catalogue rows locked, so two buyers can never
// both take the last ticket.
export async function createOrder(rawLines: any, rawBuyer: any, opts: { sample?: boolean } = {}) {
  const buyer = validateBuyer(rawBuyer);
  const lines = cleanLines(rawLines);
  const eventId = await getEventId();
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const { rows: types } = await client.query(
      `SELECT * FROM shop_ticket_types WHERE event_id = $1 FOR UPDATE`,
      [eventId]
    );
    const { rows: variants } = await client.query(
      `SELECT v.*, p.name AS product_name, p.price, p.active AS product_active
         FROM shop_variants v JOIN shop_products p ON p.id = v.product_id
        WHERE p.event_id = $1 FOR UPDATE OF v`,
      [eventId]
    );
    const typeById = new Map<number, any>(types.map((t: any) => [t.id, t]));
    const varById = new Map<number, any>(variants.map((v: any) => [v.id, v]));
    const tAvail = await ticketAvailability(client, eventId);
    const vAvail = await variantAvailability(client, eventId);

    // Total demand per ticket type and per variant across the whole cart.
    const needT = new Map<number, number>();
    const needV = new Map<number, number>();
    const items: { kind: string; ticketTypeId?: number; variantId?: number; bundleVariantId?: number; name: string; detail: string | null; qty: number; unit: number }[] = [];
    const now = Date.now();

    for (const l of lines) {
      if (l.kind === "ticket") {
        const t = typeById.get(l.ticketTypeId);
        if (!t || !t.active) throw new OrderError("One of the tickets in your cart is no longer available.");
        if (t.sales_start && new Date(t.sales_start).getTime() > now) throw new OrderError(`${t.name} isn’t on sale yet.`);
        if (t.sales_end && new Date(t.sales_end).getTime() < now) throw new OrderError(`${t.name} sales have ended.`);
        needT.set(t.id, (needT.get(t.id) || 0) + l.qty);
        if (needT.get(t.id)! > t.max_per_order) throw new OrderError(`You can buy up to ${t.max_per_order} × ${t.name} per order.`);
        let detail: string | null = null;
        if (t.bundle_product_id) {
          const v = l.bundleVariantId ? varById.get(l.bundleVariantId) : null;
          if (!v || v.product_id !== t.bundle_product_id) throw new OrderError(`Please choose a size for ${t.name}.`);
          needV.set(v.id, (needV.get(v.id) || 0) + l.qty);
          detail = `${v.product_name} · ${v.label}`;
        }
        items.push({ kind: "ticket", ticketTypeId: t.id, bundleVariantId: t.bundle_product_id ? l.bundleVariantId : undefined, name: t.name, detail, qty: l.qty, unit: t.price });
      } else {
        const v = varById.get(l.variantId);
        if (!v || !v.product_active) throw new OrderError("One of the items in your cart is no longer available.");
        needV.set(v.id, (needV.get(v.id) || 0) + l.qty);
        items.push({ kind: "product", variantId: v.id, name: v.product_name, detail: v.label, qty: l.qty, unit: v.price });
      }
    }

    for (const [id, n] of needT) {
      const left = tAvail.get(id) ?? 0;
      if (n > left) throw new OrderError(left === 0 ? `${typeById.get(id).name} just sold out.` : `Only ${left} × ${typeById.get(id).name} left.`);
    }
    for (const [id, n] of needV) {
      const left = vAvail.get(id) ?? 0;
      const v = varById.get(id);
      if (n > left) throw new OrderError(left === 0 ? `${v.product_name} (${v.label}) just sold out.` : `Only ${left} × ${v.product_name} (${v.label}) left.`);
    }

    const subtotal = items.reduce((s, i) => s + i.unit * i.qty, 0);
    const ref = newOrderRef();
    const key = randomBytes(18).toString("base64url");
    const {
      rows: [order],
    } = await client.query(
      `INSERT INTO shop_orders (ref, access_key, event_id, buyer_name, email, phone, status, subtotal, total, is_sample, expires_at)
       VALUES ($1,$2,$3,$4,$5,$6,'pending',$7,$7,$8, now() + ($9 || ' minutes')::interval) RETURNING id, ref, access_key, total, expires_at`,
      [ref, key, eventId, buyer.name, buyer.email || null, buyer.phone, subtotal, Boolean(opts.sample), String(HOLD_MINUTES)]
    );
    for (const i of items) {
      await client.query(
        `INSERT INTO shop_order_items (order_id, kind, ticket_type_id, variant_id, bundle_variant_id, name, detail, qty, unit_price)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [order.id, i.kind, i.ticketTypeId || null, i.variantId || null, i.bundleVariantId || null, i.name, i.detail, i.qty, i.unit]
      );
    }
    await client.query("COMMIT");
    return { ref: order.ref as string, key: order.access_key as string, total: order.total as number };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

// Marks a pending order paid and issues one QR ticket per admission item
// (a table is one ticket that admits several people).
export async function confirmPayment(ref: string, payment: { provider: string; method: string; reference: string }) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(`SELECT * FROM shop_orders WHERE ref = $1 FOR UPDATE`, [ref]);
    const o = rows[0];
    if (!o) throw new OrderError("Order not found.");
    if (o.status === "paid") {
      await client.query("COMMIT");
      return o;
    }
    if (o.status !== "pending") throw new OrderError("This order can no longer be paid.");
    if (new Date(o.expires_at).getTime() < Date.now()) {
      await client.query(`UPDATE shop_orders SET status = 'expired', closed_at = now() WHERE id = $1`, [o.id]);
      await client.query("COMMIT");
      throw new OrderError("This checkout expired before payment. Your items were released — please start again.");
    }
    await client.query(
      `UPDATE shop_orders SET status = 'paid', paid_at = now(), payment_provider = $2, payment_method = $3, payment_ref = $4 WHERE id = $1`,
      [o.id, payment.provider, payment.method, payment.reference]
    );
    const { rows: items } = await client.query(
      `SELECT i.*, t.admits FROM shop_order_items i LEFT JOIN shop_ticket_types t ON t.id = i.ticket_type_id
        WHERE i.order_id = $1 AND i.kind = 'ticket' ORDER BY i.id`,
      [o.id]
    );
    for (const it of items) {
      for (let n = 0; n < it.qty; n++) {
        await client.query(
          `INSERT INTO shop_tickets (order_id, order_item_id, ticket_type_id, code, label, admits) VALUES ($1,$2,$3,$4,$5,$6)`,
          [o.id, it.id, it.ticket_type_id, newTicketCode(), it.name, it.admits || 1]
        );
      }
    }
    await client.query("COMMIT");
    return { ...o, status: "paid" };
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

export async function failPayment(ref: string) {
  await getPool().query(
    `UPDATE shop_orders SET status = 'failed', closed_at = now() WHERE ref = $1 AND status = 'pending'`,
    [ref]
  );
}

export type OrderView = {
  ref: string;
  status: string;
  buyerName: string;
  phone: string;
  email: string | null;
  total: number;
  createdAt: string;
  expiresAt: string;
  paidAt: string | null;
  paymentMethod: string | null;
  paymentRef: string | null;
  isSample: boolean;
  items: { id: number; kind: string; name: string; detail: string | null; qty: number; unitPrice: number; collectedQty: number }[];
  tickets: { id: number; code: string; label: string; admits: number; status: string; checkedInAt: string | null }[];
};

export async function getOrder(ref: string): Promise<(OrderView & { accessKey: string; id: number }) | null> {
  await ensureSchema();
  const pool = getPool();
  const { rows } = await pool.query(`SELECT * FROM shop_orders WHERE ref = $1`, [ref]);
  const o = rows[0];
  if (!o) return null;
  const [{ rows: items }, { rows: tickets }] = await Promise.all([
    pool.query(`SELECT * FROM shop_order_items WHERE order_id = $1 ORDER BY kind DESC, id`, [o.id]),
    pool.query(`SELECT * FROM shop_tickets WHERE order_id = $1 ORDER BY id`, [o.id]),
  ]);
  const expired = o.status === "pending" && new Date(o.expires_at).getTime() < Date.now();
  return {
    id: o.id,
    accessKey: o.access_key,
    ref: o.ref,
    status: expired ? "expired" : o.status,
    buyerName: o.buyer_name,
    phone: o.phone,
    email: o.email,
    total: o.total,
    createdAt: new Date(o.created_at).toISOString(),
    expiresAt: new Date(o.expires_at).toISOString(),
    paidAt: o.paid_at ? new Date(o.paid_at).toISOString() : null,
    paymentMethod: o.payment_method,
    paymentRef: o.payment_ref,
    isSample: o.is_sample,
    items: items.map((i: any) => ({ id: i.id, kind: i.kind, name: i.name, detail: i.detail, qty: i.qty, unitPrice: i.unit_price, collectedQty: i.collected_qty })),
    tickets: tickets.map((t: any) => ({ id: t.id, code: t.code, label: t.label, admits: t.admits, status: t.status, checkedInAt: t.checked_in_at ? new Date(t.checked_in_at).toISOString() : null })),
  };
}

// Buyers reach their order with ref + secret key (sent in the link, never guessable).
export async function getOrderForBuyer(ref: string, key: string) {
  const o = await getOrder(ref);
  if (!o || !key || o.accessKey !== key) return null;
  return o;
}

// Merch lines = product items + the merch half of bundles.
export function merchLines(o: OrderView) {
  return o.items.filter((i) => i.kind === "product" || (i.kind === "ticket" && i.detail));
}
