"use client";

// Almacén de datos del panel de administración.
// PROTOTIPO: guarda todo en este navegador (localStorage). En la siguiente fase estas mismas
// funciones se conectan a Supabase y los datos quedan en la nube, compartidos y seguros.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { buildSeed } from "@/lib/admin/seed";
import type { AdminData, AdminProduct, Movement, MovementType, NewsItem, Sale, SaleItem, SiteContent } from "@/lib/admin/types";
import type { CategorySlug } from "@/lib/products";

const KEY = "golary-admin-data-v2";
const emptyContent: SiteContent = { categoryPhotos: {}, news: [], socialPhotos: [] };

type NewSale = Omit<Sale, "id" | "number" | "date" | "total" | "status">;

type Store = AdminData & {
  ready: boolean;
  saveProduct: (p: AdminProduct) => void;
  toggleActive: (id: string) => void;
  addMovement: (m: { productId: string; qty: number; type: MovementType; note?: string }) => string | null;
  createSale: (s: NewSale) => { ok: true; sale: Sale } | { ok: false; error: string };
  cancelSale: (id: string) => void;
  resetDemo: () => void;
  product: (id: string) => AdminProduct | undefined;
  setCategoryPhoto: (categoria: CategorySlug, url: string) => void;
  saveNews: (item: NewsItem) => void;
  removeNews: (id: string) => void;
  addSocialPhoto: (url: string) => void;
  removeSocialPhoto: (url: string) => void;
};

const Ctx = createContext<Store | null>(null);
const uid = () => Math.random().toString(36).slice(2, 10);

function applyStock(products: AdminProduct[], changes: { productId: string; qty: number }[]) {
  return products.map((p) => {
    const delta = changes.filter((c) => c.productId === p.id).reduce((n, c) => n + c.qty, 0);
    return delta ? { ...p, stock: p.stock + delta } : p;
  });
}

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AdminData>({ products: [], movements: [], sales: [], content: emptyContent });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let initial: AdminData | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) initial = JSON.parse(raw);
    } catch {}
    // `content` es un campo nuevo: si el dato guardado es de antes de este cambio, no existe.
    setData(initial ? { ...initial, content: initial.content ?? emptyContent } : buildSeed());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {}
  }, [data, ready]);

  const product = useCallback((id: string) => data.products.find((p) => p.id === id), [data.products]);

  const value = useMemo<Store>(
    () => ({
      ...data,
      ready,
      product,

      saveProduct: (p) =>
        setData((d) => {
          const exists = d.products.some((x) => x.id === p.id);
          return { ...d, products: exists ? d.products.map((x) => (x.id === p.id ? p : x)) : [p, ...d.products] };
        }),

      toggleActive: (id) =>
        setData((d) => ({ ...d, products: d.products.map((p) => (p.id === id ? { ...p, activo: !p.activo } : p)) })),

      addMovement: ({ productId, qty, type, note }) => {
        const p = data.products.find((x) => x.id === productId);
        if (!p) return "Producto no encontrado";
        if (!qty) return "La cantidad no puede ser cero";
        if (p.stock + qty < 0) return `Stock insuficiente: hay ${p.stock} unidades`;
        const m: Movement = { id: uid(), date: new Date().toISOString(), productId, qty, type, note };
        setData((d) => ({ ...d, products: applyStock(d.products, [m]), movements: [m, ...d.movements] }));
        return null;
      },

      createSale: (s) => {
        const items = s.items.filter((i) => i.qty > 0);
        if (!items.length) return { ok: false, error: "Agrega al menos un producto" };
        // Validar stock sumando cantidades repetidas del mismo producto.
        const need = new Map<string, number>();
        items.forEach((i) => need.set(i.productId, (need.get(i.productId) ?? 0) + i.qty));
        for (const [pid, q] of need) {
          const p = data.products.find((x) => x.id === pid);
          if (!p || p.stock < q) return { ok: false, error: `Stock insuficiente de ${p?.nombre ?? "producto"}` };
        }
        const gross = items.reduce((n, i) => n + i.qty * i.price, 0);
        const number = Math.max(1000, ...data.sales.map((x) => x.number)) + 1;
        const sale: Sale = {
          ...s,
          items,
          id: uid(),
          number,
          date: new Date().toISOString(),
          discount: Math.min(s.discount, gross),
          total: gross - Math.min(s.discount, gross),
          status: "pagada",
        };
        const moves: Movement[] = items.map((i: SaleItem) => ({
          id: uid(), date: sale.date, productId: i.productId, qty: -i.qty, type: "venta", note: `Venta #${number}`,
        }));
        setData((d) => ({ ...d, products: applyStock(d.products, moves), movements: [...moves, ...d.movements], sales: [sale, ...d.sales] }));
        return { ok: true, sale };
      },

      cancelSale: (id) =>
        setData((d) => {
          const sale = d.sales.find((x) => x.id === id);
          if (!sale || sale.status === "anulada") return d;
          const moves: Movement[] = sale.items.map((i) => ({
            id: uid(), date: new Date().toISOString(), productId: i.productId, qty: i.qty, type: "anulacion", note: `Anulación venta #${sale.number}`,
          }));
          return {
            ...d,
            products: applyStock(d.products, moves),
            movements: [...moves, ...d.movements],
            sales: d.sales.map((x) => (x.id === id ? { ...x, status: "anulada" } : x)),
          };
        }),

      setCategoryPhoto: (categoria, url) =>
        setData((d) => ({ ...d, content: { ...d.content, categoryPhotos: { ...d.content.categoryPhotos, [categoria]: url || undefined } } })),

      saveNews: (item) =>
        setData((d) => {
          const exists = d.content.news.some((n) => n.id === item.id);
          const news = exists ? d.content.news.map((n) => (n.id === item.id ? item : n)) : [item, ...d.content.news];
          return { ...d, content: { ...d.content, news } };
        }),

      removeNews: (id) =>
        setData((d) => ({ ...d, content: { ...d.content, news: d.content.news.filter((n) => n.id !== id) } })),

      addSocialPhoto: (url) =>
        setData((d) => ({ ...d, content: { ...d.content, socialPhotos: [url, ...d.content.socialPhotos] } })),

      removeSocialPhoto: (url) =>
        setData((d) => ({ ...d, content: { ...d.content, socialPhotos: d.content.socialPhotos.filter((u) => u !== url) } })),

      resetDemo: () => setData(buildSeed()),
    }),
    [data, ready, product],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdmin() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAdmin debe usarse dentro de AdminStoreProvider");
  return c;
}

// Lectura liviana del contenido editable (fotos de categoría, noticias, galería social)
// para usar en la tienda pública SIN envolverla en AdminStoreProvider (que carga todo el
// catálogo/ventas del panel). Es de solo lectura: para editar, usa el panel admin.
export function useSiteContent() {
  const [content, setContent] = useState(emptyContent);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const saved = raw ? (JSON.parse(raw) as AdminData).content : null;
      if (saved) setContent(saved);
    } catch {}
  }, []);
  return content;
}
