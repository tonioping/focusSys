import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabaseConfig = () => {
  const localUrl = localStorage.getItem('supabase_url');
  const localKey = localStorage.getItem('supabase_key');
  const viteUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
  const viteKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  return {
    url: localUrl || viteUrl || '',
    key: localKey || viteKey || '',
    source: localUrl ? 'LocalStorage (Manuel)' : (viteUrl ? 'Variables d\'Environnement' : 'Aucune')
  };
};

export const getSupabase = () => {
  if (instance) return instance;

  const { url, key } = getSupabaseConfig();

  if (!url || !key || url === 'undefined' || key === 'undefined') {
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

export const resetSupabaseConfig = () => {
  instance = null;
  localStorage.removeItem('supabase_url');
  localStorage.removeItem('supabase_key');
  // On vide aussi le session storage au cas où
  sessionStorage.clear();
};