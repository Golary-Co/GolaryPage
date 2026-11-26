"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, Newspaper, Trash2 } from "lucide-react";
import { useAdmin } from "@/context/AdminStore";
import { categories, categoryShowcaseImage, type CategorySlug } from "@/lib/products";
import { dataUrlSizeKB, fileToResizedDataUrl } from "@/lib/images";
import BallArt from "@/components/BallArt";
import { Card, PageTitle, btn, fmtDate, input, label } from "@/components/admin/ui";

function CategoryPhotos() {
  const { content, setCategoryPhoto } = useAdmin();
  const fileInputs = useRef<Partial<Record<CategorySlug, HTMLInputElement | null>>>({});
  const [notice, setNotice] = useState<Partial<Record<CategorySlug, string>>>({});
  const [draftUrl, setDraftUrl] = useState<Partial<Record<CategorySlug, string>>>({});

  const save = (slug: CategorySlug, url: string) =>
    setCategoryPhoto(slug, url).catch(() => setNotice((n) => ({ ...n, [slug]: "No se pudo guardar." })));

  const onPick = async (slug: CategorySlug, file?: File) => {
    if (!file) return;
    setNotice((n) => ({ ...n, [slug]: "Procesando..." }));
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      await save(slug, dataUrl);
      setNotice((n) => ({ ...n, [slug]: `Imagen cargada (${dataUrlSizeKB(dataUrl)} KB)` }));
    } catch {
      setNotice((n) => ({ ...n, [slug]: "No se pudo procesar esa imagen." }));
    }
  };

  return (
    <Card className="space-y-4">
      <h2 className="font-bold">Fotos de “Compra por deporte”</h2>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Sube una foto para cada categoría o pega una URL. Se ve de inmediato aquí, en tu navegador, para que pruebes cuál queda mejor.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((c) => {
          const saved = content.categoryPhotos[c.slug] ?? "";
          const fallback = categoryShowcaseImage[c.slug];
          const current = saved || fallback;
          return (
            <div key={c.slug} className="space-y-2 rounded-lg p-3 ring-1 ring-gray-200 dark:ring-white/10">
              <div className="relative aspect-square overflow-hidden rounded-md bg-gray-100 dark:bg-white/5">
                {current ? (
                  <Image src={current} alt={c.name} fill sizes="200px" className="object-cover" />
                ) : (
                  <BallArt categoria={c.slug} className="size-full p-4" />
                )}
              </div>
              <p className="text-center text-xs font-bold uppercase tracking-wide">{c.name}</p>
              <input
                ref={(el) => { fileInputs.current[c.slug] = el; }}
                type="file" accept="image/*" className="hidden"
                onChange={(e) => onPick(c.slug, e.target.files?.[0])}
              />
              <button
                type="button"
                onClick={() => fileInputs.current[c.slug]?.click()}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-300 py-2 text-xs font-semibold hover:border-brand hover:text-brand dark:border-white/15"
              >
                <ImagePlus className="size-3.5" /> Subir foto
              </button>
              <input
                className={`${input} px-2 py-1.5 text-xs`}
                placeholder="o pega una URL"
                value={draftUrl[c.slug] ?? (saved.startsWith("data:") ? "" : saved)}
                onChange={(e) => setDraftUrl((d) => ({ ...d, [c.slug]: e.target.value }))}
                onBlur={(e) => save(c.slug, e.target.value)}
              />
              {saved && (
                <button type="button" onClick={() => save(c.slug, "")} className="w-full text-xs font-semibold text-sale hover:underline">
                  Quitar (usar la de por defecto)
                </button>
              )}
              {notice[c.slug] && <p className="text-[11px] text-gray-500 dark:text-gray-400">{notice[c.slug]}</p>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function NewsEditor() {
  const { content, saveNews, removeNews } = useAdmin();
  const [titulo, setTitulo] = useState("");
  const [texto, setTexto] = useState("");
  const [imagenUrl, setImagenUrl] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const onPick = async (file?: File) => {
    if (!file) return;
    setNotice("Procesando...");
    try {
      const dataUrl = await fileToResizedDataUrl(file);
      setImagenUrl(dataUrl);
      setNotice(`Imagen cargada (${dataUrlSizeKB(dataUrl)} KB)`);
    } catch {
      setNotice("No se pudo procesar esa imagen.");
    }
  };

  const add = async () => {
    if (!titulo.trim() || saving) return;
    setSaving(true);
    try {
      await saveNews({ id: "", titulo: titulo.trim(), texto: texto.trim(), imagenUrl, fecha: new Date().toISOString() });
      setTitulo("");
      setTexto("");
      setImagenUrl("");
      setNotice("");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "No se pudo guardar la noticia.");
    }
    setSaving(false);
  };

  return (
    <Card className="space-y-4">
      <h2 className="font-bold">Noticias / Historias</h2>
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="space-y-3">
          <div>
            <label className={label}>Título</label>
            <input className={input} value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej: Entregamos balones al Colegio San José" />
          </div>
          <div>
            <label className={label}>Texto</label>
            <textarea className={`${input} min-h-20`} value={texto} onChange={(e) => setTexto(e.target.value)} />
          </div>
          <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => fileInput.current?.click()} className={btn.ghost}>
              <ImagePlus className="size-4" /> Subir foto
            </button>
            {notice && <span className="text-xs text-gray-500 dark:text-gray-400">{notice}</span>}
          </div>
          <button type="button" onClick={add} disabled={!titulo.trim() || saving} className={btn.primary}>
            {saving ? "Guardando…" : "Agregar historia"}
          </button>
        </div>
        <div className="relative aspect-video overflow-hidden rounded-lg bg-gray-100 dark:bg-white/5">
          {imagenUrl ? (
            <Image src={imagenUrl} alt="" fill className="object-cover" />
          ) : (
            <div className="grid size-full place-items-center text-gray-300 dark:text-white/20">
              <Newspaper className="size-8" />
            </div>
          )}
        </div>
      </div>

      <div className="border-t pt-4 dark:border-white/10">
        <h3 className="mb-2 text-sm font-bold">Publicadas ({content.news.length})</h3>
        {content.news.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Aún no has agregado ninguna.</p>
        ) : (
          <ul className="divide-y dark:divide-white/10">
            {content.news.map((n) => (
              <li key={n.id} className="flex items-center gap-3 py-2">
                <div className="relative size-12 shrink-0 overflow-hidden rounded bg-gray-100 dark:bg-white/5">
                  {n.imagenUrl && <Image src={n.imagenUrl} alt="" fill className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{n.titulo}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{fmtDate(n.fecha, false)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeNews(n.id).catch((err) => alert(err instanceof Error ? err.message : "No se pudo eliminar"))}
                  className="text-gray-400 hover:text-sale"
                  aria-label="Eliminar"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}

function SocialGallery() {
  const { content, addSocialPhoto, removeSocialPhoto } = useAdmin();
  const fileInput = useRef<HTMLInputElement>(null);
  const [notice, setNotice] = useState("");

  const onPick = async (file?: File) => {
    if (!file) return;
    setNotice("Procesando...");
    try {
      const dataUrl = await fileToResizedDataUrl(file, 700, 0.8);
      await addSocialPhoto(dataUrl);
      setNotice(`Agregada (${dataUrlSizeKB(dataUrl)} KB)`);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "No se pudo procesar esa imagen.");
    }
  };

  return (
    <Card className="space-y-4">
      <h2 className="font-bold">Galería social (Instagram / Facebook)</h2>
      <p className="text-xs text-gray-500 dark:text-gray-400">Sube fotos para la cuadrícula de “Síguenos” del inicio.</p>
      <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => fileInput.current?.click()} className={btn.ghost}>
          <ImagePlus className="size-4" /> Agregar foto
        </button>
        {notice && <span className="text-xs text-gray-500 dark:text-gray-400">{notice}</span>}
      </div>
      {content.socialPhotos.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">Aún no has agregado fotos.</p>
      ) : (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {content.socialPhotos.map((url, i) => (
            <div key={i} className="group relative aspect-square overflow-hidden rounded-lg bg-gray-100 dark:bg-white/5">
              <Image src={url} alt="" fill className="object-cover" />
              <button
                type="button"
                onClick={() => removeSocialPhoto(url).catch((err) => alert(err instanceof Error ? err.message : "No se pudo quitar"))}
                className="absolute inset-0 hidden items-center justify-center bg-black/50 text-white group-hover:flex"
                aria-label="Quitar"
              >
                <Trash2 className="size-5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function ContentPage() {
  return (
    <>
      <PageTitle title="Contenido" subtitle="Fotos de categorías, noticias y galería social del sitio" />
      <div className="space-y-6">
        <CategoryPhotos />
        <NewsEditor />
        <SocialGallery />
      </div>
    </>
  );
}
