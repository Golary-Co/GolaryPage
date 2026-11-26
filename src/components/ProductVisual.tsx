import Image from "next/image";
import { Package } from "lucide-react";
import BallArt from "./BallArt";
import { looksLikeBall, type CategorySlug } from "@/lib/products";

type VisualProduct = {
  nombre: string;
  categoria: CategorySlug;
  imagenUrl?: string;
};

// Decide qué mostrar para un producto: su foto (cargada desde el panel admin), si no hay
// foto una ilustración de balón (cuando el producto sí es un balón), o un ícono genérico
// para lo que no lo es (mallas, accesorios, importados sin foto propia).
export default function ProductVisual({
  product,
  className = "",
  artPadding = "p-8",
  sizes,
  priority,
}: {
  product: VisualProduct;
  className?: string;
  // Espacio alrededor de la ilustración/ícono cuando no hay foto (irrelevante si hay
  // foto: esa siempre va a sangre). Usa un valor pequeño en miniaturas (ej. "p-1").
  artPadding?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const src = product.imagenUrl;

  if (src) {
    return <Image src={src} alt={product.nombre} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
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
