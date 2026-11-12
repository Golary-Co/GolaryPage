import type { CategorySlug } from "@/lib/products";

export type AdminProduct = {
  id: string;
  sku: string;
  slug: string;
  nombre: string;
  referencia: string;
  categoria: CategorySlug;
  descripcion: string;
  usoSugerido: string;
  edadSugerida: string;
  precioUnidad: number;
  precioMayor: number;
  cost: number; // costo de fabricación por unidad
  stock: number;
  minStock: number; // alerta de stock bajo
  disponibleBajoPedido: boolean; // si no hay stock: ¿se puede seguir pidiendo?
  imagenUrl: string; // URL pegada o foto subida (ver src/lib/images.ts)
  activo: boolean;
};

export type MovementType = "entrada" | "salida" | "ajuste" | "venta" | "anulacion";

export type Movement = {
  id: string;
  date: string; // ISO
  productId: string;
  qty: number; // positivo suma, negativo resta
  type: MovementType;
  note?: string;
};

export const CHANNELS = ["Local", "WhatsApp", "Web", "Por mayor"] as const;
export const PAYMENTS = ["Efectivo", "Transferencia", "Nequi", "Daviplata", "Tarjeta"] as const;
export type Channel = (typeof CHANNELS)[number];
export type Payment = (typeof PAYMENTS)[number];

export type SaleItem = { productId: string; name: string; qty: number; price: number };

export type Sale = {
  id: string;
  number: number;
  date: string; // ISO
  channel: Channel;
  payment: Payment;
  customer?: string;
  items: SaleItem[];
  discount: number;
  total: number;
  status: "pagada" | "anulada";
};

export type NewsItem = {
  id: string;
  titulo: string;
  texto: string;
  imagenUrl: string;
  fecha: string; // ISO
};

// Contenido editable del sitio (franja "Compra por deporte", noticias, galería social).
// Vive en el mismo almacén que productos/ventas (localStorage, ver AdminStore) con el
// mismo molde de "una función por acción", listo para pasar a Supabase más adelante.
export type SiteContent = {
  categoryPhotos: Partial<Record<CategorySlug, string>>;
  news: NewsItem[];
  socialPhotos: string[];
};

export type AdminData = {
  products: AdminProduct[];
  movements: Movement[];
  sales: Sale[];
  content: SiteContent;
};

export const isLowStock = (p: AdminProduct) => p.stock <= p.minStock;
