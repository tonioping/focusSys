
import React, { useEffect, useState } from 'react';
import { db } from '../services/storage';
import { Item, ItemState, ItemType, MAX_IN_PROGRESS, Project } from '../types';
import ItemCard from '../components/ItemCard';
import { IconAlertTriangle, IconLayout, IconSparkles } from '../components/ui/Icons';

interface TodayViewProps {
    onSelectProject: (id: string) => void;
}

const TodayView: React.FC<TodayViewProps> = ({ onSelectProject }) => {
  const [items, setItems] = useState<Item[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [fetchedItems, fetchedProjects] = await Promise.all([
        db.getItems(),
        db.getProjects()
      ]);
      setItems(fetchedItems);
      setProjects(fetchedProjects);
    } catch (err: any) {
      console.error("Fetch Data Error:", err);
      // On affiche l'erreur réelle pour le débogage
      setError(err.message || "Erreur de connexion à Supabase");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStateUpdate = async (id: string, newState: ItemState) => {
    try {
      setError(null);
      await db.updateItem(id, { state: newState });
      await fetchData();
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(null), 5000);
    }
  };
  
  const handleDetailUpdate = async (id: string, details: Partial<Item>) => {
      try {
        await db.updateItem(id, details);
        await fetchData();
      } catch (err: any) {
        setError("Mise à jour échouée: " + err.message);
      }
  };

  const handleDeleteItem = async (id: string) => {
      try {
          await db.deleteItem(id);
          // Optimistic UI update for smoother feel
          setItems(prev => prev.filter(i => i.id !== id));
      } catch (err: any) {
          setError("Suppression échouée: " + err.message);
          // Re-fetch to ensure sync in case of error
          await fetchData();
      }
  };

  const getProjectProgress = (projectId: string) => {
    const projectItems = items.filter(i => i.projectId === projectId && i.type !== ItemType.MINDMAP_NODE);
    if (projectItems.length === 0) return 0;
    const doneItems = projectItems.filter(i => i.state === ItemState.DONE);
    return Math.round((doneItems.length / projectItems.length) * 100);
  };

  // Filtrage : On ne montre pas les nœuds de MindMap dans la liste "Focus"
  const inProgressItems = items.filter(i => i.state === ItemState.IN_PROGRESS && i.type !== ItemType.MINDMAP_NODE);

  const getProjectName = (id: string | null) => {
      if (!id) return "Idées de génie";
      return projects.find(p => p.id === id)?.name || "Projet inconnu";
  }

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96 text-slate-500">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="font-mono text-[10px] uppercase tracking-widest animate-pulse">Synchronisation...</p>
    </div>
  );

  return (
    <div className="space-y-10 animate-fade-in pb-12">
        <header className="relative py-6">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight transition-colors">
                Mode <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Focus</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg font-light max-w-lg transition-colors">
                Votre espace de travail haute performance.
            </p>
        </header>

        {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-200 p-4 rounded-xl flex items-center justify-between backdrop-blur-md animate-slide-up shadow-lg">
                <div className="flex items-center space-x-3">
                    <IconAlertTriangle className="w-6 h-6 text-red-500" />
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-red-500">Erreur Système</p>
                        <p className="text-sm opacity-80">{error}</p>
                    </div>
                </div>
                <button 
                    onClick={fetchData}
                    className="text-[10px] font-bold bg-white/5 hover:bg-white/10 px-3 py-2 rounded-lg transition-colors border border-white/5"
                >
                    RÉESSAYER
                </button>
            </div>
        )}

        <section className="relative">
            <div className="flex items-end justify-between mb-6">
                <h3 className="text-sm font-bold text-slate-400 dark:text-slate-300 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                    En Cours
                </h3>
                <div className="text-right">
                    <span className="text-2xl font-mono font-bold text-slate-700 dark:text-white">{inProgressItems.length}</span>
                    <span className="text-slate-400 dark:text-slate-500 font-mono text-sm">/{MAX_IN_PROGRESS}</span>
                </div>
            </div>

            <div className="h-2 flex gap-1 mb-8">
                {[...Array(MAX_IN_PROGRESS)].map((_, i) => (
                    <div 
                        key={i} 
                        className={`flex-1 rounded-full transition-all duration-700 ${
                            i < inProgressItems.length 
                            ? 'bg-gradient-to-r from-primary to-secondary shadow-[0_0_15px_rgba(139,92,246,0.3)]'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                    />
                ))}
            </div>

            {inProgressItems.length === 0 ? (
                <div className="glass-panel bg-white/50 dark:bg-slate-900/50 rounded-2xl p-16 text-center border-dashed border border-slate-300 dark:border-white/10 group hover:border-primary/30 transition-all">
                    <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-full mx-auto flex items-center justify-center mb-6 shadow-inner group-hover:scale-110 transition-transform">
                        <span className="text-4xl">🧘</span>
                    </div>
                    <p className="text-slate-800 dark:text-white font-bold text-xl mb-2">Zone de Calme</p>
                    <p className="text-slate-500 text-sm max-w-xs mx-auto">Votre liste "En Cours" est vide. Sélectionnez une mission pour démarrer.</p>
                </div>
            ) : (
                <div className="grid gap-6">
                    {inProgressItems.map(item => (
                        <ItemCard 
                            key={item.id} 
                            item={item} 
                            projectName={getProjectName(item.projectId)} 
                            onUpdateState={handleStateUpdate}
                            onUpdateDetails={handleDetailUpdate}
                            onDelete={handleDeleteItem}
                        />
                    ))}
                </div>
            )}
        </section>

        <section className="animate-slide-up">
            <div className="flex items-center gap-3 mb-6">
                <IconLayout className="w-5 h-5 text-primary" />
                <h3 className="text-sm font-bold text-slate-700 dark:text-white uppercase tracking-widest">
                    Missions Actives
                </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {projects.map((project) => {
                    const progress = getProjectProgress(project.id);
                    return (
                        <div 
                            key={project.id}
                            onClick={() => onSelectProject(project.id)}
                            className="glass-panel bg-white/80 dark:bg-slate-900/40 hover:bg-white dark:hover:bg-slate-800/40 border border-slate-200 dark:border-white/5 p-6 rounded-2xl cursor-pointer transition-all hover:-translate-y-1 active:scale-95 group shadow-sm dark:shadow-none"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h4 className="font-bold text-slate-700 dark:text-slate-200 group-hover:text-primary dark:group-hover:text-white transition-colors">{project.name}</h4>
                                <span className="text-xs font-mono text-primary">{progress}%</span>
                            </div>
                            
                            <div className="w-full bg-slate-200 dark:bg-slate-900 h-1 rounded-full overflow-hidden mb-4">
                                <div 
                                    className="h-full bg-primary transition-all duration-1000" 
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                            
                            <div className="flex items-center justify-between">
                                <span className="text-[8px] text-slate-500 font-mono uppercase tracking-widest px-2 py-1 bg-slate-100 dark:bg-white/5 rounded">{project.type}</span>
                                <IconSparkles className="w-3 h-3 text-slate-400 dark:text-slate-700 group-hover:text-primary transition-colors" />
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    </div>
  );
};

export default TodayView;
