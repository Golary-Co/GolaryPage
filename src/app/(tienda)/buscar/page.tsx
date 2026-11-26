"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import PageHero from "@/components/PageHero";
import ProductGrid from "@/components/ProductGrid";
import { filterProducts, type Product } from "@/lib/products";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PRODUCT_COLUMNS, toProduct } from "@/lib/supabase/catalog-shared";

function Results() {
  const q = (useSearchParams().get("q") ?? "").trim();
  const [all, setAll] = useState<Product[] | null>(null);

  useEffect(() => {
    let active = true;
    supabaseBrowser
      .from("products")
      .select(PRODUCT_COLUMNS)
      .eq("activo", true)
      .then(({ data }) => {
        if (active) setAll((data ?? []).map(toProduct));
      });
    return () => {
      active = false;
    };
  }, []);

  const results = all ? filterProducts(all, q) : [];

  return (
    <>
      <PageHero title={q ? `Resultados para “${q}”` : "Buscar"} crumb="Buscar" accent="#00a8e8" />
      <div className="mx-auto max-w-7xl px-4 py-8">
        {!all ? (
          <p className="rounded-lg bg-gray-50 p-10 text-center text-gray-500 dark:bg-white/5 dark:text-gray-400">Buscando…</p>
        ) : results.length ? (
          <ProductGrid key={q} products={results} />
        ) : (
          <p className="rounded-lg bg-gray-50 p-10 text-center text-gray-500 dark:bg-white/5 dark:text-gray-400">
            No encontramos productos{q && <> para “{q}”</>}. Prueba con “striker”, “futsal” o “voleibol”.
          </p>
        )}
      </div>
    </>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<PageHero title="Buscar" crumb="Buscar" accent="#00a8e8" />}>
      <Results />
    </Suspense>
  );
}
