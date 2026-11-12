// Datos de PRUEBA para el panel (ventas e historial). El catálogo de productos sí es el
// inventario real (se reutiliza tal cual de src/lib/products.ts). Las ventas/movimientos
// se reemplazan por la base de datos real en la siguiente fase.
import { products } from "@/lib/products";
import { CHANNELS, PAYMENTS, type AdminData, type AdminProduct, type Movement, type Sale } from "./types";

// Generador pseudoaleatorio con semilla para que los datos de prueba sean siempre iguales.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

export function buildSeed(): AdminData {
  const rand = rng(2026);

  const adminProducts: AdminProduct[] = products.map((p, i) => ({
    id: p.id,
    sku: `GOL-${p.categoria.slice(0, 3).toUpperCase()}-${String(i + 1).padStart(3, "0")}`,
    slug: p.slug,
    nombre: p.nombre,
    referencia: p.referencia,
    categoria: p.categoria,
    descripcion: p.descripcion,
    usoSugerido: p.usoSugerido,
    edadSugerida: p.edadSugerida,
    precioUnidad: p.precioUnidad,
    precioMayor: p.precioMayor,
    cost: Math.round((p.precioUnidad * 0.42) / 100) * 100,
    stock: p.stock,
    minStock: 10,
    disponibleBajoPedido: p.disponibleBajoPedido,
    imagenUrl: p.imagenUrl,
    activo: p.activo,
  }));

  const sales: Sale[] = [];
  const movements: Movement[] = [];
  const now = new Date();
  let number = 1000;
  const inStock = adminProducts.filter((p) => p.stock > 0);

  for (let day = 29; day >= 0; day--) {
    const perDay = Math.floor(rand() * 4) + (day < 7 ? 2 : 1);
    for (let k = 0; k < perDay; k++) {
      if (!inStock.length) break;
      const date = new Date(now);
      date.setDate(now.getDate() - day);
      date.setHours(9 + Math.floor(rand() * 10), Math.floor(rand() * 60), 0, 0);
      if (date > now) date.setTime(now.getTime() - 60_000 * (k + 1));

      const channel = CHANNELS[Math.floor(rand() * (rand() < 0.15 ? 4 : 3))];
      const lines = channel === "Por mayor" ? 1 : 1 + Math.floor(rand() * 2);
      const items = Array.from({ length: lines }, () => {
        const p = inStock[Math.floor(rand() * inStock.length)];
        const qty = channel === "Por mayor" ? 12 + Math.floor(rand() * 12) : 1 + Math.floor(rand() * 2);
        const price = channel === "Por mayor" ? Math.round((p.precioMayor) / 100) * 100 : p.precioUnidad;
        return { productId: p.id, name: p.nombre, qty, price };
      });
      const total = items.reduce((n, it) => n + it.qty * it.price, 0);
      const id = `s${number}`;
      sales.push({
        id,
        number: number++,
        date: date.toISOString(),
        channel,
        payment: PAYMENTS[Math.floor(rand() * PAYMENTS.length)],
        customer: channel === "Por mayor" ? "Club Deportivo (prueba)" : undefined,
        items,
        discount: 0,
        total,
        status: "pagada",
      });
      items.forEach((it, j) =>
        movements.push({ id: `${id}-${j}`, date: date.toISOString(), productId: it.productId, qty: -it.qty, type: "venta", note: `Venta #${number - 1}` }),
      );
    }
  }

  return {
    products: adminProducts,
    movements: movements.reverse(),
    sales: sales.reverse(),
    content: { categoryPhotos: {}, news: [], socialPhotos: [] },
  };
}
