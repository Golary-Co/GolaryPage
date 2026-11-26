// Catálogo REAL de Golary: los productos viven en Supabase (ver src/lib/supabase/catalog.ts
// para la tienda pública y src/context/AdminStore.tsx para el panel). Este archivo solo
// guarda lo que es fijo del negocio: las 7 categorías y los tipos/ayudas que comparten la
// tienda y el panel.
import type { StaticImageData } from "next/image";
// Fotos reales de fábrica que ya tenía el dueño (sin producto asignado, ver CLAUDE.md):
// las usamos como foto representativa de la categoría en "Compra por deporte" mientras no
// se suba una desde el panel (Contenido → Fotos de categorías).
import realFutbol from "@/assets/products/GOLARY-PRO-2.jpg";
import realFutsal from "@/assets/products/chm2-1.jpg";
import realVoleibol from "@/assets/products/GOLARY-VOLLEIBALL-2.jpg";

export type CategorySlug =
  | "futbol"
  | "futsal"
  | "voleibol"
  | "baloncesto"
  | "microfutbol"
  | "importados"
  | "accesorios";

export type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  accent: string; // color para banners/tarjetas
};

export type Product = {
  id: string;
  slug: string;
  nombre: string;
  referencia: string;
  categoria: CategorySlug;
  descripcion: string;
  usoSugerido: string;
  edadSugerida: string;
  precioUnidad: number;
  precioMayor: number;
  stock: number;
  // URL (o foto subida desde el panel admin) del producto. Vacía = sin foto propia todavía.
  imagenUrl: string;
  activo: boolean;
  // Si no hay stock: true = se puede seguir pidiendo (se fabrica/consigue bajo pedido),
  // false = agotado, no se puede pedir hasta que vuelva a haber unidades.
  disponibleBajoPedido: boolean;
};

export const categories: Category[] = [
  { slug: "futbol", name: "Fútbol", accent: "#00a8e8",
    description: "Balones de fútbol cosidos y termosellados, fabricados por nosotros." },
  { slug: "futsal", name: "Futsal", accent: "#111827",
    description: "Bote controlado y máximo agarre para cancha sintética y coliseo." },
  { slug: "voleibol", name: "Voleibol", accent: "#f5b700",
    description: "Balones, mallas y accesorios para sala y playa." },
  { slug: "baloncesto", name: "Baloncesto", accent: "#e8590c",
    description: "Agarre profundo para interior y exterior." },
  { slug: "microfutbol", name: "Microfútbol", accent: "#16a34a",
    description: "Balón de bajo rebote, el clásico de las canchas de barrio." },
  { slug: "importados", name: "Importados", accent: "#7c3aed",
    description: "Selección de marcas internacionales y artículos deportivos." },
  { slug: "accesorios", name: "Accesorios", accent: "#475569",
    description: "Implementos para entrenar y equipar tu cancha: bandas, protección y más." },
];

// Foto real representativa de cada categoría para la franja "Compra por deporte" del
// inicio, usada como respaldo mientras no haya una foto guardada en Supabase
// (categories.image_url, editable desde el panel admin → Contenido). "Importados" nunca
// lleva fotos con aire Golary, se queda con el dibujo.
export const categoryShowcaseImage: Partial<Record<CategorySlug, StaticImageData>> = {
  futbol: realFutbol,
  futsal: realFutsal,
  voleibol: realVoleibol,
};

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Detecta si un producto es un balón (para decidir si se ilustra como balón o con un
// ícono genérico cuando no tiene foto propia).
export function looksLikeBall(nombre: string) {
  return /bal[oó]n|pelota/i.test(nombre);
}

// Paleta por defecto (sin foto) para dibujar el balón de cada categoría con BallArt.
const categoryBallColors: Record<CategorySlug, [string, string]> = {
  futbol: ["#ffffff", "#111827"],
  futsal: ["#f97316", "#111827"],
  voleibol: ["#ffffff", "#f5b700"],
  baloncesto: ["#e8590c", "#111827"],
  microfutbol: ["#ffffff", "#16a34a"],
  importados: ["#e5e7eb", "#7c3aed"],
  accesorios: ["#e5e7eb", "#475569"],
};
export const defaultBallColors = (categoria: CategorySlug) => categoryBallColors[categoria];

export type StockLabel = "disponible" | "bajo-pedido" | "agotado";
export function stockLabel(p: Pick<Product, "stock" | "disponibleBajoPedido">): StockLabel {
  if (p.stock > 0) return "disponible";
  return p.disponibleBajoPedido ? "bajo-pedido" : "agotado";
}

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);

// Filtro de búsqueda sobre una lista ya cargada (antes leía el catálogo estático; ahora
// la tienda trae los productos de Supabase y filtra en memoria con esto).
export function filterProducts(list: Product[], q: string) {
  const t = slugify(q);
  if (!t) return [];
  return list.filter((p) => slugify(`${p.nombre} ${p.referencia} ${p.categoria}`).includes(t));
}
