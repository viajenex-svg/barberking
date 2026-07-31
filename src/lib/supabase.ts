import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// Check if env vars are available
const hasCredentials = !!(supabaseUrl && supabaseAnonKey);

// Client-side Supabase client (uses anon key)
// persistSession: true — necessário para o login com Google (mantém a sessão)
export const supabase = hasCredentials
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Helper to check if Supabase is available
export function isSupabaseAvailable(): boolean {
  return hasCredentials;
}
