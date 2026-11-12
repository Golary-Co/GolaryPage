// Catálogo REAL de Golary (inventario de fábrica). Reemplaza el catálogo de prueba anterior.
// Mientras no hay fotos reales de cada producto nuevo, usamos fotos de EJEMPLO (de stock/IA)
// solo en los balones (nunca en Importados ni en accesorios que no son balones), con el
// aviso "Foto de ejemplo, aún no es el producto final". Ver CLAUDE.md para el detalle del
// sistema de fotos (real / ejemplo / ilustración).
import type { StaticImageData } from "next/image";
import ejemploProMatch from "@/assets/products/ejemplo-pro-match.jpg";
import ejemploNightGlow from "@/assets/products/ejemplo-night-glow.jpg";
import ejemploStrike from "@/assets/products/ejemplo-strike.jpg";
// Fotos reales de fábrica que ya tenía el dueño (sin producto asignado, ver CLAUDE.md):
// las usamos como foto representativa de la categoría en "Compra por deporte".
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
  // Foto REAL de fábrica o de EJEMPLO ya empaquetada con el sitio (ver nota arriba).
  image?: StaticImageData;
  photoReal?: boolean;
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
// inicio. Las que no tienen foto (o "importados", que nunca lleva fotos con aire
// Golary) se siguen dibujando con BallArt. Para agregar una, importa el archivo arriba
// y añádela aquí.
export const categoryShowcaseImage: Partial<Record<CategorySlug, StaticImageData>> = {
  futbol: realFutbol,
  futsal: realFutsal,
  voleibol: realVoleibol,
};

type Seed = Omit<Product, "slug" | "image" | "photoReal">;

const seeds: Seed[] = [
  {
    id: "prod-01",
    nombre: "Balón de Fútbol Número 3 - Striker",
    referencia: "Striker",
    categoria: "futbol",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra y arena",
    edadSugerida: "4 - 7 años",
    precioUnidad: 60000,
    precioMayor: 55000,
    stock: 100,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-02",
    nombre: "Balón de Fútbol Número 4 - Striker",
    referencia: "Striker",
    categoria: "futbol",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra y arena",
    edadSugerida: "8 - 12 años",
    precioUnidad: 64000,
    precioMayor: 60000,
    stock: 100,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-03",
    nombre: "Balón de Fútbol Número 5 - Striker",
    referencia: "Striker",
    categoria: "futbol",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra y arena",
    edadSugerida: "13 años en adelante",
    precioUnidad: 65000,
    precioMayor: 61000,
    stock: 100,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-04",
    nombre: "Balón de Microfútbol 60/62 - Striker",
    referencia: "Striker",
    categoria: "microfutbol",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra, arena y cemento",
    edadSugerida: "13 años en adelante",
    precioUnidad: 65000,
    precioMayor: 61000,
    stock: 100,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-05",
    nombre: "Balón de Futsal - Striker",
    referencia: "Striker",
    categoria: "futsal",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo, especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra, arena y cemento",
    edadSugerida: "13 años en adelante",
    precioUnidad: 65000,
    precioMayor: 61000,
    stock: 100,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-06",
    nombre: "Balón de Fútbol Número 3 - Endurence",
    referencia: "Endurence",
    categoria: "futbol",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra y arena",
    edadSugerida: "4 - 7 años",
    precioUnidad: 60000,
    precioMayor: 55000,
    stock: 0,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-07",
    nombre: "Balón de Fútbol Número 4 - Endurence",
    referencia: "Endurence",
    categoria: "futbol",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra y arena",
    edadSugerida: "8 - 12 años",
    precioUnidad: 64000,
    precioMayor: 60000,
    stock: 0,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-08",
    nombre: "Balón de Fútbol Número 5 - Endurence",
    referencia: "Endurence",
    categoria: "futbol",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra y arena",
    edadSugerida: "13 años en adelante",
    precioUnidad: 65000,
    precioMayor: 61000,
    stock: 0,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-09",
    nombre: "Balón de Microfútbol 60/62 - Endurence",
    referencia: "Endurence",
    categoria: "microfutbol",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra, arena y cemento",
    edadSugerida: "13 años en adelante",
    precioUnidad: 65000,
    precioMayor: 61000,
    stock: 0,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-10",
    nombre: "Balón de Futsal - Endurence",
    referencia: "Endurence",
    categoria: "futsal",
    descripcion: "Material PU acolchado de 2.4 mm, cámara interna de butilo recubierta por EVA, tecnología fusión de paneles para mayor durabilidad, construcción profesional de 6 paneles para mayor velocidad y desempeño. Especificaciones FIFA de peso, medida y rebote. Vida útil superior a los 12 meses.",
    usoSugerido: "Todo terreno: grama natural, sintética, tierra, arena y cemento",
    edadSugerida: "13 años en adelante",
    precioUnidad: 65000,
    precioMayor: 61000,
    stock: 0,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-11",
    nombre: "Balón de Fútbol Número 5 - Ultra Pro Max",
    referencia: "Ultra Pro Max",
    categoria: "futbol",
    descripcion: "Balón de alta competencia para torneos de alto nivel de juego, construcción interna de 5 capas reforzadas para mayor suavidad y transferencia de impacto, especificaciones FIFA.",
    usoSugerido: "Grama natural y grama sintética",
    edadSugerida: "13 años en adelante",
    precioUnidad: 95000,
    precioMayor: 84000,
    stock: 0,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-12",
    nombre: "Pitos de Arbitraje Fox Canadiense",
    referencia: "Pear con cordón 90 dB",
    categoria: "importados",
    descripcion: "Pito profesional marca Fox canadiense importado, referencia Pear con cordón incluido y potencia sonora de 90 dB.",
    usoSugerido: "Indoor / Outdoor",
    edadSugerida: "Todas las edades",
    precioUnidad: 24000,
    precioMayor: 22500,
    stock: 0,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-13",
    nombre: "Malla de Voleibol Profesional",
    referencia: "Calibre 5mm Guaya Acero",
    categoria: "voleibol",
    descripcion: "Medidas: 9 metros de largo por 1 metro de alto, cuadros de 10 x 10 cm y calibre de 5 mm. Guaya superior en acero de alta resistencia y 4 bordes reforzados con lona de alta calidad para mayor durabilidad.",
    usoSugerido: "Indoor / Outdoor",
    edadSugerida: "Todas las edades",
    precioUnidad: 190000,
    precioMayor: 175000,
    stock: 0,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
  {
    id: "prod-14",
    nombre: "Set de Bandas Elásticas",
    referencia: "Set x 5 resistencias",
    categoria: "accesorios",
    descripcion: "Set completo por 5 bandas elásticas de diferentes niveles de resistencia para entrenamiento funcional y rehabilitación.",
    usoSugerido: "Indoor / Outdoor",
    edadSugerida: "Todas las edades",
    precioUnidad: 35000,
    precioMayor: 33000,
    stock: 0,
    imagenUrl: "",
    activo: true,
    disponibleBajoPedido: false,
  },
];

// Fotos de EJEMPLO (de stock, no son el producto real) para que la vitrina no se vea vacía
// mientras llegan las fotos de fábrica de cada referencia. Solo se usan en balones propios
// (nunca en Importados ni en accesorios que no son balones: ahí no tendría sentido mostrar
// la foto de un balón). Se reparten por rotación; añade más importando el archivo arriba.
const examplePhotos: StaticImageData[] = [ejemploProMatch, ejemploStrike, ejemploNightGlow];

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Detecta si un producto es un balón (para decidir si se ilustra como balón o con un
// ícono genérico, y si puede recibir una foto de ejemplo de balón).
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

let nextExample = 0;
export const products: Product[] = seeds.map((s) => {
  const esBalon = looksLikeBall(s.nombre);
  // "Importados" son de otras marcas: nunca llevan fotos con aire Golary (reales ni de
  // ejemplo), se quedan con el ícono/ilustración. Igual para accesorios que no son balones.
  const image = esBalon && s.categoria !== "importados" ? examplePhotos[nextExample++ % examplePhotos.length] : undefined;
  return { ...s, slug: slugify(s.nombre), image, photoReal: false };
});

// Catálogo visible en la tienda pública (oculta lo marcado como no activo).
export const publicProducts = () => products.filter((p) => p.activo);

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getProduct = (slug: string) => publicProducts().find((p) => p.slug === slug);
export const productsByCategory = (slug: string) => publicProducts().filter((p) => p.categoria === slug);

export function searchProducts(q: string) {
  const t = slugify(q);
  if (!t) return [];
  return publicProducts().filter((p) => slugify(`${p.nombre} ${p.referencia} ${p.categoria}`).includes(t));
}
