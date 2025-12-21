import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabase = () => {
  if (instance) return instance;

  // 1. Récupération via process.env avec fallback localStorage
  // Fixed: Property 'env' does not exist on type 'ImportMeta'. Using process.env instead of import.meta.env.
  const supabaseUrl = (process.env as any).VITE_SUPABASE_URL || localStorage.getItem('supabase_url');
  const supabaseAnonKey = (process.env as any).VITE_SUPABASE_ANON_KEY || localStorage.getItem('supabase_key');

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  try {
    instance = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      }
    });
    return instance;
  } catch (e) {
    console.error("Supabase Init Error:", e);
    return null;
  }
};

export const resetSupabaseConfig = () => {
  instance = null;
  localStorage.removeItem('supabase_url');
  localStorage.removeItem('supabase_key');
};