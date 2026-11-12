import Image, { type StaticImageData } from "next/image";
import { Package } from "lucide-react";
import BallArt from "./BallArt";
import { looksLikeBall, type CategorySlug } from "@/lib/products";

type VisualProduct = {
  nombre: string;
  categoria: CategorySlug;
  imagenUrl?: string;
  image?: StaticImageData;
  photoReal?: boolean;
};

// Decide qué mostrar para un producto: su foto (real o cargada en el panel), si no hay
// foto una de ejemplo ya empaquetada con el sitio, si tampoco hay una ilustración de
// balón (cuando el producto sí es un balón), o un ícono genérico para lo que no lo es
// (mallas, accesorios, importados sin foto propia).
export default function ProductVisual({
  product,
  className = "",
  artPadding = "p-8",
  sizes,
  priority,
  showExampleBadge = false,
}: {
  product: VisualProduct;
  className?: string;
  // Espacio alrededor de la ilustración/ícono cuando no hay foto (irrelevante si hay
  // foto: esa siempre va a sangre). Usa un valor pequeño en miniaturas (ej. "p-1").
  artPadding?: string;
  sizes?: string;
  priority?: boolean;
  showExampleBadge?: boolean;
}) {
  const src = product.imagenUrl || product.image;

  if (src) {
    return (
      <>
        <Image src={src} alt={product.nombre} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />
        {showExampleBadge && !product.photoReal && (
          <span className="absolute bottom-3 right-3 rounded bg-white/80 px-2 py-1 text-[11px] text-gray-500 dark:bg-black/60 dark:text-gray-300">
            Foto de ejemplo, aún no es el producto final
          </span>
        )}
      </>
    );
  }

  if (looksLikeBall(product.nombre)) {
    return (
      <div className={`size-full ${artPadding} ${className}`}>
        <BallArt categoria={product.categoria} className="size-full" />
      </div>
    );
  }

  return (
    <div className={`grid size-full place-items-center ${artPadding} ${className}`}>
      <Package className="size-1/3 text-gray-400 dark:text-gray-500" />
    </div>
  );
}
