// Lecturas públicas del catálogo desde Server Components (sin sesión, filtradas por
// productos activos). `fetchProductBySlug` está envuelto en cache() de React para no
// repetir la misma consulta entre generateMetadata y el cuerpo de la página.
import { cache } from "react";
import { supabaseServer } from "./server";
import { PRODUCT_COLUMNS, toProduct } from "./catalog-shared";
import type { Product } from "@/lib/products";

export async function fetchPublicProducts(): Promise<Product[]> {
  const { data, error } = await supabaseServer()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("activo", true)
    .order("created_at");
  if (error) {
    console.error(error);
    return [];
  }
  return (data ?? []).map(toProduct);
}

export async function fetchProductsByCategory(slug: string): Promise<Product[]> {
  const { data, error } = await supabaseServer()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("activo", true)
    .eq("categoria", slug)
    .order("created_at");
  if (error) {
    console.error(error);
    return [];
  }
  return (data ?? []).map(toProduct);
}

export const fetchProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const { data, error } = await supabaseServer()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("activo", true)
    .maybeSingle();
  if (error || !data) return null;
  return toProduct(data);
});
