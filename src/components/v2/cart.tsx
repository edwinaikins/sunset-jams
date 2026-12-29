"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartLine } from "@/lib/shop/types";

export type CartItem = {
  key: string; // identity: same ticket+size or same variant merges
  line: CartLine;
  name: string;
  detail: string | null;
  price: number; // pesewas, display only — the server re-prices every order
  max: number;
};

type CartCtx = {
  items: CartItem[];
  count: number;
  total: number;
  ready: boolean;
  add: (item: Omit<CartItem, "key">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  lastAdded: { name: string; at: number } | null;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE = "sj2-cart-v1";

export function keyFor(line: CartLine) {
  return line.kind === "ticket" ? `t:${line.ticketTypeId}:${line.bundleVariantId || 0}` : `p:${line.variantId}`;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState<CartCtx["lastAdded"]>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const add = useCallback((item: Omit<CartItem, "key">, qty = 1) => {
    const key = keyFor(item.line);
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) {
        const n = Math.min(found.max, found.line.qty + qty);
        return prev.map((i) => (i.key === key ? { ...i, line: { ...i.line, qty: n } } : i));
      }
      return [...prev, { ...item, key, line: { ...item.line, qty: Math.min(item.max, qty) } }];
    });
    setLastAdded({ name: item.detail ? `${item.name} (${item.detail})` : item.name, at: Date.now() });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, line: { ...i.line, qty: Math.min(i.max, qty) } } : i))
    );
  }, []);

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const count = items.reduce((s, i) => s + i.line.qty, 0);
    const total = items.reduce((s, i) => s + i.line.qty * i.price, 0);
    return { items, count, total, ready, add, setQty, remove, clear, lastAdded };
  }, [items, ready, add, setQty, remove, clear, lastAdded]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart outside CartProvider");
  return c;
}
