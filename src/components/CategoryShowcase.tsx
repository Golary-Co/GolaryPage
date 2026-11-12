"use client";

import Link from "next/link";
import Image from "next/image";
import BallArt from "./BallArt";
import { useSiteContent } from "@/context/AdminStore";
import { categories, categoryShowcaseImage } from "@/lib/products";

export default function CategoryShowcase() {
  const content = useSiteContent();

  return (
    <section className="mx-auto max-w-7xl px-4 py-10">
      <h2 className="mb-6 font-display text-3xl font-bold uppercase text-ink dark:text-white">Compra por deporte</h2>
      <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 md:grid md:grid-cols-7">
        {categories.map((c) => {
          const savedPhoto = content.categoryPhotos[c.slug];
          const photo = savedPhoto || categoryShowcaseImage[c.slug];
          return (
            <Link key={c.slug} href={`/categoria/${c.slug}`} className="group flex w-28 shrink-0 flex-col items-center gap-3 md:w-auto">
              <div
                className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-full p-5 transition group-hover:scale-105"
                style={{ background: `${c.accent}1f` }}
              >
                {photo ? (
                  <Image src={photo} alt={c.name} fill sizes="112px" className="object-cover transition duration-500 group-hover:scale-110" />
                ) : (
                  <BallArt categoria={c.slug} className="size-full transition duration-500 group-hover:rotate-45" />
                )}
              </div>
              <span className="text-sm font-bold uppercase tracking-wide text-ink group-hover:text-brand dark:text-white">{c.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
