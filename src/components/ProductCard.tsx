import Link from "next/link";
import ProductVisual from "./ProductVisual";
import { formatCOP } from "@/lib/config";
import { stockLabel, type Product } from "@/lib/products";

const stockBadgeStyle: Record<"bajo-pedido" | "agotado", string> = {
  "bajo-pedido": "bg-brand text-white",
  agotado: "bg-gray-700 text-white",
};

export default function ProductCard({ product }: { product: Product }) {
  const estado = stockLabel(product);
  return (
    <Link
      href={`/producto/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg bg-white ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:shadow-lg hover:ring-brand dark:bg-ink-soft dark:ring-white/10"
    >
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-gray-50 to-gray-200 dark:from-white/5 dark:to-white/10">
        <ProductVisual
          product={product}
          sizes="(min-width: 1280px) 19vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 46vw"
          className="transition duration-300 group-hover:scale-105"
        />
        {estado !== "disponible" && (
          <span className={`absolute left-3 top-3 rounded px-2 py-0.5 text-[11px] font-bold uppercase ${stockBadgeStyle[estado]}`}>
            {estado === "bajo-pedido" ? "Bajo pedido" : "Agotado"}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">{product.referencia}</p>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink dark:text-white">{product.nombre}</h3>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="font-display text-xl font-bold text-ink dark:text-white">{formatCOP(product.precioUnidad)}</span>
        </div>
      </div>
    </Link>
  );
}
