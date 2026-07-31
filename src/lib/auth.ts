// ============================================
// BARBERKING - Autenticação (Supabase + Google)
// Login com Google OAuth via Supabase Auth
// ============================================

import { supabase, isSupabaseAvailable } from "./supabase";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
}

/** Converte a sessão do Supabase em um usuário amigável da app */
function mapUser(raw: any): AppUser | null {
  if (!raw?.user) return null;
  const u = raw.user;
  const meta = u.user_metadata || {};
  return {
    id: u.id,
    name: meta.full_name || meta.name || u.email?.split("@")[0] || "Cliente",
    email: u.email || "",
    avatarUrl: meta.avatar_url || meta.picture || undefined,
  };
}

/** Inicia o login com Google (redireciona para o OAuth do Supabase) */
export async function signInWithGoogle(): Promise<{ error?: string }> {
  if (!isSupabaseAvailable() || !supabase) {
    return { error: "Autenticação não configurada." };
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      queryParams: { prompt: "select_account" },
    },
  });
  return { error: error?.message };
}

/** Retorna o usuário logado (ou null) */
export async function getCurrentUser(): Promise<AppUser | null> {
  if (!isSupabaseAvailable() || !supabase) return null;
  const { data } = await supabase.auth.getSession();
  return mapUser(data.session || null);
}

/** Sai da conta */
export async function signOut(): Promise<void> {
  if (!isSupabaseAvailable() || !supabase) return;
  await supabase.auth.signOut();
}

/** Observa mudanças de autenticação (login/logout em tempo real) */
export function onAuthChange(callback: (user: AppUser | null) => void): () => void {
  if (!isSupabaseAvailable() || !supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(mapUser(session || null));
  });
  return () => data.subscription.unsubscribe();
}
