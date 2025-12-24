
import React, { useMemo, useCallback } from 'react';
import { ItemState, ItemType, MAX_IN_PROGRESS, Item } from '../types';
import ItemCard from '../components/ItemCard';
import FocusTimer from '../components/FocusTimer';
import FocusStats from '../components/FocusStats';
import { IconPlus, IconTarget, IconLayout, IconSparkles } from '../components/ui/Icons';
import { useData } from '../context/DataContext';

interface TodayViewProps {
    onSelectProject: (id: string) => void;
    onNavigate: (view: string) => void;
}

const TodayView: React.FC<TodayViewProps> = ({ onSelectProject, onNavigate }) => {
  const { items, projects, loading, updateItem, deleteItem } = useData();

  const handleStateUpdate = (id: string, newState: ItemState) => {
    updateItem(id, { state: newState });
  };
  
  const handleDetailUpdate = (id: string, details: Partial<Item>) => {
      updateItem(id, details);
  };

  const handleTimerUpdate = useCallback((id: string, seconds: number, pomodoros: number) => {
    updateItem(id, { focusTime: seconds, pomodoroCount: pomodoros });
  }, [updateItem]);

  const getProjectName = (id: string | null) => {
      if (!id) return null;
      return projects.find(p => p.id === id)?.name || null;
  }

  const focusStats = useMemo(() => {
    const today = new Date().toDateString();
    const completedToday = items.filter(item => {
        if (item.state !== ItemState.DONE) return false;
        if (!item.updatedAt) return false;
        return new Date(item.updatedAt).toDateString() === today;
    }).length;

    const target = 3;
    return {
        completedToday,
        target,
        isGoalReached: completedToday >= target
    };
  }, [items]);

  const inProgressItems = items
    .filter(i => i.state === ItemState.IN_PROGRESS && i.type !== ItemType.MINDMAP_NODE)
    .slice(0, MAX_IN_PROGRESS);

  const slots = Array(MAX_IN_PROGRESS).fill(null).map((_, index) => inProgressItems[index] || null);

  if (loading && items.length === 0) return (
    <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-5 h-5 border border-slate-300 dark:border-white/10 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-slate-400">Synchronisation</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-20 px-4 md:px-0">
        <header className="mb-12 pt-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col items-start gap-1">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">Tableau de bord</span>
                <h2 className="text-3xl font-light text-slate-900 dark:text-white tracking-tight">
                    Focus <span className="font-semibold italic">Quotidien.</span>
                </h2>
            </div>

            {/* FOCUS SCORE WIDGET */}
            <div className={`relative overflow-hidden min-w-[280px] bg-white dark:bg-slate-900/60 border rounded-2xl p-4 transition-all duration-500 ${
                focusStats.isGoalReached 
                ? 'border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                : 'border-slate-200 dark:border-white/5'
            }`}>
                <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                        {focusStats.isGoalReached ? (
                            <IconSparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
                        ) : (
                            <IconTarget className="w-4 h-4 text-primary" />
                        )}
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Score de Focus</span>
                    </div>
                    <span className={`text-xs font-mono font-bold ${focusStats.isGoalReached ? 'text-emerald-500' : 'text-primary'}`}>
                        {focusStats.completedToday} / {focusStats.target}
                    </span>
                </div>

                <div className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full flex gap-1 overflow-hidden p-0.5">
                    {[0, 1, 2].map((i) => (
                        <div 
                            key={i}
                            className={`flex-1 rounded-full transition-all duration-700 delay-${i * 100} ${
                                focusStats.completedToday > i 
                                ? (focusStats.isGoalReached ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-primary') 
                                : 'bg-slate-200 dark:bg-white/10'
                            }`}
                        />
                    ))}
                </div>

                <p className="mt-3 text-[10px] text-slate-400 italic text-center">
                    {focusStats.isGoalReached 
                        ? "Objectif atteint ! Performance optimale." 
                        : `Encore ${Math.max(0, focusStats.target - focusStats.completedToday)} tâche(s) pour valider votre journée.`}
                </p>
            </div>
        </header>

        {/* --- SECTION DES 3 TACHES --- */}
        <section className="mb-20">
            <div className="flex items-center gap-3 mb-8">
                <IconTarget className="w-4 h-4 text-primary/40" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Les 3 Priorités</h3>
                <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/5"></div>
            </div>

            <div className="space-y-6">
                {slots.map((item, index) => (
                    <div key={index} className="relative group">
                        <div className="absolute -left-8 top-12 -translate-y-1/2 hidden md:block">
                            <span className="font-mono text-[10px] text-slate-300 dark:text-white/10">0{index + 1}</span>
                        </div>
                        {item ? (
                            <div className="space-y-2">
                                <ItemCard 
                                    item={item} 
                                    projects={projects}
                                    projectName={getProjectName(item.projectId)} 
                                    onUpdateState={handleStateUpdate}
                                    onUpdateDetails={handleDetailUpdate}
                                    onDelete={deleteItem}
                                />
                                <FocusTimer 
                                    itemId={item.id} 
                                    initialTime={item.focusTime}
                                    initialPomodoros={item.pomodoroCount}
                                    onUpdate={(s, p) => handleTimerUpdate(item.id, s, p)}
                                />
                            </div>
                        ) : (
                            <div 
                                onClick={() => onNavigate('PROJECTS')}
                                className="cursor-pointer py-10 px-6 border border-dashed border-slate-200 dark:border-white/5 rounded-2xl flex items-center justify-center hover:border-primary/20 hover:bg-primary/[0.01] transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <IconPlus className="w-4 h-4 text-slate-300 group-hover:text-primary/40" />
                                    <span className="text-xs font-medium text-slate-400 group-hover:text-primary/40 tracking-wide uppercase tracking-[0.1em]">Assigner une mission prioritaire</span>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </section>

        {/* --- SECTION PROJETS --- */}
        <section>
            <div className="flex items-center gap-3 mb-8">
                <IconLayout className="w-4 h-4 text-primary/40" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Missions Actives</h3>
                <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/5"></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.slice(0, 6).map((project) => (
                    <div 
                        key={project.id}
                        onClick={() => onSelectProject(project.id)}
                        className="group bg-white/50 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-2xl p-6 cursor-pointer hover:border-primary/40 transition-all shadow-sm hover:shadow-xl hover:shadow-primary/5"
                    >
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors truncate mb-3">
                            {project.name}
                        </h4>
                        <div className="flex items-center justify-between">
                            <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">{project.type}</span>
                            <div className="w-12 h-1 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                <div className="h-full bg-primary/40 w-1/3 group-hover:w-full transition-all duration-700"></div>
                            </div>
                        </div>
                    </div>
                ))}
                
                <div 
                    onClick={() => onNavigate('PROJECTS')}
                    className="border border-slate-200 dark:border-white/5 rounded-2xl p-6 flex items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group"
                >
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-primary transition-colors">Tous les projets</span>
                </div>
            </div>
        </section>

        {/* --- STATS DASHBOARD --- */}
        <FocusStats items={items} />
    </div>
  );
};

export default TodayView;
