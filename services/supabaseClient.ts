import { createClient } from '@supabase/supabase-js';

// Helper robuste pour récupérer les variables d'environnement dans différents contextes (Vite, Next.js, Standard)
const getEnv = (key: string) => {
  // 1. Essayer import.meta.env (Vite standard)
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    if (import.meta.env[key]) return import.meta.env[key];
    // @ts-ignore
    if (import.meta.env[`VITE_${key}`]) return import.meta.env[`VITE_${key}`];
  }

  // 2. Essayer process.env (Webpack, Next.js, Node)
  if (typeof process !== 'undefined' && process.env) {
    if (process.env[key]) return process.env[key];
    if (process.env[`VITE_${key}`]) return process.env[`VITE_${key}`];
    if (process.env[`NEXT_PUBLIC_${key}`]) return process.env[`NEXT_PUBLIC_${key}`];
    if (process.env[`REACT_APP_${key}`]) return process.env[`REACT_APP_${key}`];
  }

  return '';
};

// Helper to check for config in env or local storage
const getSupabaseConfig = () => {
  const envUrl = getEnv('SUPABASE_URL');
  const envKey = getEnv('SUPABASE_ANON_KEY');

  if (envUrl && envKey) return { url: envUrl, key: envKey };

  // Fallback to local storage for runtime configuration in MVP
  const localUrl = typeof window !== 'undefined' ? localStorage.getItem('sb_url') : null;
  const localKey = typeof window !== 'undefined' ? localStorage.getItem('sb_key') : null;

  if (localUrl && localKey) return { url: localUrl, key: localKey };

  return null;
};

export const isConfigured = () => !!getSupabaseConfig();

export const configureSupabase = (url: string, key: string) => {
    localStorage.setItem('sb_url', url);
    localStorage.setItem('sb_key', key);
    window.location.reload();
};

export const resetConfig = () => {
    localStorage.removeItem('sb_url');
    localStorage.removeItem('sb_key');
    window.location.reload();
};

const config = getSupabaseConfig();

/**
 * We wrap the supabase client initialization in a check.
 * If credentials are missing, we return a Proxy that throws a clear error
 * only when an operation is attempted.
 */
const createSafeClient = () => {
  if (config) {
    try {
      return createClient(config.url, config.key);
    } catch (e) {
      console.error("Failed to initialize Supabase client:", e);
    }
  }

  const handler: ProxyHandler<any> = {
    get: (target, prop) => {
      // Allow checking for then/catch (for promise-like behavior)
      if (prop === 'then' || prop === 'catch' || prop === 'finally') return undefined;
      
      return (...args: any[]) => {
        const msg = `Supabase Configuration Missing: URL or Key not found. Please check your environment variables (SUPABASE_URL, VITE_SUPABASE_URL, or NEXT_PUBLIC_SUPABASE_URL) or configure manually in the app.`;
        console.error(msg);
        throw new Error(msg);
      };
    }
  };

  return new Proxy({}, handler);
};

export const supabase = createSafeClient();