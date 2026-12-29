import type { PoolClient } from "pg";
import { ensureSchema, getPool } from "@/lib/db";
import type { Store, StoreTicket, StoreVariant, StoreProduct, TicketKind } from "./types";

export const EVENT_SLUG = "motherland-2027";

// Orders that currently "hold" inventory.
export const TAKEN_SQL = `(o.status = 'paid' OR (o.status = 'pending' AND o.expires_at > now()))`;

type Db = Pick<PoolClient, "query">;

// ---------- availability ----------

export async function ticketAvailability(db: Db, eventId: number): Promise<Map<number, number>> {
  const { rows } = await db.query(
    `SELECT t.id, t.capacity - COALESCE(SUM(i.qty) FILTER (WHERE ${TAKEN_SQL}), 0) AS available
       FROM shop_ticket_types t
       LEFT JOIN shop_order_items i ON i.ticket_type_id = t.id AND i.kind = 'ticket'
       LEFT JOIN shop_orders o ON o.id = i.order_id
      WHERE t.event_id = $1
      GROUP BY t.id`,
    [eventId]
  );
  return new Map(rows.map((r: any) => [r.id, Math.max(0, Number(r.available))]));
}

export async function variantAvailability(db: Db, eventId: number): Promise<Map<number, number>> {
  // A variant is used by merch lines (variant_id) and by bundles (bundle_variant_id).
  const { rows } = await db.query(
    `SELECT v.id,
            v.stock - COALESCE((
              SELECT SUM(i.qty) FROM shop_order_items i JOIN shop_orders o ON o.id = i.order_id
               WHERE (i.variant_id = v.id OR i.bundle_variant_id = v.id) AND ${TAKEN_SQL}
            ), 0) AS available
       FROM shop_variants v JOIN shop_products p ON p.id = v.product_id
      WHERE p.event_id = $1`,
    [eventId]
  );
  return new Map(rows.map((r: any) => [r.id, Math.max(0, Number(r.available))]));
}

// ---------- store (public) ----------

export async function getEventId(): Promise<number> {
  await ensureSchema();
  const pool = getPool();
  const { rows } = await pool.query(`SELECT id FROM shop_events WHERE slug = $1`, [EVENT_SLUG]);
  if (rows.length) return rows[0].id;
  return seedSampleCatalog();
}

export async function getStore(): Promise<Store> {
  const eventId = await getEventId();
  const pool = getPool();
  const [{ rows: ev }, { rows: types }, { rows: prods }, { rows: vars }, tAvail, vAvail] = await Promise.all([
    pool.query(`SELECT * FROM shop_events WHERE id = $1`, [eventId]),
    pool.query(`SELECT * FROM shop_ticket_types WHERE event_id = $1 AND active ORDER BY sort, id`, [eventId]),
    pool.query(`SELECT * FROM shop_products WHERE event_id = $1 ORDER BY sort, id`, [eventId]),
    pool.query(
      `SELECT v.* FROM shop_variants v JOIN shop_products p ON p.id = v.product_id WHERE p.event_id = $1 ORDER BY v.sort, v.id`,
      [eventId]
    ),
    ticketAvailability(pool, eventId),
    variantAvailability(pool, eventId),
  ]);

  const variantsBy = new Map<number, StoreVariant[]>();
  for (const v of vars) {
    const list = variantsBy.get(v.product_id) || [];
    list.push({ id: v.id, label: v.label, available: vAvail.get(v.id) ?? 0 });
    variantsBy.set(v.product_id, list);
  }
  const productById = new Map<number, any>(prods.map((p: any) => [p.id, p]));

  const now = Date.now();
  const tickets: StoreTicket[] = types.map((t: any) => {
    let onSale = true;
    let saleNote: string | null = null;
    if (t.sales_start && new Date(t.sales_start).getTime() > now) {
      onSale = false;
      saleNote = `On sale ${new Date(t.sales_start).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
    } else if (t.sales_end && new Date(t.sales_end).getTime() < now) {
      onSale = false;
      saleNote = "Sales ended";
    } else if (t.sales_end) {
      saleNote = `Until ${new Date(t.sales_end).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
    }
    const bp = t.bundle_product_id ? productById.get(t.bundle_product_id) : null;
    return {
      id: t.id,
      kind: t.kind as TicketKind,
      tier: t.tier,
      name: t.name,
      description: t.description || "",
      perks: String(t.perks || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      badge: t.badge,
      price: t.price,
      admits: t.admits,
      maxPerOrder: t.max_per_order,
      available: tAvail.get(t.id) ?? 0,
      onSale,
      saleNote,
      bundleProduct: bp ? { id: bp.id, name: bp.name, variants: variantsBy.get(bp.id) || [] } : null,
    };
  });

  const products: StoreProduct[] = prods
    .filter((p: any) => p.active)
    .map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description || "",
      price: p.price,
      imageUrl: p.image_url || "",
      variants: variantsBy.get(p.id) || [],
    }));

  const e = ev[0];
  return {
    event: {
      id: e.id,
      slug: e.slug,
      name: e.name,
      tagline: e.tagline || "",
      startsAt: e.starts_at ? new Date(e.starts_at).toISOString() : null,
      venue: e.venue || "",
    },
    tickets,
    products,
  };
}

// ---------- sample data ----------

const SIZES = ["S", "M", "L", "XL", "XXL"];

export async function seedSampleCatalog(): Promise<number> {
  await ensureSchema();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    await client.query(`DELETE FROM shop_events WHERE slug = $1`, [EVENT_SLUG]);
    const {
      rows: [ev],
    } = await client.query(
      `INSERT INTO shop_events (slug, name, tagline, starts_at, venue, status)
       VALUES ($1, 'The Motherland Experience', 'Accra comes alive · Where culture meets the sound', '2027-03-06T14:00:00Z', 'Accra · venue TBA', 'preview')
       RETURNING id`,
      [EVENT_SLUG]
    );
    const eventId: number = ev.id;

    const product = async (sort: number, name: string, description: string, cedis: number, image: string, variants: [string, number][]) => {
      const {
        rows: [p],
      } = await client.query(
        `INSERT INTO shop_products (event_id, name, description, price, image_url, sort) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
        [eventId, name, description, cedis * 100, image, sort]
      );
      for (const [i, [label, stock]] of variants.entries()) {
        await client.query(`INSERT INTO shop_variants (product_id, label, stock, sort) VALUES ($1,$2,$3,$4)`, [p.id, label, stock, i]);
      }
      return p.id as number;
    };

    const tee = await product(1, "Motherland Tee", "Heavyweight cotton tee with the Motherland Experience print. Collect at the merch booth.", 180, "/v2/merch/tee.svg", SIZES.map((s) => [s, 60] as [string, number]));
    await product(2, "Sunset Jams Jersey", "The orange-and-black jersey from Vol. 1, back for Vol. 2.", 250, "/v2/merch/jersey.webp", SIZES.map((s) => [s, 40] as [string, number]));
    await product(3, "Sunset Jams Trucker Cap", "Black mesh trucker with the sunset logo. One size, adjustable.", 120, "/v2/merch/cap.webp", [["One size", 120]]);
    const hat = await product(4, "Kente Bucket Hat", "Kente-trim bucket hat for the day-to-night heat.", 150, "/v2/merch/bucket-hat.svg", [["One size", 80]]);

    const ticket = async (o: {
      sort: number; kind: TicketKind; name: string; cedis: number; capacity: number; description: string; perks: string[];
      badge?: string; admits?: number; max?: number; tier?: string; bundle?: number; salesEnd?: string;
    }) => {
      await client.query(
        `INSERT INTO shop_ticket_types (event_id, kind, tier, name, description, perks, badge, price, capacity, admits, max_per_order, bundle_product_id, sales_end, sort)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [eventId, o.kind, o.tier || null, o.name, o.description, o.perks.join("\n"), o.badge || null, o.cedis * 100, o.capacity,
         o.admits || 1, o.max || 10, o.bundle || null, o.salesEnd || null, o.sort]
      );
    };

    await ticket({ sort: 1, kind: "ticket", name: "Early Bird", cedis: 150, capacity: 300, badge: "Limited", salesEnd: "2027-01-31T23:59:00Z",
      description: "General admission at the lowest price — first 300 only.", perks: ["General admission", "Day-to-night access"] });
    await ticket({ sort: 2, kind: "ticket", name: "Regular", cedis: 250, capacity: 1500,
      description: "General admission for the full day and night.", perks: ["General admission", "Day-to-night access"] });
    await ticket({ sort: 3, kind: "ticket", name: "VIP", cedis: 600, capacity: 200, badge: "Best experience", max: 6,
      description: "Skip the queue and settle into the VIP lounge.", perks: ["Express entry", "VIP lounge & bar", "Welcome drink"] });

    await ticket({ sort: 10, kind: "bundle", name: "Motherland Pack", cedis: 380, capacity: 400, badge: "Save GH₵ 50", bundle: tee,
      description: "Regular ticket + Motherland Tee. Pick your size now, collect it at the merch booth.", perks: ["Regular admission", "Motherland Tee"] });
    await ticket({ sort: 11, kind: "bundle", name: "VIP Culture Pack", cedis: 720, capacity: 120, badge: "Save GH₵ 30", bundle: hat, max: 6,
      description: "VIP ticket + Kente Bucket Hat.", perks: ["VIP admission & lounge", "Kente Bucket Hat"] });

    await ticket({ sort: 20, kind: "table", tier: "Sunset Queens", name: "Queens 1K", cedis: 1000, capacity: 10, admits: 4, max: 2,
      description: "Table for 4.", perks: ["VDV Champagne ×1", "XXL Wine ×1", "Coke · Red Bull · Water ×1"] });
    await ticket({ sort: 21, kind: "table", tier: "Sunset Kings", name: "Kings 2K", cedis: 2000, capacity: 10, admits: 5, max: 2,
      description: "Table for 5.", perks: ["Black Label ×1", "Champagne ×2", "Coke · Red Bull · Water ×2"] });
    await ticket({ sort: 22, kind: "table", tier: "Sunset Ballers", name: "Ballers 5K", cedis: 5000, capacity: 8, admits: 6, max: 1,
      description: "Table for 6.", perks: ["Hennessy VS ×1", "Champagne VDV ×4", "Coke · Red Bull · Water ×5"] });
    await ticket({ sort: 23, kind: "table", tier: "Sunset Ballers", name: "Ballers 10K", cedis: 10000, capacity: 5, admits: 10, max: 1, badge: "Top tier",
      description: "Table for 10.", perks: ["Casamigos ×1", "Hennessy VSOP ×1", "Moët ×1", "Coke · Red Bull · Water ×5"] });

    await client.query("COMMIT");
    return eventId;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
