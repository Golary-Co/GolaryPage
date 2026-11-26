import Image from "next/image";
import { Facebook, Instagram } from "lucide-react";
import { supabaseServer } from "@/lib/supabase/server";
import { SOCIAL_LINKS } from "@/lib/config";

export default async function SocialShowcase() {
  const { data } = await supabaseServer().from("social_photos").select("url").order("sort", { ascending: true });
  const socialPhotos = ((data ?? []) as unknown as { url: string }[]).map((r) => r.url);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold uppercase text-ink dark:text-white">Síguenos</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Fotos de nuestra cancha, clientes y lanzamientos.</p>
        </div>
        <div className="flex gap-2">
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full bg-gradient-to-br from-[#f09433] via-[#dc2743] to-[#bc1888] px-5 py-2.5 text-sm font-bold text-white hover:brightness-95"
          >
            <Instagram className="size-4" /> Instagram
          </a>
          <a
            href={SOCIAL_LINKS.facebook}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 rounded-full bg-[#1877f2] px-5 py-2.5 text-sm font-bold text-white hover:brightness-95"
          >
            <Facebook className="size-4" /> Facebook
          </a>
        </div>
      </div>

      {socialPhotos.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-10 text-center text-sm text-gray-500 dark:bg-white/5 dark:text-gray-400">
          Muy pronto vas a ver aquí nuestras fotos de Instagram y Facebook.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          {socialPhotos.map((url, i) => (
            <div key={i} className="relative aspect-square overflow-hidden rounded-lg bg-gray-100 dark:bg-white/5">
              <Image src={url} alt="Golary en redes sociales" fill sizes="(min-width: 1024px) 16vw, 33vw" className="object-cover transition duration-300 hover:scale-105" />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
