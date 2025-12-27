
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.1';

const STORAGE_KEY_PREFIX = 'focus_local_db_';
const CONFIG_KEY = STORAGE_KEY_PREFIX + 'config';

// --- CONFIGURATION EN DUR (FALLBACK) ---
const HARDCODED_URL = "https://qoxktlnpwywgxsaetjqx.supabase.co";
const HARDCODED_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFveGt0bG5wd3l3Z3hzYWV0anF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0Mjc0NTMsImV4cCI6MjA4MjAwMzQ1M30.r7VrYFA0tbjPSLfdvsPUGGq6yCRC1zxxXmnb4W4pGYA";

// --- MOCK IMPLEMENTATION ---
const getLocalData = (table: string) => {
    try {
        const data = localStorage.getItem(STORAGE_KEY_PREFIX + table);
        const parsed = data ? JSON.parse(data) : [];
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
        signInWithPassword: async () => ({ data: { user: null, session: null }, error: new Error("Mode Mock : Connectez Supabase.") }),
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
    }),
    functions: {
        invoke: async () => ({ data: null, error: new Error("Mode Mock : Les fonctions Edge ne sont pas disponibles sans connexion réelle.") })
    }
};

let clientInstance: any = null;

const getEnvConfig = () => {
    let url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    let key = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
    if (!url && HARDCODED_URL) url = HARDCODED_URL;
    if (!key && HARDCODED_KEY) key = HARDCODED_KEY;
    return { url, key };
}

const getClient = () => {
    if (clientInstance) return clientInstance;
    try {
        const { url: envUrl, key: envKey } = getEnvConfig();
        if (envUrl && envKey) {
            clientInstance = createClient(envUrl, envKey);
            return clientInstance;
        }
        const configStr = localStorage.getItem(CONFIG_KEY);
        if (configStr) {
            const { url, key } = JSON.parse(configStr);
            clientInstance = createClient(url, key);
            return clientInstance;
        }
    } catch (e) {}
    return mockSupabase;
};

export const supabase: any = new Proxy({}, {
    get: (target, prop) => getClient()[prop]
});

export const isConfigured = () => {
    const { url, key } = getEnvConfig();
    return (url && key) || !!localStorage.getItem(CONFIG_KEY);
};

export const configureSupabase = (url: string, key: string) => {
    if (url && key) {
        localStorage.setItem(CONFIG_KEY, JSON.stringify({ url, key }));
        clientInstance = null;
        return true;
    }
    return false;
};

export const resetConfig = () => {
    localStorage.clear();
    window.location.reload();
};
