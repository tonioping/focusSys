import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

export const getSupabase = () => {
  if (instance) return instance;

  // Récupération des clés : LocalStorage (manuel) > import.meta.env (Vite/Vercel)
  const localUrl = localStorage.getItem('supabase_url');
  const localKey = localStorage.getItem('supabase_key');

  // Accès aux variables Vite avec fallback sécurisé
  const viteUrl = (import.meta as any).env?.VITE_SUPABASE_URL;
  const viteKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY;

  const url = localUrl || viteUrl;
  const key = localKey || viteKey;

  // Diagnostic rapide en console pour le développeur
  if (!url || !key) {
    console.group("🔍 FocusSys Connection Diagnostic");
    console.log("LocalStorage URL:", !!localUrl);
    console.log("Vite Env URL:", !!viteUrl);
    console.log("Status: Missing Credentials");
    console.groupEnd();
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
    console.error("❌ Supabase Client Critical Failure:", e);
    return null;
  }
};

export const resetSupabaseConfig = () => {
  instance = null;
  localStorage.removeItem('supabase_url');
  localStorage.removeItem('supabase_key');
};