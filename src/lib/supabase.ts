import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

// Check if env vars are available
const hasCredentials = !!(supabaseUrl && supabaseAnonKey);

// Client-side Supabase client (uses anon key)
export const supabase = hasCredentials
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

// Helper to check if Supabase is available
export function isSupabaseAvailable(): boolean {
  return hasCredentials;
}
