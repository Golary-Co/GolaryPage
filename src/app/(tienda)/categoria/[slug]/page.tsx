import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import ProductGrid from "@/components/ProductGrid";
import EmptyCatalog from "@/components/EmptyCatalog";
import { categories, getCategory, productsByCategory } from "@/lib/products";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).slug);
  return c ? { title: `Balones de ${c.name}`, description: c.description } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) notFound();
  const list = productsByCategory(slug);
  return (
    <>
      <PageHero title={`Balones de ${cat.name}`} text={cat.description} crumb={cat.name} accent={cat.accent} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        {list.length === 0 ? (
          <EmptyCatalog text={`Todavía no tenemos productos publicados en ${cat.name.toLowerCase()}. Vuelve pronto o pregúntanos por WhatsApp.`} />
        ) : (
          <ProductGrid products={list} />
        )}
      </div>
    </>
  );
}
