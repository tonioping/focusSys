
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.1';

const STORAGE_KEY_PREFIX = 'focus_local_db_';
const CONFIG_KEY = STORAGE_KEY_PREFIX + 'config';

// --- MOCK IMPLEMENTATION ---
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
        getSession: async () => ({ data: { session: { user: { email: 'dev@focus.sys', id: 'dev-123' } } }, error: null }),
        getUser: async () => ({ data: { user: { email: 'dev@focus.sys', id: 'dev-123' } }, error: null }),
        signInWithPassword: async () => ({ data: { user: {}, session: {} }, error: null }),
        signUp: async () => ({ data: { user: {} }, error: null }),
        signOut: async () => { localStorage.clear(); window.location.reload(); return { error: null }; },
        onAuthStateChange: (cb: any) => { cb('SIGNED_IN', { user: { email: 'dev@focus.sys' } }); return { data: { subscription: { unsubscribe: () => {} } } }; }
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

// --- CLIENT EXPORT ---
let clientInstance: any = null;

const getClient = () => {
    if (clientInstance) return clientInstance;
    try {
        const configStr = localStorage.getItem(CONFIG_KEY);
        if (configStr) {
            const { url, key } = JSON.parse(configStr);
            if (url && key) {
                clientInstance = createClient(url, key);
                return clientInstance;
            }
        }
    } catch (e) { console.error("Config load error", e); }
    return mockSupabase;
};

// Export proxy to ensure we always get the latest client
export const supabase: any = new Proxy({}, {
    get: (target, prop) => getClient()[prop]
});

export const isConfigured = () => !!localStorage.getItem(CONFIG_KEY);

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
