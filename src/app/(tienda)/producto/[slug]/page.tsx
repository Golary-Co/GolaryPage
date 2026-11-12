import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Factory, RotateCcw, Truck } from "lucide-react";
import AddToCart from "@/components/AddToCart";
import ProductVisual from "@/components/ProductVisual";
import ProductRail from "@/components/ProductRail";
import { formatCOP } from "@/lib/config";
import { getCategory, getProduct, publicProducts, productsByCategory, stockLabel } from "@/lib/products";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publicProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: p.nombre, description: p.descripcion } : {};
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = getProduct(slug);
  if (!p) notFound();
  const cat = getCategory(p.categoria)!;
  const related = productsByCategory(p.categoria).filter((x) => x.slug !== p.slug);
  const estado = stockLabel(p);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.nombre,
    description: p.descripcion,
    brand: { "@type": "Brand", name: "Golary" },
    offers: {
      "@type": "Offer",
      priceCurrency: "COP",
      price: p.precioUnidad,
      availability: estado === "agotado" ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-7xl px-4 py-6">
        <nav className="mb-4 text-xs text-gray-500 dark:text-gray-400">
          <Link href="/" className="hover:underline">Inicio</Link> /{" "}
          <Link href={`/categoria/${cat.slug}`} className="hover:underline">{cat.name}</Link> / <span className="text-ink dark:text-white">{p.nombre}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="relative aspect-square overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-gray-200 dark:from-white/5 dark:to-white/10">
            <ProductVisual product={p} sizes="(min-width: 1024px) 50vw, 100vw" artPadding="p-14" priority showExampleBadge />
          </div>

          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-brand-dark dark:text-brand">Golary · {cat.name}</p>
            <h1 className="mt-1 font-display text-4xl font-extrabold uppercase leading-tight text-ink dark:text-white">{p.nombre}</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Referencia: {p.referencia}</p>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-display text-4xl font-bold">{formatCOP(p.precioUnidad)}</span>
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">IVA incluido</p>

            <p className="mt-5 text-gray-700 dark:text-gray-300">{p.descripcion}</p>

            <div className="mt-6">
              <AddToCart product={p} />
            </div>

            <ul className="mt-8 grid gap-3 rounded-xl bg-gray-50 p-5 text-sm dark:bg-white/5">
              <li className="flex gap-3"><Truck className="size-5 text-brand" /> Envío a toda Colombia · gratis desde $200.000</li>
              <li className="flex gap-3"><Factory className="size-5 text-brand" /> Fabricado por Golary, directo de fábrica</li>
              <li className="flex gap-3"><RotateCcw className="size-5 text-brand" /> Cambios dentro de los 30 días</li>
            </ul>

            <div className="mt-8">
              <h2 className="mb-3 font-display text-xl font-bold uppercase text-ink dark:text-white">Ficha técnica</h2>
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-white/5">
                  <dt className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Uso sugerido</dt>
                  <dd className="mt-1 text-sm text-ink dark:text-white">{p.usoSugerido}</dd>
                </div>
                <div className="rounded-lg bg-gray-50 p-4 dark:bg-white/5">
                  <dt className="text-xs font-bold uppercase text-gray-500 dark:text-gray-400">Edad sugerida</dt>
                  <dd className="mt-1 text-sm text-ink dark:text-white">{p.edadSugerida}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
      {related.length > 0 && <ProductRail title="También te puede gustar" products={related} href={`/categoria/${cat.slug}`} />}
    </>
  );
}
