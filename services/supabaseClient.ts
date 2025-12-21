
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabaseConfig = () => {
  // ---------------------------------------------------------------------------
  // ZONE DE CONFIGURATION MANUELLE (POUR DÉBOGAGE IMMÉDIAT)
  // ---------------------------------------------------------------------------
  // Remplacez les valeurs ci-dessous par celles de votre dashboard Supabase.
  // Une fois collées, l'application se connectera instantanément.
  
  const MANUAL_URL = "https://yvlwepyrrcrizreaemga.supabase.co"; // ex: https://xyz.supabase.co
  const MANUAL_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl2bHdlcHlycmNyaXpyZWFlbWdhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYzMTU1NjYsImV4cCI6MjA4MTg5MTU2Nn0.v9HVdjnJAz2SXAJmoQMRyq83gQrnULH6cF3DHIdrDyE"; // ex: eyJhbGciOiJIUzI1NiIsInR...

  // ---------------------------------------------------------------------------

  // Priorité à la config manuelle si elle est remplie (et ne contient pas "REMPLACER")
  if (MANUAL_URL && !MANUAL_URL.includes("REMPLACER") && MANUAL_KEY && !MANUAL_KEY.includes("REMPLACER")) {
      return { url: MANUAL_URL, key: MANUAL_KEY };
  }

  // Sinon, on tente de lire les variables d'environnement (Vite / Process)
  const envUrl = process.env.VITE_SUPABASE_URL || (import.meta as any).env?.VITE_SUPABASE_URL;
  const envKey = process.env.VITE_SUPABASE_ANON_KEY || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  return {
    url: envUrl || '',
    key: envKey || ''
  };
};

export const getSupabase = () => {
  if (instance) return instance;

  let { url, key } = getSupabaseConfig();

  // Si pas de config valide, on retourne null.
  if (!url || !key || url.includes("REMPLACER")) {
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
