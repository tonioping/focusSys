
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

const getEnvVar = (name: string): string => {
  // Tente de récupérer la variable depuis process.env ou import.meta.env
  const value = (process.env && process.env[name]) || (import.meta as any).env?.[name] || '';
  return value.trim();
};

export const getSupabaseConfig = () => {
  return {
    url: getEnvVar('VITE_SUPABASE_URL'),
    key: getEnvVar('VITE_SUPABASE_ANON_KEY')
  };
};

export const getSupabase = () => {
  if (instance) return instance;

  const { url, key } = getSupabaseConfig();

  if (!url || !key) {
    // Si les clés sont absentes, on ne crée pas le client pour éviter les crashs
    // L'application affichera un message d'erreur via TodayView.tsx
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
