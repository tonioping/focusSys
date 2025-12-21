import { createClient } from '@supabase/supabase-js';

export const getSupabase = () => {
  // 1. Tente de récupérer depuis les variables d'environnement
  let supabaseUrl = process.env.SUPABASE_URL;
  let supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  // 2. Fallback sur le localStorage (pour la configuration manuelle via l'UI)
  if (!supabaseUrl || !supabaseAnonKey) {
    supabaseUrl = localStorage.getItem('supabase_url') || undefined;
    supabaseAnonKey = localStorage.getItem('supabase_key') || undefined;
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Configuration Supabase manquante.");
  }

  return createClient(supabaseUrl, supabaseAnonKey);
};