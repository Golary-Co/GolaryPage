import Link from "next/link";
import Image from "next/image";
import { BadgeCheck, Factory, ShieldCheck, Truck } from "lucide-react";
import HeroCarousel from "@/components/HeroCarousel";
import ProductRail from "@/components/ProductRail";
import BallArt from "@/components/BallArt";
import CategoryShowcase from "@/components/CategoryShowcase";
import NewsSection from "@/components/NewsSection";
import SocialShowcase from "@/components/SocialShowcase";
import exhibicion from "@/assets/products/ejemplo-exhibicion-tienda.jpg";
import { fetchPublicProducts } from "@/lib/supabase/catalog";

export const revalidate = 60;

const benefits = [
  { icon: Factory, title: "Directo de fábrica", text: "Somos fabricantes, sin intermediarios" },
  { icon: Truck, title: "Envíos a toda Colombia", text: "Gratis desde $200.000" },
  { icon: ShieldCheck, title: "Garantía Golary", text: "Calidad probada en cancha" },
  { icon: BadgeCheck, title: "Pagos seguros", text: "Muy pronto pagos en línea" },
];

export default async function Home() {
  const featured = (await fetchPublicProducts()).slice(0, 10);

  return (
    <>
      <HeroCarousel />

      <section className="border-b border-gray-200 bg-white transition-colors duration-300 dark:border-white/10 dark:bg-ink">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 md:grid-cols-4">
          {benefits.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3">
              <Icon className="size-8 shrink-0 text-brand" />
              <div>
                <p className="text-sm font-bold text-ink dark:text-white">{title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CategoryShowcase />

      <ProductRail title="Nuestros productos" products={featured} href="/categoria/futbol" />

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-8 md:grid-cols-2">
        <Link href="/por-mayor" className="group relative overflow-hidden rounded-xl bg-ink p-8 text-white md:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-brand">Clubes · Escuelas · Colegios</p>
          <h3 className="mt-2 max-w-xs font-display text-4xl font-extrabold uppercase leading-none">Balones personalizados con tu escudo</h3>
          <p className="mt-3 max-w-xs text-sm text-white/75">Precios especiales por volumen, directo de nuestra fábrica.</p>
          <span className="mt-6 inline-block rounded-full bg-brand px-6 py-2.5 text-sm font-bold uppercase">Cotizar ahora</span>
          <BallArt categoria="futbol" className="absolute -bottom-10 -right-10 w-56 opacity-90 transition duration-700 group-hover:rotate-90" />
        </Link>
        <Link href="/personalizar" className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-brand to-brand-dark p-8 text-white md:p-10">
          <p className="text-xs font-bold uppercase tracking-widest text-white/80">Nuevo</p>
          <h3 className="mt-2 max-w-xs font-display text-4xl font-extrabold uppercase leading-none">Diseña tu propio balón</h3>
          <p className="mt-3 max-w-xs text-sm text-white/85">Elige colores, sube tu logo y míralo en 3D antes de pedirlo.</p>
          <span className="mt-6 inline-block rounded-full bg-white px-6 py-2.5 text-sm font-bold uppercase text-ink">Personalizar</span>
          <BallArt categoria="baloncesto" className="absolute -bottom-10 -right-10 w-56 transition duration-700 group-hover:rotate-90" />
        </Link>
      </section>

      <NewsSection />
      <SocialShowcase />

      <section id="historia" className="mx-auto max-w-7xl scroll-mt-28 px-4 py-10">
        <div className="grid items-center gap-8 overflow-hidden rounded-xl bg-brand-light transition-colors duration-300 dark:bg-ink-soft md:grid-cols-2">
          <div className="p-8 md:p-12">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-dark dark:text-brand">Nuestra empresa</p>
            <h2 className="mt-2 font-display text-4xl font-extrabold uppercase leading-none text-ink dark:text-white">De nuestra fábrica a tu cancha</h2>
            <p className="mt-4 font-display text-xl italic leading-snug text-ink dark:text-white">
              “Inspirarte y acompañarte, mientras disfrutas tu deporte favorito y buscas ser mejor día a día.”
            </p>
            <p className="mt-4 text-gray-700 dark:text-gray-300">
              Somos una marca colombiana que fabrica y comercializa artículos deportivos. Trabajamos con calidad e
              innovación, con <b>calidad certificada</b> y alto nivel de personalización, entregando herramientas que
              facilitan el entrenamiento a quienes practican un deporte o buscan un espacio de esparcimiento.
            </p>
            <Link href="/tienda" className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-bold uppercase text-white hover:bg-brand">
              Visita nuestra tienda
            </Link>
          </div>
          <div className="relative h-full min-h-64">
            <Image src={exhibicion} alt="Exhibición de balones Golary (imagen de ejemplo)" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            <span className="absolute bottom-3 right-3 rounded bg-black/60 px-2 py-1 text-[11px] text-white/80">Imagen de ejemplo</span>
          </div>
        </div>
      </section>
    </>
  );
}
