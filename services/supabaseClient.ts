
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.1';

const STORAGE_KEY_PREFIX = 'focus_local_db_';
const CONFIG_KEY = STORAGE_KEY_PREFIX + 'config';

// --- CONFIGURATION ---
const HARDCODED_URL = "https://qoxktlnpwywgxsaetjqx.supabase.co";
const HARDCODED_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFveGt0bG5wd3l3Z3hzYWV0anF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY0Mjc0NTMsImV4cCI6MjA4MjAwMzQ1M30.r7VrYFA0tbjPSLfdvsPUGGq6yCRC1zxxXmnb4W4pGYA";

// --- MOCK IMPLEMENTATION ---
export const getLocalData = (table: string) => {
    try {
        const data = localStorage.getItem(STORAGE_KEY_PREFIX + table);
        return data ? JSON.parse(data) : [];
    } catch (e) { return []; }
};

const setLocalData = (table: string, data: any) => localStorage.setItem(STORAGE_KEY_PREFIX + table, JSON.stringify(data));

const createMockBuilder = (table: string, currentData: any[]) => {
    const builder: any = {
        _data: [...currentData],
        _isSingle: false,
        select: () => builder,
        eq: (col: string, val: any) => { 
            builder._data = builder._data.filter((i: any) => i[col] === val); 
            return builder; 
        },
        is: (col: string, val: any) => { 
            if (val === null) builder._data = builder._data.filter((i: any) => !i[col]);
            else builder._data = builder._data.filter((i: any) => i[col] === val);
            return builder; 
        },
        order: (col: string, { ascending = false } = {}) => {
            builder._data.sort((a: any, b: any) => (ascending ? (a[col] > b[col] ? 1 : -1) : (a[col] < b[col] ? 1 : -1)));
            return builder;
        },
        single: () => { builder._isSingle = true; return builder; },
        then: (onSuccess: any) => {
            const result = builder._isSingle ? builder._data[0] || null : builder._data;
            return Promise.resolve(onSuccess({ data: result, error: null }));
        }
    };
    return builder;
};

const mockSupabase: any = {
    auth: {
        getSession: async () => ({ data: { session: JSON.parse(localStorage.getItem(STORAGE_KEY_PREFIX + 'mock_user') || 'null') }, error: null }),
        getUser: async () => ({ data: { user: JSON.parse(localStorage.getItem(STORAGE_KEY_PREFIX + 'mock_user') || 'null') }, error: null }),
        signInWithPassword: async ({ email }: any) => {
            const user = { id: 'mock_' + btoa(email), email };
            localStorage.setItem(STORAGE_KEY_PREFIX + 'mock_user', JSON.stringify(user));
            return { data: { user, session: { user } }, error: null };
        },
        signOut: async () => { localStorage.removeItem(STORAGE_KEY_PREFIX + 'mock_user'); return { error: null }; },
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
    },
    from: (table: string) => ({
        select: () => createMockBuilder(table, getLocalData(table)),
        insert: (payload: any[]) => ({
            select: () => ({
                single: async () => {
                    const currentData = getLocalData(table);
                    const newItem = { ...payload[0], id: 'local_' + Date.now(), createdAt: new Date().toISOString() };
                    setLocalData(table, [...currentData, newItem]);
                    return { data: newItem, error: null };
                }
            })
        }),
        update: (updates: any) => ({ eq: (c1: any, v1: any) => ({ eq: (c2: any, v2: any) => ({
            select: () => ({ single: async () => {
                const data = getLocalData(table).map((i: any) => (i[c1] === v1 && i[c2] === v2) ? { ...i, ...updates } : i);
                setLocalData(table, data);
                return { data: updates, error: null };
            }})
        })})}),
        delete: () => ({ eq: (c1: any, v1: any) => ({ eq: (c2: any, v2: any) => {
            const data = getLocalData(table).filter((i: any) => !(i[c1] === v1 && i[c2] === v2));
            setLocalData(table, data);
            return { error: null };
        }})})
    })
};

const getEnvConfig = () => {
    const configStr = localStorage.getItem(CONFIG_KEY);
    if (configStr) return JSON.parse(configStr);
    return { url: HARDCODED_URL, key: HARDCODED_KEY };
};

const { url, key } = getEnvConfig();
export const supabase = (url && key) ? createClient(url, key) : mockSupabase;

export const isConfigured = () => !!(url && key);

export const clearAllAuth = async () => {
    console.warn("🚀 Initiating Full Auth Nuke...");
    try {
        // Nettoyage agressif du LocalStorage pour toutes les clés Supabase
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k && (k.startsWith('sb-') || k.includes('supabase.auth'))) {
                localStorage.removeItem(k);
                i--; // Réajustement de l'index suite à suppression
            }
        }
        // Tentative de déconnexion propre au cas où le serveur répondrait quand même
        await supabase.auth.signOut().catch(() => {});
    } catch (e) {
        console.error("Nuke failed:", e);
    }
};

export const configureSupabase = (url: string, key: string): boolean => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify({ url, key }));
    window.location.reload();
    return true;
};

export const resetConfig = () => {
    localStorage.removeItem(CONFIG_KEY);
    localStorage.removeItem(STORAGE_KEY_PREFIX + 'mock_user');
    window.location.reload();
};
