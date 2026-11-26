"use client";

import Image from "next/image";
import logo from "@/assets/logo-golary.png";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { login } from "@/lib/admin/auth";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.ok) router.replace("/admin");
    else setError(result.error);
  };

  return (
    <div className="grid min-h-screen place-items-center bg-ink p-4">
      <div className="w-full max-w-sm">
        <Image src={logo} alt="Golary" width={1211} height={392} className="mx-auto mb-6 h-16 w-auto" />
        <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-6 shadow-xl dark:bg-ink-soft">
          <div className="flex items-center gap-2">
            <Lock className="size-5 text-brand" />
            <h1 className="font-display text-2xl font-bold uppercase text-ink dark:text-white">Panel de administración</h1>
          </div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required placeholder="Correo" className="w-full rounded-lg bg-white px-4 py-3 ring-1 ring-gray-300 outline-none focus:ring-2 focus:ring-brand dark:bg-ink dark:text-white dark:ring-white/15" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required placeholder="Contraseña" className="w-full rounded-lg bg-white px-4 py-3 ring-1 ring-gray-300 outline-none focus:ring-2 focus:ring-brand dark:bg-ink dark:text-white dark:ring-white/15" />
          {error && <p className="text-sm font-semibold text-sale">{error}</p>}
          <button disabled={loading} className="w-full rounded-full bg-brand py-3 font-bold uppercase text-white hover:bg-brand-dark disabled:opacity-60">
            {loading ? "Ingresando…" : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  );
}
