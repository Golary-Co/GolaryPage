// Cliente de Supabase para Server Components: una instancia nueva por petición,
// sin sesión, solo para lecturas públicas y anónimas del catálogo/contenido.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export function supabaseServer() {
  return createClient(url, anonKey, { auth: { persistSession: false } });
}
