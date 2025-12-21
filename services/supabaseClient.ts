
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabaseConfig = () => {
  // Dans un SaaS pro, la configuration vient EXCLUSIVEMENT de l'environnement de build/serveur.
  // On supporte process.env (Node/Webpack) et import.meta.env (Vite)
  
  // Note: Si vous êtes en local sans système de build, vous devrez peut-être coder en dur ces valeurs TEMPORAIREMENT ici
  // ou configurer votre .env correctement.
  const url = process.env.VITE_SUPABASE_URL || (import.meta as any).env?.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  return {
    url: url || '',
    key: key || ''
  };
};

export const getSupabase = () => {
  if (instance) return instance;

  let { url, key } = getSupabaseConfig();

  // Si pas de config, on retourne null. L'UI (App.tsx) gérera l'affichage de l'erreur "Maintenance".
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
