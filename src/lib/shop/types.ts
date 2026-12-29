// Shared shapes for the Vol. 2 store (safe to import from client components).

export type TicketKind = "ticket" | "bundle" | "table";

export type StoreVariant = { id: number; label: string; available: number };

export type StoreProduct = {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  variants: StoreVariant[];
};

export type StoreTicket = {
  id: number;
  kind: TicketKind;
  tier: string | null;
  name: string;
  description: string;
  perks: string[];
  badge: string | null;
  price: number;
  admits: number;
  maxPerOrder: number;
  available: number;
  onSale: boolean;
  saleNote: string | null;
  bundleProduct: { id: number; name: string; variants: StoreVariant[] } | null;
};

export type StoreEvent = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  startsAt: string | null;
  venue: string;
};

export type Store = { event: StoreEvent; tickets: StoreTicket[]; products: StoreProduct[] };

// What the browser sends to create an order.
export type CartLine =
  | { kind: "ticket"; ticketTypeId: number; qty: number; bundleVariantId?: number }
  | { kind: "product"; variantId: number; qty: number };

export const HOLD_MINUTES = 15;
