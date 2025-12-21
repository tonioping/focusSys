
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabaseConfig = () => {
  // 1. Essai via variables d'environnement (Vercel, Netlify, .env)
  let url = process.env.VITE_SUPABASE_URL || (import.meta as any).env?.VITE_SUPABASE_URL;
  let key = process.env.VITE_SUPABASE_ANON_KEY || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  // 2. Fallback via LocalStorage (Configuration manuelle via UI)
  if (!url || !key) {
      try {
          const localConfig = localStorage.getItem('focus_config');
          if (localConfig) {
              const parsed = JSON.parse(localConfig);
              url = parsed.supabaseUrl;
              key = parsed.supabaseKey;
          }
      } catch (e) {
          // Ignore error
      }
  }

  return {
    url: url || '',
    key: key || ''
  };
};

export const getSupabase = () => {
  if (instance) return instance;

  let { url, key } = getSupabaseConfig();

  if (!url || !key) {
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
    console.error("❌ Supabase Init Error:", e);
    return null;
  }
};
