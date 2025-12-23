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
  // On cherche explicitement les variantes pour éviter toute ambiguïté
  const envUrl = getEnv('VITE_SUPABASE_URL') || getEnv('NEXT_PUBLIC_SUPABASE_URL') || getEnv('SUPABASE_URL');
  const envKey = getEnv('VITE_SUPABASE_ANON_KEY') || getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY') || getEnv('SUPABASE_ANON_KEY');
  
  if (envUrl && envKey && envUrl.startsWith('http')) {
      return { url: envUrl, key: envKey, source: 'env' };
  }

  // Priorité 2 : Stockage Local (Robust Cache)
  if (typeof window !== 'undefined') {
      const localUrl = localStorage.getItem('sb_url');
      const localKey = localStorage.getItem('sb_key');
      
      // Validation de base pour éviter de charger des configurations corrompues
      if (localUrl && localKey && localUrl.startsWith('http') && localKey.length > 20) {
          return { url: localUrl, key: localKey, source: 'local' };
      }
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
            console.log(`✅ Supabase connecté via [${config.source}]`);
        } catch (e) {
            console.error("Erreur init Supabase:", e);
            // En cas d'erreur critique (ex: URL invalide stockée), on nettoie le local storage
            if (config.source === 'local') {
                console.warn("Configuration locale corrompue détectée, nettoyage...");
                localStorage.removeItem('sb_url');
                localStorage.removeItem('sb_key');
            }
        }
    }
};

initClient();

export const isConfigured = () => !!internalClient || !!getSupabaseConfig();

export const configureSupabase = (url: string, key: string) => {
    // Validation stricte avant sauvegarde
    if (!url.startsWith('http') || key.length < 20) {
        console.error("Tentative de configuration invalide");
        return false;
    }

    localStorage.setItem('sb_url', url);
    localStorage.setItem('sb_key', key);
    
    try {
        internalClient = createClient(url, key);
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
                 return undefined;
             }
        }
        // @ts-ignore
        const value = internalClient[prop];
        return typeof value === 'function' ? value.bind(internalClient) : value;
    }
};

export const supabase = new Proxy({}, proxyHandler) as SupabaseClient;