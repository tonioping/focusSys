import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Helper robuste pour récupérer les variables d'environnement (Vite, Next.js, Standard)
const getEnv = (key: string) => {
  // 1. Vérification Vite (Standard React actuel)
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    if (import.meta.env[key]) return import.meta.env[key];
    // @ts-ignore
    if (import.meta.env[`VITE_${key}`]) return import.meta.env[`VITE_${key}`];
  }

  // 2. Vérification Process (Node/Legacy)
  if (typeof process !== 'undefined' && process.env) {
    if (process.env[key]) return process.env[key];
    if (process.env[`VITE_${key}`]) return process.env[`VITE_${key}`];
    if (process.env[`NEXT_PUBLIC_${key}`]) return process.env[`NEXT_PUBLIC_${key}`];
  }
  
  // 3. Fallback fenêtre globale (Cloud IDEs comme Stackblitz/IDX)
  // @ts-ignore
  if (typeof window !== 'undefined' && window.process && window.process.env && window.process.env[key]) {
      // @ts-ignore
      return window.process.env[key];
  }

  return '';
};

const getSupabaseConfig = () => {
  // Priorité 1 : Variables d'environnement (Méthode Sécurisée Standard)
  const envUrl = getEnv('SUPABASE_URL');
  const envKey = getEnv('SUPABASE_ANON_KEY');
  
  if (envUrl && envKey) {
      return { url: envUrl, key: envKey };
  }

  // Priorité 2 : Stockage Local (Pour le mode démo/setup sans fichier .env)
  const localUrl = typeof window !== 'undefined' ? localStorage.getItem('sb_url') : null;
  const localKey = typeof window !== 'undefined' ? localStorage.getItem('sb_key') : null;
  
  if (localUrl && localKey) {
      return { url: localUrl, key: localKey };
  }

  return null;
};

// Variable interne
let internalClient: SupabaseClient | null = null;

const initClient = () => {
    const config = getSupabaseConfig();
    if (config) {
        try {
            internalClient = createClient(config.url, config.key);
            console.log("✅ Supabase connecté.");
        } catch (e) {
            console.error("Erreur init Supabase:", e);
        }
    }
};

initClient();

export const isConfigured = () => !!internalClient || !!getSupabaseConfig();

export const configureSupabase = (url: string, key: string) => {
    localStorage.setItem('sb_url', url);
    localStorage.setItem('sb_key', key);
    
    try {
        internalClient = createClient(url, key);
        // Force le rechargement pour prendre en compte la nouvelle config
        return true;
    } catch (e) {
        console.error("Configuration failed:", e);
        return false;
    }
};

export const resetConfig = () => {
    localStorage.removeItem('sb_url');
    localStorage.removeItem('sb_key');
    internalClient = null;
    window.location.reload();
};

const proxyHandler: ProxyHandler<any> = {
    get: (_target, prop) => {
        if (prop === 'then') return undefined;

        if (!internalClient) {
             initClient(); // Dernière tentative
             if (!internalClient) {
                 // On ne lance pas d'erreur fatale ici pour permettre à l'UI de rediriger vers SetupView
                 return undefined;
             }
        }
        // @ts-ignore
        const value = internalClient[prop];
        return typeof value === 'function' ? value.bind(internalClient) : value;
    }
};

export const supabase = new Proxy({}, proxyHandler) as SupabaseClient;