import React, { useEffect, useState } from 'react';
import { db } from '../services/storage';
import { Item, ItemState, MAX_IN_PROGRESS, Project } from '../types';
import ItemCard from '../components/ItemCard';
import { IconAlertTriangle, IconLayout } from '../components/ui/Icons';

interface TodayViewProps {
    onSelectProject: (id: string) => void;
}

const TodayView: React.FC<TodayViewProps> = ({ onSelectProject }) => {
  const [items, setItems] = useState<Item[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchData = () => {
    setItems(db.getItems());
    setProjects(db.getProjects());
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStateUpdate = (id: string, newState: ItemState) => {
    try {
      setError(null);
      db.updateItem(id, { state: newState });
      fetchData();
    } catch (err: any) {
      setError(err.message);
      setTimeout(() => setError(null), 4000);
    }
  };
  
  const handleDetailUpdate = (id: string, details: Partial<Item>) => {
      db.updateItem(id, details);
      fetchData();
  };

  const getProjectProgress = (projectId: string) => {
    const projectItems = items.filter(i => i.projectId === projectId);
    if (projectItems.length === 0) return 0;
    const doneItems = projectItems.filter(i => i.state === ItemState.DONE);
    return Math.round((doneItems.length / projectItems.length) * 100);
  };

  const inProgressItems = items.filter(i => i.state === ItemState.IN_PROGRESS);
  const today = new Date();
  today.setHours(0,0,0,0);
  const dueItems = items.filter(i => i.dueDate && i.dueDate >= today.getTime() && i.dueDate < today.getTime() + 86400000 && i.state !== ItemState.DONE && i.state !== ItemState.IN_PROGRESS);

  const getProjectName = (id: string | null) => {
      if (!id) return "Idées de génie";
      return projects.find(p => p.id === id)?.name;
  }
  
  // Progress Calculation for Visual Bar
  const focusPercentage = (inProgressItems.length / MAX_IN_PROGRESS) * 100;

  return (
    <div className="space-y-10 animate-fade-in pb-12">
        {/* Hero Header */}
        <header className="relative py-6">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tight">
                Mode <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary animate-pulse-slow">Focus</span>
            </h2>
            <p className="text-slate-400 text-lg font-light max-w-lg">
                Concentrez-vous sur l'essentiel. Ne laissez pas le bruit vous distraire.
            </p>
        </header>

        {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-xl flex items-center space-x-3 backdrop-blur-md animate-slide-up">
                <IconAlertTriangle className="w-6 h-6 text-red-500" />
                <span className="font-medium">{error}</span>
            </div>
        )}

        {/* HUD - Active Tasks */}
        <section className="relative">
             {/* Decorative Background for Section */}
            <div className="absolute -inset-4 bg-slate-800/20 rounded-2xl blur-xl -z-10"></div>
            
            <div className="flex items-end justify-between mb-6">
                <div>
                    <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        En Cours
                    </h3>
                </div>
                <div className="text-right">
                    <span className="text-2xl font-mono font-bold text-white">{inProgressItems.length}</span>
                    <span className="text-slate-500 font-mono text-sm">/{MAX_IN_PROGRESS}</span>
                </div>
            </div>

            {/* Segmented Progress Bar */}
            <div className="h-3 flex gap-1 mb-8">
                {[...Array(MAX_IN_PROGRESS)].map((_, i) => (
                    <div 
                        key={i} 
                        className={`flex-1 rounded-sm transition-all duration-500 border border-white/5 ${
                            i < inProgressItems.length 
                            ? (inProgressItems.length === MAX_IN_PROGRESS ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-primary shadow-[0_0_10px_rgba(139,92,246,0.5)]')
                            : 'bg-slate-800'
                        }`}
                    />
                ))}
            </div>

            {inProgressItems.length === 0 ? (
                <div className="glass-panel rounded-xl p-10 text-center border-dashed border-2 border-slate-700">
                    <div className="w-16 h-16 bg-slate-800 rounded-full mx-auto flex items-center justify-center mb-4">
                        <span className="text-3xl">🧘</span>
                    </div>
                    <p className="text-slate-300 font-medium text-lg">Zone de calme</p>
                    <p className="text-slate-500 text-sm mt-1">Sélectionnez une tâche pour entrer dans le flux.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {inProgressItems.map(item => (
                        <ItemCard 
                            key={item.id} 
                            item={item} 
                            projectName={getProjectName(item.projectId)} 
                            onUpdateState={handleStateUpdate}
                            onUpdateDetails={handleDetailUpdate}
                        />
                    ))}
                </div>
            )}
        </section>

        {/* --- Active Projects Section --- */}
        <section className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-2">
                <IconLayout className="w-4 h-4 text-slate-400" />
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                    Missions
                </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {projects.map((project, idx) => {
                    const progress = getProjectProgress(project.id);
                    return (
                        <div 
                            key={project.id}
                            onClick={() => onSelectProject(project.id)}
                            className="group bg-slate-900/50 hover:bg-slate-800/80 border border-white/5 hover:border-white/10 p-4 rounded-xl cursor-pointer transition-all hover:-translate-y-1"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <h4 className="font-bold text-slate-200 group-hover:text-white truncate pr-2">{project.name}</h4>
                                <span className="text-xs font-mono text-slate-500">{progress}%</span>
                            </div>
                            
                            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mb-3">
                                <div 
                                    className="h-full bg-gradient-to-r from-secondary to-primary" 
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                            
                            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">{project.type}</p>
                        </div>
                    );
                })}
            </div>
        </section>

        {dueItems.length > 0 && (
            <section className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 border-b border-white/5 pb-2">
                    Date limite : Aujourd'hui
                </h3>
                 <div className="grid gap-4">
                    {dueItems.map(item => (
                        <ItemCard 
                            key={item.id} 
                            item={item} 
                            projectName={getProjectName(item.projectId)} 
                            onUpdateState={handleStateUpdate}
                            onUpdateDetails={handleDetailUpdate}
                        />
                    ))}
                </div>
            </section>
        )}
    </div>
  );
};

export default TodayView;