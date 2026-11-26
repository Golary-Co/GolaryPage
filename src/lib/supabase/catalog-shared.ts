// Mapeo de catálogo público (tienda), sin importar ningún cliente de Supabase, para
// poder usarse tanto desde Server Components como desde el carrito (cliente).
import type { Product } from "@/lib/products";

export const PRODUCT_COLUMNS =
  "id,slug,nombre,referencia,categoria,descripcion,uso_sugerido,edad_sugerida," +
  "precio_unidad,precio_mayor,stock,disponible_bajo_pedido,imagen_url,activo";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function toProduct(r: any): Product {
  return {
    id: r.id,
    slug: r.slug,
    nombre: r.nombre,
    referencia: r.referencia,
    categoria: r.categoria,
    descripcion: r.descripcion,
    usoSugerido: r.uso_sugerido,
    edadSugerida: r.edad_sugerida,
    precioUnidad: r.precio_unidad,
    precioMayor: r.precio_mayor,
    stock: r.stock,
    disponibleBajoPedido: r.disponible_bajo_pedido,
    imagenUrl: r.imagen_url,
    activo: r.activo,
  };
}
