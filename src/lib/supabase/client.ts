// Cliente de Supabase para el navegador (componentes "use client").
// La sesión de Supabase Auth se guarda en localStorage y se comparte entre pestañas.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabaseBrowser = createClient(url, anonKey);
