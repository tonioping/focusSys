
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useMemo, useRef } from 'react';
import { db } from '../services/storage.ts';
import { Item, Project, ItemState, Link } from '../types.ts';
import Toast, { ToastType } from '../components/Toast.tsx';

interface ToastMessage {
    id: string;
    message: string;
    type: ToastType;
}

interface ActiveTimer {
    itemId: string;
    startTime: number; 
    baseSeconds: number;
}

interface DataContextType {
  items: Item[];
  projects: Project[];
  links: Link[];
  loading: boolean;
  isConnected: boolean;
  isImmersive: boolean;
  isPremium: boolean; // Ajout Pro
  setIsImmersive: (value: boolean) => void;
  setPremium: (value: boolean) => void; // Ajout Pro
  error: string | null;
  refreshData: () => Promise<void>;
  notify: (message: string, type?: ToastType) => void;
  addItem: (item: any) => Promise<void>;
  updateItem: (id: string, updates: Partial<Item>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addLink: (sourceId: string, targetId: string) => Promise<void>;
  deleteLink: (id: string) => Promise<void>;
  activeTimers: Record<string, ActiveTimer>;
  startTimer: (itemId: string, currentSeconds: number) => void;
  stopTimer: (itemId: string, totalSeconds: number, pomodoros: number) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within a DataProvider');
  return context;
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<Item[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(true);
  const [isImmersive, setIsImmersive] = useState(false);
  const [isPremium, setIsPremium] = useState(false); // État Premium initial
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  const [activeTimers, setActiveTimers] = useState<Record<string, ActiveTimer>>({});

  const notify = useCallback((message: string, type: ToastType = 'info') => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
      setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  useEffect(() => {
    const savedTimers = localStorage.getItem('focus_active_timers');
    const savedPremium = localStorage.getItem('focus_premium_status');
    if (savedTimers) try { setActiveTimers(JSON.parse(savedTimers)); } catch (e) {}
    if (savedPremium === 'true') setIsPremium(true);
  }, []);

  const setPremium = (val: boolean) => {
      setIsPremium(val);
      localStorage.setItem('focus_premium_status', val.toString());
      if (val) notify("Félicitations ! Votre compte Maker Pro est actif.", "success");
  };

  const refreshData = useCallback(async () => {
    try {
      const [fetchedItems, fetchedProjects, fetchedLinks] = await Promise.all([
        db.getItems(),
        db.getProjects(),
        db.getLinks()
      ]);
      setItems(fetchedItems);
      setProjects(fetchedProjects);
      setLinks(fetchedLinks);
      setError(null);
    } catch (err: any) {
      setError(err.message);
      setIsConnected(false);
      notify("Erreur de synchronisation", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshData();
    const handleOnline = () => { setIsConnected(true); notify("Système en ligne", "success"); };
    const handleOffline = () => { setIsConnected(false); notify("Mode hors-ligne", "info"); };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, [refreshData, notify]);

  const updateItem = useCallback(async (id: string, updates: Partial<Item>) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...updates, updatedAt: new Date().toISOString() } : i));
    try {
      await db.updateItem(id, updates);
    } catch (err: any) {
      refreshData();
      notify("Échec de la mise à jour", "error");
    }
  }, [notify, refreshData]);

  const startTimer = useCallback((itemId: string, currentSeconds: number) => {
      setActiveTimers(prev => ({
          ...prev,
          [itemId]: { itemId, startTime: Date.now(), baseSeconds: currentSeconds }
      }));
  }, []);

  const stopTimer = useCallback(async (itemId: string, totalSeconds: number, pomodoros: number) => {
      setActiveTimers(prev => {
          const next = { ...prev };
          delete next[itemId];
          return next;
      });
      await updateItem(itemId, { focusTime: totalSeconds, pomodoroCount: pomodoros });
  }, [updateItem]);

  const addItem = useCallback(async (itemData: any) => {
    const tempId = `temp-${Date.now()}`;
    const optimisticItem: Item = {
      ...itemData,
      id: tempId,
      state: itemData.state || ItemState.BACKLOG,
      priority: itemData.priority || 'MEDIUM',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setItems(prev => [optimisticItem, ...prev]);
    try {
      const newItem = await db.createItem(itemData);
      setItems(prev => prev.map(i => i.id === tempId ? newItem : i));
    } catch (err: any) {
      setItems(prev => prev.filter(i => i.id !== tempId));
      notify("Échec de la création", "error");
    }
  }, [notify]);

  const deleteItem = useCallback(async (id: string) => {
    setItems(prev => prev.filter(i => i.id !== id));
    setActiveTimers(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
    });
    try {
      await db.deleteItem(id);
    } catch (err: any) {
      refreshData();
      notify("Suppression impossible", "error");
    }
  }, [notify, refreshData]);

  const addProject = useCallback(async (projectData: Omit<Project, 'id' | 'createdAt'>) => {
    try {
      const newProject = await db.createProject(projectData);
      setProjects(prev => [newProject, ...prev]);
      notify(`Projet ${newProject.name} initialisé`, "success");
    } catch (err: any) {
      notify("Erreur lors de la création", "error");
    }
  }, [notify]);

  const deleteProject = useCallback(async (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    setItems(prev => prev.filter(i => i.projectId !== id));
    try {
      await db.deleteProject(id);
      notify("Projet supprimé", "info");
    } catch (err: any) {
      refreshData();
      notify("Échec de la suppression", "error");
    }
  }, [notify, refreshData]);

  const addLink = useCallback(async (sourceId: string, targetId: string) => {
    try {
      const newLink = await db.createLink(sourceId, targetId);
      setLinks(prev => [...prev, newLink]);
    } catch (err: any) {
      notify("Liaison impossible", "error");
    }
  }, [notify]);

  const deleteLink = useCallback(async (id: string) => {
     setLinks(prev => prev.filter(l => l.id !== id));
     try {
       await db.deleteLink(id);
     } catch(err: any) {
       refreshData();
       notify("Erreur de suppression du lien", "error");
     }
  }, [notify, refreshData]);

  const contextValue = useMemo(() => ({
    items, projects, links, loading, isConnected, isImmersive, isPremium, setIsImmersive, setPremium, error, refreshData, notify,
    addItem, updateItem, deleteItem,
    addProject, deleteProject,
    addLink, deleteLink,
    activeTimers, startTimer, stopTimer
  }), [items, projects, links, loading, isConnected, isImmersive, isPremium, setIsImmersive, setPremium, error, refreshData, notify, addItem, updateItem, deleteItem, addProject, deleteProject, addLink, deleteLink, activeTimers, startTimer, stopTimer]);

  return (
    <DataContext.Provider value={contextValue}>
      {children}
      <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:right-6 md:translate-x-0 z-[1000] pointer-events-none">
          <div className="flex flex-col items-center md:items-end pointer-events-auto">
              {toasts.map(toast => (
                  <Toast key={toast.id} {...toast} onClose={removeToast} />
              ))}
          </div>
      </div>
    </DataContext.Provider>
  );
};
