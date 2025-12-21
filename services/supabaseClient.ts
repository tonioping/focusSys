import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabase = () => {
  if (instance) return instance;

  // Accès aux variables d'environnement compatible Vite et Node
  const env = (import.meta as any).env || process.env || {};
  
  const url = env.VITE_SUPABASE_URL || env.SUPABASE_URL || localStorage.getItem('supabase_url');
  const key = env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || localStorage.getItem('supabase_key');

  // Validation
  if (!url || !key || url === 'undefined' || key === 'undefined' || url.length < 10) {
    return null;
  }

  try {
    instance = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      }
    });
    return instance;
  } catch (e) {
    console.error("Supabase Client Creation Failed:", e);
    return null;
  }
};

export const resetSupabaseConfig = () => {
  instance = null;
  localStorage.removeItem('supabase_url');
  localStorage.removeItem('supabase_key');
};