// Vol. 2 ticketing + shop tables. Money is stored in pesewas (GH₵1 = 100).
//
// Inventory rule: an item is "taken" while its order is paid, or pending and not
// yet expired (checkout holds stock for 15 minutes while the buyer pays).
export const SHOP_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS shop_events (
    id SERIAL PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    tagline TEXT,
    starts_at TIMESTAMPTZ,
    venue TEXT,
    status TEXT NOT NULL DEFAULT 'preview',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS shop_products (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES shop_events(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price INTEGER NOT NULL,
    image_url TEXT,
    sort INTEGER NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS shop_variants (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
    label TEXT NOT NULL,
    stock INTEGER NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS shop_ticket_types (
    id SERIAL PRIMARY KEY,
    event_id INTEGER NOT NULL REFERENCES shop_events(id) ON DELETE CASCADE,
    kind TEXT NOT NULL DEFAULT 'ticket',
    tier TEXT,
    name TEXT NOT NULL,
    description TEXT,
    perks TEXT,
    badge TEXT,
    price INTEGER NOT NULL,
    capacity INTEGER NOT NULL,
    admits INTEGER NOT NULL DEFAULT 1,
    max_per_order INTEGER NOT NULL DEFAULT 10,
    bundle_product_id INTEGER REFERENCES shop_products(id) ON DELETE SET NULL,
    sales_start TIMESTAMPTZ,
    sales_end TIMESTAMPTZ,
    sort INTEGER NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS shop_orders (
    id SERIAL PRIMARY KEY,
    ref TEXT NOT NULL UNIQUE,
    access_key TEXT NOT NULL,
    event_id INTEGER NOT NULL REFERENCES shop_events(id) ON DELETE CASCADE,
    buyer_name TEXT NOT NULL,
    email TEXT,
    phone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    subtotal INTEGER NOT NULL,
    total INTEGER NOT NULL,
    payment_provider TEXT,
    payment_method TEXT,
    payment_ref TEXT,
    is_sample BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL,
    paid_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ
  );
  CREATE INDEX IF NOT EXISTS shop_orders_status_idx ON shop_orders (event_id, status);

  CREATE TABLE IF NOT EXISTS shop_order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES shop_orders(id) ON DELETE CASCADE,
    kind TEXT NOT NULL,
    ticket_type_id INTEGER REFERENCES shop_ticket_types(id) ON DELETE SET NULL,
    variant_id INTEGER REFERENCES shop_variants(id) ON DELETE SET NULL,
    bundle_variant_id INTEGER REFERENCES shop_variants(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    detail TEXT,
    qty INTEGER NOT NULL,
    unit_price INTEGER NOT NULL,
    collected_qty INTEGER NOT NULL DEFAULT 0,
    collected_at TIMESTAMPTZ
  );
  CREATE INDEX IF NOT EXISTS shop_order_items_order_idx ON shop_order_items (order_id);

  CREATE TABLE IF NOT EXISTS shop_tickets (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES shop_orders(id) ON DELETE CASCADE,
    order_item_id INTEGER REFERENCES shop_order_items(id) ON DELETE CASCADE,
    ticket_type_id INTEGER REFERENCES shop_ticket_types(id) ON DELETE SET NULL,
    code TEXT NOT NULL UNIQUE,
    label TEXT NOT NULL,
    admits INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'valid',
    checked_in_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  CREATE TABLE IF NOT EXISTS shop_scans (
    id SERIAL PRIMARY KEY,
    mode TEXT NOT NULL,
    code TEXT NOT NULL,
    result TEXT NOT NULL,
    ticket_id INTEGER REFERENCES shop_tickets(id) ON DELETE SET NULL,
    order_id INTEGER REFERENCES shop_orders(id) ON DELETE SET NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
`;
