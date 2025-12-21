import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabase = () => {
  if (instance) return instance;

  // 1. Tente de récupérer depuis les variables d'environnement
  let supabaseUrl = import.meta.env.VITE_SUPABASE_URL;  let supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  // 2. Fallback sur le localStorage (pour la configuration manuelle via l'UI)
  if (!supabaseUrl || !supabaseAnonKey) {
    supabaseUrl = localStorage.getItem('supabase_url') || undefined;
    supabaseAnonKey = localStorage.getItem('supabase_key') || undefined;
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Configuration Supabase manquante.");
  }

  instance = createClient(supabaseUrl, supabaseAnonKey);
  return instance;
};

export const resetSupabaseConfig = () => {
  instance = null;
  localStorage.removeItem('supabase_url');
  localStorage.removeItem('supabase_key');
};
