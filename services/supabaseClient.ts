import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabase = () => {
  if (instance) return instance;

  // Récupération des clés avec priorité : LocalStorage > import.meta.env > process.env
  // On privilégie LocalStorage car c'est là que sont stockées les clés saisies manuellement si l'env fail
  const localUrl = localStorage.getItem('supabase_url');
  const localKey = localStorage.getItem('supabase_key');

  // Accès sécurisé aux env Vite
  const viteUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
  const viteKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  const url = localUrl || viteUrl || (process.env as any)?.SUPABASE_URL;
  const key = localKey || viteKey || (process.env as any)?.SUPABASE_ANON_KEY;

  // Validation minimale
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
    console.error("Supabase Client Init Error:", e);
    return null;
  }
};

export const resetSupabaseConfig = () => {
  instance = null;
  localStorage.removeItem('supabase_url');
  localStorage.removeItem('supabase_key');
};