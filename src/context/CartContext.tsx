"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Product } from "@/lib/products";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PRODUCT_COLUMNS, toProduct } from "@/lib/supabase/catalog-shared";

export type CartItem = { slug: string; qty: number };
export type CartLine = CartItem & { product: Product; subtotal: number };

type CartCtx = {
  lines: CartLine[];
  count: number;
  total: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (product: Product, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "golary-cart-v2";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [cache, setCache] = useState<Record<string, Product>>({});
  const [isOpen, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
    } catch {}
  }, [items, loaded]);

  // Clave estable (string, no array) para no volver a pedir los mismos productos en
  // cada cambio de cantidad (+/-): solo cambia cuando cambia el CONJUNTO de slugs.
  const missingKey = useMemo(
    () => [...new Set(items.map((i) => i.slug))].filter((s) => !cache[s]).sort().join(","),
    [items, cache],
  );
  useEffect(() => {
    if (!missingKey) return;
    let cancelled = false;
    supabaseBrowser
      .from("products")
      .select(PRODUCT_COLUMNS)
      .in("slug", missingKey.split(","))
      .eq("activo", true)
      .then(({ data }) => {
        if (cancelled || !data) return;
        const rows = data as unknown as { slug: string }[];
        setCache((prev) => ({ ...prev, ...Object.fromEntries(rows.map((r) => [r.slug, toProduct(r)])) }));
      });
    return () => {
      cancelled = true;
    };
  }, [missingKey]);

  const value = useMemo<CartCtx>(() => {
    const lines = items.flatMap((it) => {
      const product = cache[it.slug];
      return product ? [{ ...it, product, subtotal: product.precioUnidad * it.qty }] : [];
    });
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.subtotal, 0),
      isOpen,
      open: () => setOpen(true),
      close: () => setOpen(false),
      add: (product, qty = 1) => {
        setCache((prev) => (prev[product.slug] ? prev : { ...prev, [product.slug]: product }));
        setItems((prev) =>
          prev.some((p) => p.slug === product.slug)
            ? prev.map((p) => (p.slug === product.slug ? { ...p, qty: p.qty + qty } : p))
            : [...prev, { slug: product.slug, qty }],
        );
        setOpen(true);
      },
      setQty: (slug, qty) =>
        setItems((prev) =>
          qty <= 0 ? prev.filter((p) => p.slug !== slug) : prev.map((p) => (p.slug === slug ? { ...p, qty } : p)),
        ),
      remove: (slug) => setItems((prev) => prev.filter((p) => p.slug !== slug)),
      clear: () => setItems([]),
    };
  }, [items, cache, isOpen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart debe usarse dentro de CartProvider");
  return c;
}
