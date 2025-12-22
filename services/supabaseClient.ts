
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

const getEnvVar = (name: string): string => {
  const viteName = `VITE_${name}`;
  
  try {
    // 1. Tente via import.meta.env (Vite)
    const metaEnv = (import.meta as any).env;
    if (metaEnv && metaEnv[viteName]) return metaEnv[viteName].trim();
    if (metaEnv && metaEnv[name]) return metaEnv[name].trim();

    // 2. Tente via process.env (Node)
    if (typeof process !== 'undefined' && process.env) {
      if (process.env[viteName]) return process.env[viteName].trim();
      if (process.env[name]) return process.env[name].trim();
    }
    
    // 3. Fallback sur localStorage (Config manuelle en UI)
    const localValue = localStorage.getItem(`__focus_${name}`);
    if (localValue) return localValue.trim();

  } catch (e) {
    console.warn(`Erreur lors de la lecture de ${name}:`, e);
  }
  return '';
};

export const getSupabaseConfig = () => {
  return {
    url: getEnvVar('SUPABASE_URL'),
    key: getEnvVar('SUPABASE_ANON_KEY'),
    geminiKey: getEnvVar('API_KEY')
  };
};

export const saveManualConfig = (url: string, key: string) => {
    if (url) localStorage.setItem('__focus_SUPABASE_URL', url.trim());
    if (key) localStorage.setItem('__focus_SUPABASE_ANON_KEY', key.trim());
};

export const clearConfig = () => {
    localStorage.removeItem('__focus_SUPABASE_URL');
    localStorage.removeItem('__focus_SUPABASE_ANON_KEY');
    window.location.reload();
};

export const getSupabase = () => {
  if (instance) return instance;

  const { url, key } = getSupabaseConfig();

  // Validation minimale pour éviter le plantage au "fetch"
  if (!url || !key || !url.startsWith('https://') || url.length < 15) {
    return null;
  }

  try {
    instance = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    return instance;
  } catch (e) {
    console.error("❌ Supabase Init Error:", e);
    return null;
  }
};
