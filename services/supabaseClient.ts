import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabase = () => {
  if (instance) return instance;

  // Accès sécurisé aux variables d'environnement
  const url = import.meta.env.VITE_SUPABASE_URL || import.meta.env.VITE_SUPABASE_URL || localStorage.getItem('supabase_url');
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.SUPABASE_ANON_KEY || localStorage.getItem('supabase_key');
  // Validation stricte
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
