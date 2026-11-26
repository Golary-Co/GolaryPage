// Traduce entre los nombres de columna de Postgres (snake_case) y los tipos de
// TypeScript del panel (camelCase), y entre los "ids" falsos del antiguo modo de
// práctica (localStorage) y los UUID reales que asigna Supabase.
import type { AdminProduct, Movement, MovementType, NewsItem, Sale, SaleItem } from "@/lib/admin/types";
import type { CategorySlug } from "@/lib/products";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any;

export const fromProductRow = (r: Row): AdminProduct => ({
  id: r.id,
  sku: r.sku,
  slug: r.slug,
  nombre: r.nombre,
  referencia: r.referencia,
  categoria: r.categoria as CategorySlug,
  descripcion: r.descripcion,
  usoSugerido: r.uso_sugerido,
  edadSugerida: r.edad_sugerida,
  precioUnidad: r.precio_unidad,
  precioMayor: r.precio_mayor,
  cost: r.cost,
  stock: r.stock,
  minStock: r.min_stock,
  disponibleBajoPedido: r.disponible_bajo_pedido,
  imagenUrl: r.imagen_url,
  activo: r.activo,
});

// Nunca mandamos id/created_at/updated_at: Postgres los asigna.
export const toProductRow = (p: AdminProduct) => ({
  sku: p.sku,
  slug: p.slug,
  nombre: p.nombre,
  referencia: p.referencia,
  categoria: p.categoria,
  descripcion: p.descripcion,
  uso_sugerido: p.usoSugerido,
  edad_sugerida: p.edadSugerida,
  precio_unidad: p.precioUnidad,
  precio_mayor: p.precioMayor,
  cost: p.cost,
  stock: p.stock,
  min_stock: p.minStock,
  disponible_bajo_pedido: p.disponibleBajoPedido,
  imagen_url: p.imagenUrl,
  activo: p.activo,
});

export const fromMovementRow = (r: Row): Movement => ({
  id: r.id,
  date: r.created_at,
  productId: r.product_id,
  qty: r.qty,
  type: r.type as MovementType,
  note: r.note ?? undefined,
});

export const fromSaleItemRow = (r: Row): SaleItem => ({
  productId: r.product_id,
  name: r.name,
  qty: r.qty,
  price: r.price,
});

export const fromSaleRow = (r: Row, items: SaleItem[]): Sale => ({
  id: r.id,
  number: r.number,
  date: r.created_at,
  channel: r.channel,
  payment: r.payment,
  customer: r.customer ?? undefined,
  items,
  discount: r.discount,
  total: r.total,
  status: r.status,
});

export const fromNewsRow = (r: Row): NewsItem => ({
  id: r.id,
  titulo: r.titulo,
  texto: r.texto,
  imagenUrl: r.imagen_url,
  fecha: r.fecha,
});

export const toNewsRow = (n: NewsItem) => ({
  titulo: n.titulo,
  texto: n.texto,
  imagen_url: n.imagenUrl,
  fecha: n.fecha,
});

// Los ids del antiguo modo de práctica ("prod-xxxx", o los generados por uid()) nunca
// tienen forma de UUID: así distinguimos "nuevo" (insertar, Postgres asigna id) de
// "existente" (actualizar por id).
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (id: string) => UUID_RE.test(id);

export function friendlyError(error: { code?: string; message: string }) {
  if (error.code === "42501") return "No tienes permiso para hacer esto (solo administradores).";
  if (error.code === "23505" && /sku/.test(error.message)) return "Ya existe un producto con ese SKU.";
  if (error.code === "23505" && /slug/.test(error.message)) return "Ya existe un producto con ese slug.";
  return error.message;
}
