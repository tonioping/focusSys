import { createClient } from '@supabase/supabase-js';

export const getSupabase = () => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    // On lance une erreur explicite qui sera capturée par les blocs try/catch de l'UI
    throw new Error("Configuration Supabase manquante : SUPABASE_URL et SUPABASE_ANON_KEY doivent être définies dans les variables d'environnement Vercel.");
  }

  return createClient(supabaseUrl, supabaseAnonKey);
};