"use client";

// Almacén de datos del panel de administración, conectado a Supabase (Postgres + RLS).
// Mismo contrato de funciones que antes (useAdmin()), pero ahora todas son asíncronas.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import {
  fromProductRow,
  toProductRow,
  fromMovementRow,
  fromSaleItemRow,
  fromSaleRow,
  fromNewsRow,
  toNewsRow,
  isUuid,
  friendlyError,
} from "@/lib/supabase/mappers";
import type { AdminData, AdminProduct, MovementType, NewsItem, Sale, SaleItem, SiteContent } from "@/lib/admin/types";
import type { CategorySlug } from "@/lib/products";

const emptyContent: SiteContent = { categoryPhotos: {}, news: [], socialPhotos: [] };

type NewSale = Omit<Sale, "id" | "number" | "date" | "total" | "status">;

type Store = AdminData & {
  ready: boolean;
  saveProduct: (p: AdminProduct) => Promise<void>;
  toggleActive: (id: string) => Promise<void>;
  addMovement: (m: { productId: string; qty: number; type: MovementType; note?: string }) => Promise<string | null>;
  createSale: (s: NewSale) => Promise<{ ok: true; sale: Sale } | { ok: false; error: string }>;
  cancelSale: (id: string) => Promise<string | null>;
  product: (id: string) => AdminProduct | undefined;
  setCategoryPhoto: (categoria: CategorySlug, url: string) => Promise<void>;
  saveNews: (item: NewsItem) => Promise<void>;
  removeNews: (id: string) => Promise<void>;
  addSocialPhoto: (url: string) => Promise<void>;
  removeSocialPhoto: (url: string) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

async function loadSales() {
  const { data } = await supabaseBrowser
    .from("sales")
    .select("*, sale_items(*)")
    .order("created_at", { ascending: false });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (data ?? []).map((r: any) => fromSaleRow(r, (r.sale_items ?? []).map(fromSaleItemRow)));
}

export function AdminStoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AdminData>({ products: [], movements: [], sales: [], content: emptyContent });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const [prod, mov, sales, cat, news, social] = await Promise.all([
        supabaseBrowser.from("products").select("*").order("created_at", { ascending: false }),
        supabaseBrowser.from("inventory_movements").select("*").order("created_at", { ascending: false }).limit(500),
        loadSales(),
        supabaseBrowser.from("categories").select("slug, image_url"),
        supabaseBrowser.from("news").select("*").order("fecha", { ascending: false }),
        supabaseBrowser.from("social_photos").select("*").order("sort", { ascending: true }),
      ]);
      if (!active) return;
      const categoryPhotos = Object.fromEntries(
        ((cat.data ?? []) as unknown as { slug: string; image_url: string | null }[])
          .filter((c) => c.image_url)
          .map((c) => [c.slug, c.image_url as string]),
      );
      setData({
        products: (prod.data ?? []).map(fromProductRow),
        movements: (mov.data ?? []).map(fromMovementRow),
        sales,
        content: {
          categoryPhotos,
          news: (news.data ?? []).map(fromNewsRow),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          socialPhotos: (social.data ?? []).map((r: any) => r.url as string),
        },
      });
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const product = useCallback((id: string) => data.products.find((p) => p.id === id), [data.products]);

  const refetchProductsAndMovements = useCallback(async () => {
    const [prodRows, moveRows] = await Promise.all([
      supabaseBrowser.from("products").select("*"),
      supabaseBrowser.from("inventory_movements").select("*").order("created_at", { ascending: false }).limit(500),
    ]);
    setData((d) => ({
      ...d,
      products: prodRows.data ? prodRows.data.map(fromProductRow) : d.products,
      movements: moveRows.data ? moveRows.data.map(fromMovementRow) : d.movements,
    }));
  }, []);

  const value = useMemo<Store>(
    () => ({
      ...data,
      ready,
      product,

      saveProduct: async (p) => {
        const row = toProductRow(p);
        const query = isUuid(p.id)
          ? supabaseBrowser.from("products").update(row).eq("id", p.id).select().single()
          : supabaseBrowser.from("products").insert(row).select().single();
        const { data: r, error } = await query;
        if (error) throw new Error(friendlyError(error));
        setData((d) => ({
          ...d,
          products: isUuid(p.id)
            ? d.products.map((x) => (x.id === p.id ? fromProductRow(r) : x))
            : [fromProductRow(r), ...d.products],
        }));
      },

      toggleActive: async (id) => {
        const current = data.products.find((p) => p.id === id);
        if (!current) return;
        const { data: r, error } = await supabaseBrowser
          .from("products")
          .update({ activo: !current.activo })
          .eq("id", id)
          .select()
          .single();
        if (error) throw new Error(friendlyError(error));
        setData((d) => ({ ...d, products: d.products.map((p) => (p.id === id ? fromProductRow(r) : p)) }));
      },

      addMovement: async ({ productId, qty, type, note }) => {
        const { data: row, error } = await supabaseBrowser.rpc("register_movement", {
          p_product_id: productId,
          p_qty: qty,
          p_type: type,
          p_note: note ?? null,
        });
        if (error) return error.message;
        await refetchProductsAndMovements();
        setData((d) => ({ ...d, movements: [fromMovementRow(row), ...d.movements] }));
        return null;
      },

      createSale: async (s) => {
        const items = s.items.filter((i) => i.qty > 0);
        if (!items.length) return { ok: false, error: "Agrega al menos un producto" };
        const need = new Map<string, number>();
        items.forEach((i) => need.set(i.productId, (need.get(i.productId) ?? 0) + i.qty));
        for (const [pid, q] of need) {
          const p = data.products.find((x) => x.id === pid);
          if (!p || p.stock < q) return { ok: false, error: `Stock insuficiente de ${p?.nombre ?? "producto"}` };
        }
        const { data: saleRow, error } = await supabaseBrowser.rpc("register_sale", {
          p_channel: s.channel,
          p_payment: s.payment,
          p_customer: s.customer ?? null,
          p_discount: s.discount,
          p_items: items.map((i: SaleItem) => ({ product_id: i.productId, qty: i.qty, price: i.price })),
        });
        if (error) return { ok: false, error: error.message };
        const sale = fromSaleRow(saleRow, items);
        await refetchProductsAndMovements();
        setData((d) => ({ ...d, sales: [sale, ...d.sales] }));
        return { ok: true, sale };
      },

      cancelSale: async (id) => {
        const { error } = await supabaseBrowser.rpc("cancel_sale", { p_sale_id: id });
        if (error) return error.message;
        const [sales] = await Promise.all([loadSales(), refetchProductsAndMovements()]);
        setData((d) => ({ ...d, sales }));
        return null;
      },

      setCategoryPhoto: async (categoria, url) => {
        const { error } = await supabaseBrowser.from("categories").update({ image_url: url || null }).eq("slug", categoria);
        if (error) throw new Error(friendlyError(error));
        setData((d) => ({
          ...d,
          content: { ...d.content, categoryPhotos: { ...d.content.categoryPhotos, [categoria]: url || undefined } },
        }));
      },

      saveNews: async (item) => {
        const row = toNewsRow(item);
        const query = isUuid(item.id)
          ? supabaseBrowser.from("news").update(row).eq("id", item.id).select().single()
          : supabaseBrowser.from("news").insert(row).select().single();
        const { data: r, error } = await query;
        if (error) throw new Error(friendlyError(error));
        setData((d) => ({
          ...d,
          content: {
            ...d.content,
            news: isUuid(item.id)
              ? d.content.news.map((n) => (n.id === item.id ? fromNewsRow(r) : n))
              : [fromNewsRow(r), ...d.content.news],
          },
        }));
      },

      removeNews: async (id) => {
        const { error } = await supabaseBrowser.from("news").delete().eq("id", id);
        if (error) throw new Error(friendlyError(error));
        setData((d) => ({ ...d, content: { ...d.content, news: d.content.news.filter((n) => n.id !== id) } }));
      },

      addSocialPhoto: async (url) => {
        const { data: r, error } = await supabaseBrowser.from("social_photos").insert({ url }).select().single();
        if (error) throw new Error(friendlyError(error));
        setData((d) => ({ ...d, content: { ...d.content, socialPhotos: [r.url as string, ...d.content.socialPhotos] } }));
      },

      removeSocialPhoto: async (url) => {
        const { error } = await supabaseBrowser.from("social_photos").delete().eq("url", url);
        if (error) throw new Error(friendlyError(error));
        setData((d) => ({ ...d, content: { ...d.content, socialPhotos: d.content.socialPhotos.filter((u) => u !== url) } }));
      },
    }),
    [data, ready, product, refetchProductsAndMovements],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdmin() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAdmin debe usarse dentro de AdminStoreProvider");
  return c;
}
