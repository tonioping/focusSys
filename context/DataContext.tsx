
import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, useMemo } from 'react';
import { db } from '../services/storage.ts';
import { supabase } from '../services/supabaseClient.ts';
import { Item, Project, ItemState, Link, PlanType, FREE_PROJECT_LIMIT, FREE_IDEA_LIMIT, FREE_PERSONAL_TASK_LIMIT, ItemType, ProjectType, ProjectStatus } from '../types.ts';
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
  plan: PlanType;
  setIsImmersive: (value: boolean) => void;
  setPlan: (plan: PlanType) => void;
  error: string | null;
  refreshData: () => Promise<void>;
  notify: (message: string, type?: ToastType) => void;
  addItem: (item: any) => Promise<void>;
  updateItem: (id: string, updates: Partial<Item>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  addProject: (project: Omit<Project, 'id' | 'createdAt'>) => Promise<void>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  addLink: (sourceId: string, targetId: string) => Promise<void>;
  deleteLink: (id: string) => Promise<void>;
  convertToProject: (itemId: string) => Promise<string | null>;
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
  const [plan, setPlanState] = useState<PlanType>(() => (localStorage.getItem('focus_user_plan') as PlanType) || 'FREE');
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

  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const [fetchedItems, fetchedProjects, fetchedLinks] = await Promise.all([
        db.getItems(), db.getProjects(), db.getLinks()
      ]);
      setItems(fetchedItems);
      setProjects(fetchedProjects);
      setLinks(fetchedLinks);
    } catch (err: any) {
      setError(err.message);
      setIsConnected(false);
      notify("Erreur de synchronisation", "error");
    } finally { setLoading(false); }
  }, [notify]);

  useEffect(() => {
    let profileSubscription: any;
    
    const setupAuth = async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            // Re-charger les données dès qu'on a un utilisateur confirmé
            refreshData();

            try {
                const { data } = await supabase.from('profiles').select('plan').eq('id', user.id).maybeSingle();
                if (data?.plan) {
                    setPlanState(data.plan as PlanType);
                    localStorage.setItem('focus_user_plan', data.plan);
                }
            } catch (err) { console.error("Plan sync error:", err); }

            profileSubscription = supabase
                .channel(`profile-${user.id}`)
                .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` }, (payload: any) => {
                    if (payload.new && payload.new.plan) {
                        setPlanState(payload.new.plan as PlanType);
                        localStorage.setItem('focus_user_plan', payload.new.plan);
                        if (payload.new.plan === 'PRO') notify("Votre compte est passé PRO !", "success");
                    }
                })
                .subscribe();
        } else {
            // Si pas d'utilisateur, on vide tout
            setItems([]);
            setProjects([]);
            setLinks([]);
            setPlanState('FREE');
        }
    };

    setupAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_IN') refreshData();
        if (event === 'SIGNED_OUT') {
            setItems([]);
            setProjects([]);
            setLinks([]);
            setPlanState('FREE');
        }
    });

    return () => { 
        if (profileSubscription) supabase.removeChannel(profileSubscription); 
        subscription.unsubscribe();
    };
  }, [notify, refreshData]);

  const setPlan = (newPlan: PlanType) => {
    setPlanState(newPlan);
    localStorage.setItem('focus_user_plan', newPlan);
  };

  const updateItem = useCallback(async (id: string, updates: Partial<Item>) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...updates, updatedAt: new Date().toISOString() } : i));
    try { await db.updateItem(id, updates); } catch (err: any) { refreshData(); notify("Erreur mise à jour", "error"); }
  }, [notify, refreshData]);

  const updateProject = useCallback(async (id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    try {
        await supabase.from('projects').update(updates).eq('id', id);
    } catch (err: any) { refreshData(); notify("Erreur mise à jour projet", "error"); }
  }, [notify, refreshData]);

  const startTimer = useCallback((itemId: string, currentSeconds: number) => {
      setActiveTimers(prev => ({ ...prev, [itemId]: { itemId, startTime: Date.now(), baseSeconds: currentSeconds } }));
  }, []);

  const stopTimer = useCallback(async (itemId: string, totalSeconds: number, pomodoros: number) => {
      setActiveTimers(prev => { const next = { ...prev }; delete next[itemId]; return next; });
      await updateItem(itemId, { focusTime: totalSeconds, pomodoroCount: pomodoros });
  }, [updateItem]);

  const addItem = useCallback(async (itemData: any) => {
    if (plan === 'FREE') {
        const isIdea = !itemData.projectId && itemData.type === ItemType.IDEA;
        const isPersonalTask = !itemData.projectId && itemData.type === ItemType.TASK;
        
        if (isIdea) {
            const currentIdeas = items.filter(i => !i.projectId && i.type === ItemType.IDEA).length;
            if (currentIdeas >= FREE_IDEA_LIMIT) {
                notify(`Limite de ${FREE_IDEA_LIMIT} idées atteinte. Passez PRO !`, "error");
                return;
            }
        }
        
        if (isPersonalTask) {
            const currentPersonal = items.filter(i => !i.projectId && i.type === ItemType.TASK).length;
            if (currentPersonal >= FREE_PERSONAL_TASK_LIMIT) {
                notify(`Limite de ${FREE_PERSONAL_TASK_LIMIT} tâches perso atteinte.`, "error");
                return;
            }
        }
    }

    try {
      const newItem = await db.createItem(itemData);
      setItems(prev => [newItem, ...prev]);
    } catch (err: any) { notify("Échec de la création", "error"); }
  }, [notify, items, plan]);

  const addProject = useCallback(async (projectData: Omit<Project, 'id' | 'createdAt'>) => {
    if (plan === 'FREE' && projects.length >= FREE_PROJECT_LIMIT) {
        notify("Limite du plan Free atteinte (1 projet).", "error");
        return;
    }
    try {
      const newProject = await db.createProject(projectData);
      setProjects(prev => [newProject, ...prev]);
      notify(`Projet ${newProject.name} initialisé`, "success");
    } catch (err: any) { notify("Erreur lors de la création", "error"); }
  }, [notify, plan, projects.length]);

  const deleteProject = useCallback(async (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    try { await db.deleteProject(id); notify("Projet supprimé", "info"); } catch (err: any) { refreshData(); notify("Erreur suppression", "error"); }
  }, [notify, refreshData]);

  const addLink = useCallback(async (sourceId: string, targetId: string) => {
    try {
      const newLink = await db.createLink(sourceId, targetId);
      setLinks(prev => [...prev, newLink]);
    } catch (err: any) { notify("Liaison impossible", "error"); }
  }, [notify]);

  const deleteLink = useCallback(async (id: string) => {
     setLinks(prev => prev.filter(l => l.id !== id));
     try { await db.deleteLink(id); } catch(err: any) { refreshData(); }
  }, [refreshData]);

  const convertToProject = useCallback(async (itemId: string) => {
    const rootItem = items.find(i => i.id === itemId);
    if (!rootItem) return null;

    if (plan === 'FREE' && projects.length >= FREE_PROJECT_LIMIT) {
        notify("Limite du plan Free atteinte (1 projet).", "error");
        return null;
    }

    try {
        // 1. Créer le projet
        const newProject = await db.createProject({
            name: rootItem.title || "Nouveau Projet",
            objective: "Projet créé depuis une idée libre",
            type: ProjectType.PERSONAL,
            status: ProjectStatus.ACTIVE
        });

        // 2. Trouver tous les items connectés (BFS)
        const connectedIds = new Set<string>();
        const queue = [itemId];
        connectedIds.add(itemId);

        while (queue.length > 0) {
            const currentId = queue.shift()!;
            // Trouver les liens où currentId est source ou cible
            const relatedLinks = links.filter(l => l.sourceId === currentId || l.targetId === currentId);
            for (const link of relatedLinks) {
                const otherId = link.sourceId === currentId ? link.targetId : link.sourceId;
                if (!connectedIds.has(otherId)) {
                    connectedIds.add(otherId);
                    queue.push(otherId);
                }
            }
        }

        // 3. Mettre à jour tous les items connectés
        const updatePromises = Array.from(connectedIds).map(id => 
            db.updateItem(id, { projectId: newProject.id })
        );
        await Promise.all(updatePromises);

        // 4. Rafraîchir l'état local
        setProjects(prev => [newProject, ...prev]);
        setItems(prev => prev.map(item => 
            connectedIds.has(item.id) ? { ...item, projectId: newProject.id } : item
        ));

        notify(`Projet "${newProject.name}" créé avec ${connectedIds.size} éléments`, "success");
        return newProject.id;
    } catch (err: any) {
        console.error(err);
        notify("Erreur lors de la conversion en projet", "error");
        return null;
    }
  }, [items, projects.length, plan, links, notify]);

  const contextValue = useMemo(() => ({
    items, projects, links, loading, isConnected, isImmersive, plan, setIsImmersive, setPlan, error, refreshData, notify,
    addItem, updateItem, deleteItem: async (id: string) => { setItems(prev => prev.filter(i => i.id !== id)); await db.deleteItem(id); },
    addProject, updateProject, deleteProject, addLink, deleteLink, convertToProject, activeTimers, startTimer, stopTimer
  }), [items, projects, links, loading, isConnected, isImmersive, plan, setIsImmersive, setPlan, error, refreshData, notify, addItem, updateItem, addProject, updateProject, deleteProject, addLink, deleteLink, convertToProject, activeTimers, startTimer, stopTimer]);

  return (
    <DataContext.Provider value={contextValue}>
      {children}
      <div className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:right-6 md:translate-x-0 z-[1000] pointer-events-none">
          <div className="flex flex-col items-center md:items-end pointer-events-auto">
              {toasts.map(toast => <Toast key={toast.id} {...toast} onClose={removeToast} />)}
          </div>
      </div>
    </DataContext.Provider>
  );
};
