"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { stockLabel, type Product } from "@/lib/products";

export default function AddToCart({ product }: { product: Product }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const estado = stockLabel(product);
  const lowStock = product.stock > 0 && product.stock <= 15;
  const maxQty = product.stock > 0 ? product.stock : 99;
  const canAdd = estado !== "agotado";

  return (
    <div className="space-y-5">
      <p
        className={`text-sm font-semibold ${
          estado === "agotado" ? "text-gray-500 dark:text-gray-400" : lowStock ? "text-orange-600" : "text-green-700"
        }`}
      >
        ● {estado === "agotado" ? "Agotado por ahora" : estado === "bajo-pedido" ? "Disponible bajo pedido" : lowStock ? `¡Últimas ${product.stock} unidades!` : "Disponible"}
      </p>

      <div className="flex gap-3">
        <div className="inline-flex items-center rounded-full ring-1 ring-gray-300 dark:ring-white/20">
          <button aria-label="Restar" className="grid size-12 place-items-center" onClick={() => setQty(Math.max(1, qty - 1))}><Minus className="size-4" /></button>
          <span className="w-8 text-center font-bold">{qty}</span>
          <button aria-label="Sumar" className="grid size-12 place-items-center" onClick={() => setQty(Math.min(maxQty, qty + 1))}><Plus className="size-4" /></button>
        </div>
        <button
          disabled={!canAdd}
          onClick={() => add(product.slug, qty)}
          className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand py-3 font-bold uppercase text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 dark:disabled:bg-white/10 dark:disabled:text-gray-500"
        >
          <ShoppingCart className="size-5" /> {canAdd ? "Agregar al carrito" : "Agotado"}
        </button>
      </div>
    </div>
  );
}
