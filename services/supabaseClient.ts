
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.1';

const STORAGE_KEY_PREFIX = 'focus_local_db_';
const CONFIG_KEY = STORAGE_KEY_PREFIX + 'config';

// --- CONFIGURATION EN DUR (FALLBACK) ---
// Utilisé si les variables d'environnement ne sont pas détectées
const HARDCODED_URL = "https://qoxktlnpwywgxsaetjqx.supabase.co";
const HARDCODED_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFveGt0bG5wd3l3Z3hzYWV0anF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0Mjc0NTMsImV4cCI6MjA4MjAwMzQ1M30.r7VrYFA0tbjPSLfdvsPUGGq6yCRC1zxxXmnb4W4pGYA";

// --- MOCK IMPLEMENTATION (Fallback ultime) ---
const getLocalData = (table: string) => {
    try {
        const data = localStorage.getItem(STORAGE_KEY_PREFIX + table);
        const parsed = data ? JSON.parse(data) : [];
        if (parsed.length === 0) {
            if (table === 'projects') return [{ id: 'p1', name: 'Projet Démo Focus', objective: 'Explorer les fonctionnalités.', type: 'PROFESSIONAL', status: 'ACTIVE', createdAt: new Date().toISOString() }];
            if (table === 'items') return [
                { id: 'i1', title: 'Ma première tâche', description: 'Tâche de démo', type: 'TASK', state: 'BACKLOG', projectId: 'p1', priority: 'HIGH', position: { x: 1950, y: 1900 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                { id: 'i2', title: 'Idée innovante', description: 'Ceci est une idée locale', type: 'IDEA', state: 'BACKLOG', projectId: null, priority: 'MEDIUM', position: { x: 2100, y: 2050 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
            ];
        }
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) { return []; }
};

const setLocalData = (table: string, data: any) => localStorage.setItem(STORAGE_KEY_PREFIX + table, JSON.stringify(data));

const createMockBuilder = (table: string, currentData: any[]) => {
    const builder: any = {
        _data: [...currentData],
        _isSingle: false,
        select: () => builder,
        eq: (col: string, val: any) => { builder._data = builder._data.filter((i: any) => i[col] === val); return builder; },
        is: (col: string, val: any) => { builder._data = builder._data.filter((i: any) => i[col] === val); return builder; },
        order: (col: string, { ascending = false } = {}) => {
            builder._data.sort((a: any, b: any) => (ascending ? (a[col] > b[col] ? 1 : -1) : (a[col] < b[col] ? 1 : -1)));
            return builder;
        },
        single: () => { builder._isSingle = true; return builder; },
        then: (onSuccess: any) => {
            const result = builder._isSingle ? builder._data[0] : builder._data;
            return Promise.resolve(onSuccess({ data: result, error: null }));
        }
    };
    return builder;
};

const mockSupabase: any = {
    auth: {
        getSession: async () => ({ data: { session: null }, error: null }),
        getUser: async () => ({ data: { user: null }, error: null }),
        signInWithPassword: async () => ({ data: { user: null, session: null }, error: new Error("Mode Mock : Authentification impossible car Supabase n'est pas connecté. Vérifiez vos variables d'environnement (VITE_SUPABASE_URL) ou la configuration dans l'interface.") }),
        signUp: async () => ({ data: { user: null }, error: new Error("Mode Mock : Inscription désactivée.") }),
        signOut: async () => { localStorage.clear(); window.location.reload(); return { error: null }; },
        onAuthStateChange: (cb: any) => { return { data: { subscription: { unsubscribe: () => {} } } }; }
    },
    from: (table: string) => ({
        select: () => createMockBuilder(table, getLocalData(table)),
        insert: (payload: any[]) => ({
            select: () => ({
                single: async () => {
                    const currentData = getLocalData(table);
                    const newItems = payload.map(item => ({
                        ...item,
                        id: 'local_' + Math.random().toString(36).substr(2, 9),
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    }));
                    setLocalData(table, [...currentData, ...newItems]);
                    return { data: newItems[0], error: null };
                }
            })
        }),
        update: (updates: any) => ({
            eq: (col: string, val: any) => ({
                select: () => ({
                    single: async () => {
                        const currentData = getLocalData(table);
                        let updated = null;
                        const newData = currentData.map((item: any) => {
                            if (item[col] === val) {
                                updated = { ...item, ...updates, updatedAt: new Date().toISOString() };
                                return updated;
                            }
                            return item;
                        });
                        setLocalData(table, newData);
                        return { data: updated, error: null };
                    }
                })
            })
        }),
        delete: () => ({ eq: (col: string, val: any) => { setLocalData(table, getLocalData(table).filter((i: any) => i[col] !== val)); return { error: null }; } })
    })
};

// --- CLIENT CONFIGURATION ---
let clientInstance: any = null;

const getEnvConfig = () => {
    // 1. Priorité aux variables d'environnement standard
    let url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || process.env.REACT_APP_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    let key = process.env.SUPABASE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.REACT_APP_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    // 2. Vérification import.meta.env (Vite)
    if (!url || !key) {
        try {
            // @ts-ignore
            if (typeof import.meta !== 'undefined' && import.meta.env) {
                // @ts-ignore
                url = url || import.meta.env.VITE_SUPABASE_URL || import.meta.env.SUPABASE_URL;
                // @ts-ignore
                key = key || import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.SUPABASE_ANON_KEY;
            }
        } catch (e) {
            // Ignore errors if import.meta is not supported
        }
    }

    // 3. FALLBACK : Utilisation des constantes en dur si rien n'est trouvé
    if (!url && HARDCODED_URL) {
        console.log("⚠️ Utilisation de l'URL Supabase hardcodée");
        url = HARDCODED_URL;
    }
    if (!key && HARDCODED_KEY) {
        console.log("⚠️ Utilisation de la clé Supabase hardcodée");
        key = HARDCODED_KEY;
    }
    
    return { url, key };
}

const getClient = () => {
    if (clientInstance) return clientInstance;

    try {
        // 1. Try Environment Variables / Hardcoded Fallback
        const { url: envUrl, key: envKey } = getEnvConfig();
        if (envUrl && envKey) {
            console.log("✅ Client Supabase initialisé.");
            clientInstance = createClient(envUrl, envKey);
            return clientInstance;
        }

        // 2. Try LocalStorage (Manual Setup via UI)
        const configStr = localStorage.getItem(CONFIG_KEY);
        if (configStr) {
            const { url, key } = JSON.parse(configStr);
            if (url && key) {
                console.log("✅ Supabase configuré via LocalStorage.");
                clientInstance = createClient(url, key);
                return clientInstance;
            }
        }
    } catch (e) { 
        console.error("Erreur chargement config Supabase", e); 
    }

    // 3. Fallback to Mock
    console.warn("⚠️ Impossible de connecter Supabase. Mode Mock activé.");
    return mockSupabase;
};

// Export proxy to ensure we always get the latest client
export const supabase: any = new Proxy({}, {
    get: (target, prop) => getClient()[prop]
});

export const isConfigured = () => {
    // Check Env / Hardcoded
    const { url, key } = getEnvConfig();
    if (url && key) return true;

    // Check LocalStorage
    return !!localStorage.getItem(CONFIG_KEY);
};

export const configureSupabase = (url: string, key: string) => {
    if (url && key) {
        localStorage.setItem(CONFIG_KEY, JSON.stringify({ url, key }));
        clientInstance = null; // Reset instance to force recreate
        return true;
    }
    return false;
};

export const resetConfig = () => {
    localStorage.clear();
    window.location.reload();
};
