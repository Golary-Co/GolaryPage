"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, ImagePlus, Save, Trash2 } from "lucide-react";
import ProductVisual from "@/components/ProductVisual";
import { useAdmin } from "@/context/AdminStore";
import { categories, type CategorySlug } from "@/lib/products";
import { formatCOP } from "@/lib/config";
import { dataUrlSizeKB, fileToResizedDataUrl } from "@/lib/images";
import type { AdminProduct } from "@/lib/admin/types";
import { Card, PageTitle, btn, input, label } from "./ui";

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const blank = (count: number): AdminProduct => ({
  id: "",
  sku: `GOL-NEW-${String(count + 1).padStart(3, "0")}`,
  slug: "",
  nombre: "",
  referencia: "",
  categoria: "futbol",
  descripcion: "",
  usoSugerido: "",
  edadSugerida: "",
  precioUnidad: 0,
  precioMayor: 0,
  cost: 0,
  stock: 0,
  minStock: 10,
  disponibleBajoPedido: false,
  imagenUrl: "",
  activo: true,
});

export default function ProductForm({ initial }: { initial?: AdminProduct }) {
  const router = useRouter();
  const { saveProduct, products } = useAdmin();
  const isNew = !initial;

  const [p, setP] = useState<AdminProduct>(initial ?? blank(products.length));
  const [error, setError] = useState("");
  const [imgNotice, setImgNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const set = <K extends keyof AdminProduct>(k: K, v: AdminProduct[K]) => setP((x) => ({ ...x, [k]: v }));
  const margin = p.precioUnidad ? Math.round(((p.precioUnidad - p.cost) / p.precioUnidad) * 100) : 0;

  const onPickFile = async (file: File | undefined) => {
    if (!file) return;
    setImgNotice("Procesando imagen...");
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      const kb = dataUrlSizeKB(dataUrl);
      set("imagenUrl", dataUrl);
      setImgNotice(kb > 600 ? `Imagen cargada (${kb} KB) — es grande, si guardas varias así el navegador puede quedarse sin espacio.` : `Imagen cargada (${kb} KB).`);
    } catch {
      setImgNotice("No se pudo procesar esa imagen. Prueba con otro archivo.");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!p.nombre.trim()) return setError("Escribe el nombre del producto");
    if (!p.categoria) return setError("Elige una categoría");
    if (p.precioUnidad <= 0) return setError("El precio debe ser mayor a cero");
    if (products.some((x) => x.sku === p.sku && x.id !== p.id)) return setError("Ya existe un producto con ese SKU");
    setError("");
    setSaving(true);
    try {
      await saveProduct({ ...p, slug: p.slug || slugify(p.nombre), nombre: p.nombre.trim() });
      router.push("/admin/productos");
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar el producto");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <PageTitle title={isNew ? "Nuevo producto" : "Editar producto"} subtitle={isNew ? undefined : p.sku}>
        <Link href="/admin/productos" className={btn.ghost}><ArrowLeft className="size-4" /> Volver</Link>
        <button disabled={saving} className={`${btn.primary} disabled:opacity-60`}><Save className="size-4" /> {saving ? "Guardando…" : "Guardar"}</button>
      </PageTitle>

      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm font-semibold text-sale">{error}</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card className="space-y-4">
            <h2 className="font-bold">Información básica</h2>
            <div>
              <label className={label}>Nombre</label>
              <input className={input} value={p.nombre} onChange={(e) => set("nombre", e.target.value)} placeholder="Ej: Balón de Fútbol Número 5 - Striker" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={label}>Referencia</label>
                <input className={input} value={p.referencia} onChange={(e) => set("referencia", e.target.value)} placeholder="Ej: Striker" />
              </div>
              <div>
                <label className={label}>SKU interno</label>
                <input className={input} value={p.sku} onChange={(e) => set("sku", e.target.value.toUpperCase())} />
              </div>
              <div>
                <label className={label}>Categoría</label>
                <select className={input} value={p.categoria} onChange={(e) => set("categoria", e.target.value as CategorySlug)}>
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Uso sugerido</label>
                <input className={input} value={p.usoSugerido} onChange={(e) => set("usoSugerido", e.target.value)} placeholder="Ej: Grama natural y sintética" />
              </div>
              <div>
                <label className={label}>Edad sugerida</label>
                <input className={input} value={p.edadSugerida} onChange={(e) => set("edadSugerida", e.target.value)} placeholder="Ej: 13 años en adelante" />
              </div>
            </div>
            <div>
              <label className={label}>Descripción</label>
              <textarea className={`${input} min-h-24`} value={p.descripcion} onChange={(e) => set("descripcion", e.target.value)} />
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-bold">Precios y costos</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={label}>Precio unidad</label>
                <input type="number" min={0} step={100} className={input} value={p.precioUnidad || ""} onChange={(e) => set("precioUnidad", Number(e.target.value))} />
              </div>
              <div>
                <label className={label}>Precio por mayor</label>
                <input type="number" min={0} step={100} className={input} value={p.precioMayor || ""} onChange={(e) => set("precioMayor", Number(e.target.value))} />
              </div>
              <div>
                <label className={label}>Costo de fabricación</label>
                <input type="number" min={0} step={100} className={input} value={p.cost || ""} onChange={(e) => set("cost", Number(e.target.value))} />
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Ganancia por unidad: <b>{formatCOP(p.precioUnidad - p.cost)}</b> · Margen: <b className={margin < 20 ? "text-sale" : "text-green-700 dark:text-green-400"}>{margin}%</b>
            </p>
          </Card>

          <Card className="space-y-4">
            <h2 className="font-bold">Inventario</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Stock actual</label>
                <input type="number" min={0} className={input} value={p.stock} onChange={(e) => set("stock", Math.max(0, Number(e.target.value)))} />
              </div>
              <div>
                <label className={label}>Alerta de stock bajo</label>
                <input type="number" min={0} className={input} value={p.minStock} onChange={(e) => set("minStock", Number(e.target.value))} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="size-4 accent-brand" checked={p.disponibleBajoPedido} onChange={(e) => set("disponibleBajoPedido", e.target.checked)} />
              Si se agota, dejar pedirlo “bajo pedido” (en vez de mostrar “Agotado”)
            </label>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Para registrar entradas/salidas con historial, usa <b>Inventario</b>. Aquí solo defines el stock inicial o haces un ajuste rápido.
            </p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-4">
            <h2 className="font-bold">Imagen</h2>
            <div className="relative grid aspect-square place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-gray-50 to-gray-200 dark:from-white/5 dark:to-white/10">
              <ProductVisual product={p} sizes="300px" />
            </div>
            <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => onPickFile(e.target.files?.[0])} />
            <button type="button" onClick={() => fileInput.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 py-4 text-sm font-semibold text-gray-600 hover:border-brand hover:text-brand dark:border-white/15 dark:text-gray-300">
              <ImagePlus className="size-5" /> Subir foto desde el computador
            </button>
            <div>
              <label className={label}>O pega una URL de imagen</label>
              <input className={input} value={p.imagenUrl.startsWith("data:") ? "" : p.imagenUrl} onChange={(e) => set("imagenUrl", e.target.value)} placeholder="https://..." />
            </div>
            {imgNotice && <p className="text-xs text-gray-500 dark:text-gray-400">{imgNotice}</p>}
            {p.imagenUrl && (
              <button type="button" onClick={() => { set("imagenUrl", ""); setImgNotice(""); }} className="flex items-center gap-1.5 text-xs font-semibold text-sale hover:underline">
                <Trash2 className="size-3.5" /> Quitar imagen
              </button>
            )}
          </Card>

          <Card className="space-y-4">
            <h2 className="font-bold">Publicación</h2>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" className="size-4 accent-brand" checked={p.activo} onChange={(e) => set("activo", e.target.checked)} />
              Publicado en la tienda
            </label>
          </Card>
        </div>
      </div>
    </form>
  );
}
