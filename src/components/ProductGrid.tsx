"use client";

import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import type { Product } from "@/lib/products";

const sorts = {
  relevancia: "Relevancia",
  "precio-asc": "Precio: menor a mayor",
  "precio-desc": "Precio: mayor a menor",
} as const;

export default function ProductGrid({ products }: { products: Product[] }) {
  const [sort, setSort] = useState<keyof typeof sorts>("relevancia");
  const [hideSoldOut, setHideSoldOut] = useState(false);

  const list = useMemo(() => {
    const l = products.filter((p) => !hideSoldOut || p.stock > 0 || p.disponibleBajoPedido);
    if (sort === "precio-asc") l.sort((a, b) => a.precioUnidad - b.precioUnidad);
    if (sort === "precio-desc") l.sort((a, b) => b.precioUnidad - a.precioUnidad);
    return l;
  }, [products, sort, hideSoldOut]);

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_1fr]">
      <aside className="space-y-6">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink dark:text-white">
          <input type="checkbox" checked={hideSoldOut} onChange={(e) => setHideSoldOut(e.target.checked)} className="size-4 accent-brand" />
          Ocultar agotados
        </label>
      </aside>

      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500 dark:text-gray-400">{list.length} productos</p>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as keyof typeof sorts)}
            className="rounded-full bg-white px-4 py-2 text-sm ring-1 ring-gray-300 outline-none focus:ring-brand dark:bg-ink-soft dark:text-white dark:ring-white/20"
          >
            {Object.entries(sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        {list.length === 0 ? (
          <p className="rounded-lg bg-gray-50 p-10 text-center text-gray-500 dark:bg-white/5 dark:text-gray-400">No hay productos con esos filtros.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {list.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
