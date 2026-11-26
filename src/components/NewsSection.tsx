import Image from "next/image";
import { Newspaper } from "lucide-react";
import { supabaseServer } from "@/lib/supabase/server";
import EmptyCatalog from "./EmptyCatalog";

export default async function NewsSection() {
  const { data } = await supabaseServer().from("news").select("*").order("fecha", { ascending: false });
  const news = (data ?? []).map((n) => ({ id: n.id, titulo: n.titulo, texto: n.texto, imagenUrl: n.imagen_url as string, fecha: n.fecha as string }));

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <h2 className="mb-1 font-display text-3xl font-bold uppercase text-ink dark:text-white">Nuestras historias</h2>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">Lo que pasa en nuestra fábrica, eventos y con nuestros clientes.</p>

      {news.length === 0 ? (
        <EmptyCatalog title="Pronto compartiremos nuestras historias" text="Estamos preparando fotos e historias de nuestra fábrica, eventos y clientes." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {news.map((n) => (
            <article key={n.id} className="group overflow-hidden rounded-xl bg-white ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-ink-soft dark:ring-white/10">
              <div className="relative aspect-video overflow-hidden bg-gray-100 dark:bg-white/5">
                {n.imagenUrl ? (
                  <Image src={n.imagenUrl} alt={n.titulo} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition duration-300 group-hover:scale-105" />
                ) : (
                  <div className="grid size-full place-items-center">
                    <Newspaper className="size-10 text-gray-300 dark:text-white/20" />
                  </div>
                )}
              </div>
              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  {new Date(n.fecha).toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" })}
                </p>
                <h3 className="mt-1 font-display text-xl font-bold uppercase leading-tight text-ink dark:text-white">{n.titulo}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-gray-600 dark:text-gray-300">{n.texto}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
