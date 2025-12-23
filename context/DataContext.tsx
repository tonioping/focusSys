
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { db } from '../services/storage.ts';
import { Item, Project, ItemState, Link } from '../types.ts';
import Toast, { ToastType } from '../components/Toast.tsx';

interface ToastMessage {
    id: string;
    message: string;
    type: ToastType;
}

interface DataContextType {
  items: Item[];
  projects: Project[];
  links: Link[];
  loading: boolean;
  isConnected: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  notify: (message: string, type?: ToastType) => void;
  
  // Optimistic Actions
  addItem: (item: any) => Promise<void>;
  updateItem: (id: string, updates: Partial<Item>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  
  addLink: (sourceId: string, targetId: string) => Promise<void>;
  deleteLink: (id: string) => Promise<void>;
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
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((message: string, type: ToastType = 'info') => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id: string) => {
      setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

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
      setIsConnected(true);
    } catch (err: any) {
      console.error("Fetch Error:", err);
      setError(err.message);
      setIsConnected(false);
      notify("Synchronisation impossible", "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    refreshData();
    
    // Connectivity monitoring
    const handleOnline = () => { setIsConnected(true); notify("Système reconnecté", "success"); };
    const handleOffline = () => { setIsConnected(false); notify("Mode hors-ligne", "info"); };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, [refreshData, notify]);

  const addItem = async (itemData: any) => {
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
  };

  const updateItem = async (id: string, updates: Partial<Item>) => {
    const previousItems = [...items];
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...updates, updatedAt: new Date().toISOString() } : i));

    try {
      await db.updateItem(id, updates);
    } catch (err: any) {
      setItems(previousItems);
      notify("Échec de la mise à jour", "error");
    }
  };

  const deleteItem = async (id: string) => {
    const previousItems = [...items];
    setItems(prev => prev.filter(i => i.id !== id));

    try {
      await db.deleteItem(id);
    } catch (err: any) {
      setItems(previousItems);
      notify("Suppression impossible", "error");
    }
  };

  const addProject = async (projectData: Omit<Project, 'id' | 'createdAt'>) => {
    try {
      const newProject = await db.createProject(projectData);
      setProjects(prev => [newProject, ...prev]);
      notify(`Projet ${newProject.name} initialisé`, "success");
    } catch (err: any) {
      notify("Erreur lors de la création du projet", "error");
    }
  };

  const deleteProject = async (id: string) => {
    const previousProjects = [...projects];
    const previousItems = [...items];
    setProjects(prev => prev.filter(p => p.id !== id));
    setItems(prev => prev.filter(i => i.projectId !== id));

    try {
      await db.deleteProject(id);
      notify("Projet archivé et supprimé", "info");
    } catch (err: any) {
      setProjects(previousProjects);
      setItems(previousItems);
      notify("Échec de la suppression", "error");
    }
  };

  const addLink = async (sourceId: string, targetId: string) => {
    try {
      const newLink = await db.createLink(sourceId, targetId);
      setLinks(prev => [...prev, newLink]);
    } catch (err: any) {
      notify("Erreur de liaison", "error");
    }
  };

  const deleteLink = async (id: string) => {
     setLinks(prev => prev.filter(l => l.id !== id));
     try {
       await db.deleteLink(id);
     } catch(err: any) {
       notify("Impossible de supprimer le lien", "error");
     }
  };

  return (
    <DataContext.Provider value={{
      items, projects, links, loading, isConnected, error, refreshData, notify,
      addItem, updateItem, deleteItem,
      addProject, deleteProject,
      addLink, deleteLink
    }}>
      {children}
      
      {/* Toast Portal */}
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
