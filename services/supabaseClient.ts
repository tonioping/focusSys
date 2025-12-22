
import { createClient, SupabaseClient } from '@supabase/supabase-js';

let instance: SupabaseClient | null = null;

const getSafeEnv = (key: string): string => {
    try {
        // Tentative via process.env
        if (typeof process !== 'undefined' && process.env && process.env[key]) {
            return process.env[key] as string;
        }
        // Tentative via import.meta.env
        if (typeof (import.meta as any).env !== 'undefined' && (import.meta as any).env[key]) {
            return (import.meta as any).env[key];
        }
    } catch (e) {}
    return '';
};

export const getSupabaseConfig = () => {
  const localUrl = localStorage.getItem('__focus_SUPABASE_URL');
  const localKey = localStorage.getItem('__focus_SUPABASE_ANON_KEY');
  
  const envUrl = getSafeEnv('VITE_SUPABASE_URL') || getSafeEnv('SUPABASE_URL');
  const envKey = getSafeEnv('VITE_SUPABASE_ANON_KEY') || getSafeEnv('SUPABASE_ANON_KEY');
  const geminiKey = getSafeEnv('API_KEY') || getSafeEnv('VITE_API_KEY');

  return {
    url: (localUrl || envUrl || '').trim(),
    key: (localKey || envKey || '').trim(),
    geminiKey: (geminiKey || '').trim()
  };
};

export const saveManualConfig = (url: string, key: string) => {
    if (!url || !url.startsWith('https://')) return false;
    localStorage.setItem('__focus_SUPABASE_URL', url.trim());
    localStorage.setItem('__focus_SUPABASE_ANON_KEY', key.trim());
    return true;
};

export const clearConfig = () => {
    localStorage.removeItem('__focus_SUPABASE_URL');
    localStorage.removeItem('__focus_SUPABASE_ANON_KEY');
    window.location.reload();
};

export const getSupabase = () => {
  if (instance) return instance;

  const config = getSupabaseConfig();

  if (!config.url || !config.url.startsWith('https://') || config.url.includes('votre_') || config.key.length < 20) {
    return null;
  }

  try {
    instance = createClient(config.url, config.key);
    return instance;
  } catch (e) {
    console.error("Supabase fail", e);
    return null;
  }
};
