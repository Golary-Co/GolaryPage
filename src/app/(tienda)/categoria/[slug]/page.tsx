import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHero from "@/components/PageHero";
import ProductGrid from "@/components/ProductGrid";
import EmptyCatalog from "@/components/EmptyCatalog";
import { getCategory } from "@/lib/products";
import { fetchProductsByCategory } from "@/lib/supabase/catalog";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCategory((await params).slug);
  return c ? { title: `Balones de ${c.name}`, description: c.description } : {};
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) notFound();
  const list = await fetchProductsByCategory(slug);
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
