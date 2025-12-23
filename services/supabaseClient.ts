
// Mock Supabase Client pour développement local
const STORAGE_KEY_PREFIX = 'focus_local_db_';

const getLocalData = (table: string) => {
    const data = localStorage.getItem(STORAGE_KEY_PREFIX + table);
    const parsed = data ? JSON.parse(data) : [];
    
    // Auto-Seed pour ne pas avoir une application vide au premier lancement
    if (parsed.length === 0) {
        if (table === 'projects') {
            const seed = [{
                id: 'p1',
                name: 'Projet Démo Focus',
                objective: 'Explorer les fonctionnalités de l\'application Focus.',
                type: 'PROFESSIONAL',
                status: 'ACTIVE',
                createdAt: new Date().toISOString()
            }];
            localStorage.setItem(STORAGE_KEY_PREFIX + table, JSON.stringify(seed));
            return seed;
        }
        if (table === 'items') {
            const seed = [
                { id: 'i1', title: 'Ma première tâche', description: 'Ceci est une tâche locale', type: 'TASK', state: 'BACKLOG', projectId: 'p1', priority: 'HIGH', position: { x: 1950, y: 1900 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
                { id: 'i2', title: 'Une idée géniale', description: 'À explorer plus tard', type: 'IDEA', state: 'BACKLOG', projectId: null, priority: 'MEDIUM', position: { x: 2100, y: 2050 }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
            ];
            localStorage.setItem(STORAGE_KEY_PREFIX + table, JSON.stringify(seed));
            return seed;
        }
    }
    return parsed;
};

const setLocalData = (table: string, data: any) => {
    localStorage.setItem(STORAGE_KEY_PREFIX + table, JSON.stringify(data));
};

const createMockBuilder = (table: string, currentData: any[]) => {
    const builder: any = {
        _data: [...currentData],
        error: null,
        
        select: (cols: string) => builder,
        
        eq: (col: string, val: any) => {
            builder._data = builder._data.filter((i: any) => i[col] === val);
            return builder;
        },
        
        is: (col: string, val: any) => {
            builder._data = builder._data.filter((i: any) => i[col] === val);
            return builder;
        },
        
        order: (col: string, { ascending = false } = {}) => {
            builder._data.sort((a: any, b: any) => {
                const valA = a[col];
                const valB = b[col];
                if (ascending) return valA > valB ? 1 : -1;
                return valA < valB ? 1 : -1;
            });
            return builder;
        },
        
        single: () => {
            return Promise.resolve({ data: builder._data[0] || null, error: null });
        },

        // Permet l'usage de await direct sur le builder pour récupérer data
        then: (resolve: any) => {
            resolve({ data: builder._data, error: null });
        }
    };
    return builder;
};

export const supabase: any = {
  auth: {
    getSession: async () => ({
        data: { session: { user: { email: 'local-architect@focus.sys', id: 'local-user-123' } } },
        error: null
    }),
    getUser: async () => ({
        data: { user: { email: 'local-architect@focus.sys', id: 'local-user-123' } },
        error: null
    }),
    signOut: async () => {
        localStorage.clear();
        window.location.reload();
        return { error: null };
    },
    onAuthStateChange: (callback: any) => {
        callback('SIGNED_IN', { user: { email: 'local-architect@focus.sys' } });
        return { data: { subscription: { unsubscribe: () => {} } } };
    }
  },

  from: (table: string) => ({
    select: (cols: string = '*') => createMockBuilder(table, getLocalData(table)),
    
    insert: (payload: any[]) => ({
      select: () => ({
        single: async () => {
          const data = getLocalData(table);
          const newItems = payload.map(item => ({
            ...item,
            id: Math.random().toString(36).substr(2, 9),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }));
          setLocalData(table, [...data, ...newItems]);
          return { data: newItems[0], error: null };
        }
      })
    }),

    update: (updates: any) => ({
      eq: (col: string, val: any) => ({
        select: () => ({
          single: async () => {
            const data = getLocalData(table);
            let updatedItem = null;
            const newData = data.map((item: any) => {
              if (item[col] === val) {
                updatedItem = { ...item, ...updates, updatedAt: new Date().toISOString() };
                return updatedItem;
              }
              return item;
            });
            setLocalData(table, newData);
            return { data: updatedItem, error: null };
          }
        })
      })
    }),

    delete: () => ({
      eq: (col: string, val: any) => {
        const data = getLocalData(table);
        const newData = data.filter((item: any) => item[col] !== val);
        setLocalData(table, newData);
        return { error: null };
      }
    })
  })
};

export const isConfigured = () => true;
export const configureSupabase = (url: string, key: string) => true;
export const resetConfig = () => {
    localStorage.clear();
    window.location.reload();
};
