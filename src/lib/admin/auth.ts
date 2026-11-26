// Acceso real al panel de administración vía Supabase Auth + tabla `profiles`.
// Solo entran usuarios con rol "admin" o "vendedor" (ver is_staff() en supabase/schema.sql).
import { supabaseBrowser } from "@/lib/supabase/client";

export type StaffRole = "admin" | "vendedor";
export type StaffUser = { id: string; email: string; name: string; role: StaffRole };

async function profileFor(userId: string, email: string): Promise<StaffUser | null> {
  const { data, error } = await supabaseBrowser
    .from("profiles")
    .select("role, full_name")
    .eq("id", userId)
    .single();
  if (error || !data || (data.role !== "admin" && data.role !== "vendedor")) return null;
  return { id: userId, email, name: data.full_name || email, role: data.role };
}

export async function login(email: string, password: string) {
  const { data, error } = await supabaseBrowser.auth.signInWithPassword({ email, password });
  if (error || !data.session) return { ok: false as const, error: "Correo o contraseña incorrectos." };
  const user = await profileFor(data.user.id, data.user.email ?? email);
  if (!user) {
    await supabaseBrowser.auth.signOut();
    return { ok: false as const, error: "Tu cuenta no tiene acceso al panel de administración." };
  }
  return { ok: true as const, user };
}

export async function currentStaffUser(): Promise<StaffUser | null> {
  const { data } = await supabaseBrowser.auth.getSession();
  if (!data.session) return null;
  return profileFor(data.session.user.id, data.session.user.email ?? "");
}

export const logout = () => supabaseBrowser.auth.signOut();
