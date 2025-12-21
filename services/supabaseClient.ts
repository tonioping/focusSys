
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

  let { url, key } = getSupabaseConfig();

  // Nettoyage agressif des entrées
  url = url?.trim();
  key = key?.trim();

  if (!url || !key || url === 'undefined' || key === 'undefined') {
    return null;
  }

  // Auto-correction de l'URL si l'utilisateur a oublié https://
  if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
    url = `https://${url}`;
  }
  
  // Auto-correction si l'utilisateur a mis juste l'ID du projet (ex: yvlwep...) sans .supabase.co
  if (url && !url.includes('.')) {
      url = `${url}.supabase.co`;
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
