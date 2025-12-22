import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Helper pour récupérer les variables d'environnement
const getEnv = (key: string) => {
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    if (import.meta.env[key]) return import.meta.env[key];
    // @ts-ignore
    if (import.meta.env[`VITE_${key}`]) return import.meta.env[`VITE_${key}`];
  }
  if (typeof process !== 'undefined' && process.env) {
    if (process.env[key]) return process.env[key];
    if (process.env[`VITE_${key}`]) return process.env[`VITE_${key}`];
    if (process.env[`NEXT_PUBLIC_${key}`]) return process.env[`NEXT_PUBLIC_${key}`];
  }
  return '';
};

const getSupabaseConfig = () => {
  const envUrl = getEnv('SUPABASE_URL');
  const envKey = getEnv('SUPABASE_ANON_KEY');
  if (envUrl && envKey) return { url: envUrl, key: envKey };

  const localUrl = typeof window !== 'undefined' ? localStorage.getItem('sb_url') : null;
  const localKey = typeof window !== 'undefined' ? localStorage.getItem('sb_key') : null;
  if (localUrl && localKey) return { url: localUrl, key: localKey };

  return null;
};

// Variable interne pour stocker l'instance réelle
let internalClient: SupabaseClient | null = null;

const initClient = () => {
    const config = getSupabaseConfig();
    if (config) {
        try {
            internalClient = createClient(config.url, config.key);
            console.log("✅ Supabase Client Initialized");
        } catch (e) {
            console.error("Failed to init supabase:", e);
        }
    }
};

// Initialisation au démarrage
initClient();

export const isConfigured = () => !!internalClient || !!getSupabaseConfig();

export const configureSupabase = (url: string, key: string) => {
    // Sauvegarde persistante
    localStorage.setItem('sb_url', url);
    localStorage.setItem('sb_key', key);
    
    // Mise à jour immédiate en mémoire (Hot-Swap)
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

// Proxy pour rediriger les appels vers l'instance interne dynamique
const proxyHandler: ProxyHandler<any> = {
    get: (_target, prop) => {
        // Pour les promesses (then/catch), on retourne undefined si pas de client
        if (prop === 'then') return undefined;

        if (!internalClient) {
             // Si on appelle une méthode alors que ce n'est pas configuré
             return () => {
                throw new Error("Supabase n'est pas configuré. Veuillez recharger ou entrer vos identifiants.");
             };
        }
        // @ts-ignore
        const value = internalClient[prop];
        return typeof value === 'function' ? value.bind(internalClient) : value;
    }
};

export const supabase = new Proxy({}, proxyHandler) as SupabaseClient;