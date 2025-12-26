
import React, { useMemo, useState } from 'react';
import { ItemState, ItemType, MAX_IN_PROGRESS, Item } from '../types';
import ItemCard from '../components/ItemCard';
import FocusTimer from '../components/FocusTimer';
import FocusStats from '../components/FocusStats';
import { IconPlus, IconTarget, IconLayout, IconSparkles, IconCalendar, IconAlertTriangle, IconX, IconCheckCircle } from '../components/ui/Icons';
import { useData } from '../context/DataContext';

interface TodayViewProps {
    onSelectProject: (id: string) => void;
    onNavigate: (view: string) => void;
}

const TodayView: React.FC<TodayViewProps> = ({ onSelectProject, onNavigate }) => {
  const { items, projects, loading, updateItem, deleteItem } = useData();
  const [showScoreInfo, setShowScoreInfo] = useState(false);

  const handleStateUpdate = (id: string, newState: ItemState) => {
    updateItem(id, { state: newState });
  };
  
  const handleDetailUpdate = (id: string, details: Partial<Item>) => {
      updateItem(id, details);
  };

  const getProjectName = (id: string | null) => {
      if (!id) return null;
      return projects.find(p => p.id === id)?.name || null;
  }

  const todayStr = useMemo(() => new Date().toDateString(), []);

  // Calcul du planning de la semaine
  const weekPlanning = useMemo(() => {
    const startOfWeek = new Date();
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0,0,0,0);

    const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    
    return Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(startOfWeek);
        d.setDate(startOfWeek.getDate() + i);
        const dateStr = d.toDateString();
        const dayTasks = items.filter(item => item.dueDate && new Date(item.dueDate).toDateString() === dateStr);
        return {
            name: days[i],
            date: d.getDate(),
            fullDate: d,
            isToday: todayStr === dateStr,
            tasks: dayTasks
        };
    });
  }, [items, todayStr]);

  const focusStats = useMemo(() => {
    const completedToday = items.filter(item => {
        if (item.state !== ItemState.DONE) return false;
        if (!item.updatedAt) return false;
        return new Date(item.updatedAt).toDateString() === todayStr;
    }).length;

    const target = 3;
    const wipCount = items.filter(i => i.state === ItemState.IN_PROGRESS).length;
    
    const productivityPoints = Math.min(60, (completedToday / target) * 60);
    const wipPoints = wipCount <= MAX_IN_PROGRESS ? 40 : 20;
    const globalScore = Math.round(productivityPoints + wipPoints);

    return {
        completedToday,
        target,
        isGoalReached: completedToday >= target,
        globalScore,
        wipCount,
        productivityPoints,
        wipPoints
    };
  }, [items, todayStr]);

  // LOGIQUE DES PRIORITÉS : Inclure les tâches "En cours" ET les tâches "Prévues aujourd'hui"
  const activePriorityItems = useMemo(() => {
    return items.filter(i => {
        if (i.type === ItemType.MINDMAP_NODE) return false;
        if (i.state === ItemState.DONE || i.state === ItemState.ABANDONED) return false;
        
        // Priorité 1 : Tâches explicitement "En cours"
        if (i.state === ItemState.IN_PROGRESS) return true;
        
        // Priorité 2 : Tâches planifiées pour AUJOURD'HUI (même si en Backlog)
        if (i.dueDate && new Date(i.dueDate).toDateString() === todayStr) return true;
        
        return false;
    }).slice(0, MAX_IN_PROGRESS);
  }, [items, todayStr]);

  const slots = Array(MAX_IN_PROGRESS).fill(null).map((_, index) => activePriorityItems[index] || null);

  if (loading && items.length === 0) return (
    <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-5 h-5 border border-slate-300 dark:border-white/10 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-slate-400">Synchronisation</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-20 px-4 md:px-0">
        {/* MODAL EXPLICATION SCORE */}
        {showScoreInfo && (
            <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
                <div className="bg-white dark:bg-slate-900 border border-white/10 w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative animate-scale-up">
                    <button onClick={() => setShowScoreInfo(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white transition-colors">
                        <IconX className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                            <IconSparkles className="w-5 h-5 text-primary" />
                        </div>
                        <h3 className="text-xl font-bold">Focus Score : {focusStats.globalScore}%</h3>
                    </div>
                    <div className="space-y-4">
                        <div className="flex gap-3">
                            <IconCheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                            <div>
                                <p className="text-xs font-bold">Tâches Finies ({focusStats.completedToday}/{focusStats.target})</p>
                                <p className="text-[10px] text-slate-500">Objectif de 3 par jour pour 60 pts.</p>
                                <p className="text-[10px] font-mono text-emerald-500 mt-1">+{focusStats.productivityPoints.toFixed(0)} pts</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <IconAlertTriangle className="w-5 h-5 text-blue-500 shrink-0" />
                            <div>
                                <p className="text-xs font-bold">Discipline WIP ({focusStats.wipCount}/{MAX_IN_PROGRESS})</p>
                                <p className="text-[10px] text-slate-500">40 pts si ≤ 3 tâches en cours simultanément.</p>
                                <p className="text-[10px] font-mono text-blue-500 mt-1">+{focusStats.wipPoints} pts</p>
                            </div>
                        </div>
                    </div>
                    <button onClick={() => setShowScoreInfo(false)} className="w-full mt-8 bg-primary text-white py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-primary/20 transition-all">OK</button>
                </div>
            </div>
        )}

        <header className="mb-12 pt-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col items-start gap-1">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">Aujourd'hui</span>
                <h2 className="text-3xl font-light text-slate-900 dark:text-white tracking-tight">
                    Votre <span className="font-semibold italic">Focus.</span>
                </h2>
            </div>

            <div 
                onClick={() => setShowScoreInfo(true)}
                className={`group relative overflow-hidden min-w-[280px] bg-white dark:bg-slate-900/60 border rounded-2xl p-4 transition-all duration-500 cursor-pointer hover:border-primary/40 ${
                focusStats.isGoalReached 
                ? 'border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                : 'border-slate-200 dark:border-white/5'
            }`}>
                <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                        <IconSparkles className={`w-4 h-4 ${focusStats.isGoalReached ? 'text-emerald-500 animate-pulse' : 'text-primary'}`} />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Objectif Quotidien</span>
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
                
                <div className="mt-2 flex justify-between items-center">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Santé du Système</span>
                    <span className="text-[10px] font-mono font-bold text-primary">{focusStats.globalScore}%</span>
                </div>
            </div>
        </header>

        {/* --- PROGRAMMATION HEBDOMADAIRE --- */}
        <section className="mb-16">
            <div className="flex items-center gap-3 mb-6">
                <IconCalendar className="w-4 h-4 text-primary/40" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Calendrier</h3>
                <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/5"></div>
            </div>

            <div className="flex flex-nowrap md:grid md:grid-cols-7 gap-3 overflow-x-auto pb-4 scroll-smooth custom-scrollbar">
                {weekPlanning.map((day, i) => (
                    <div 
                        key={i}
                        className={`min-w-[100px] flex-1 rounded-2xl border p-3 flex flex-col items-center transition-all ${
                            day.isToday ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105 z-10' : 'bg-white dark:bg-slate-900/60 border-slate-100 dark:border-white/5'
                        }`}
                    >
                        <span className={`text-[10px] font-black uppercase tracking-widest mb-1 ${day.isToday ? 'text-white/80' : 'text-slate-400'}`}>{day.name}</span>
                        <span className="text-xl font-bold mb-3">{day.date}</span>
                        
                        <div className="flex flex-wrap justify-center gap-1">
                            {day.tasks.length > 0 ? (
                                day.tasks.slice(0, 3).map(t => (
                                    <div 
                                        key={t.id} 
                                        className={`w-1.5 h-1.5 rounded-full ${day.isToday ? 'bg-white' : 'bg-primary'}`} 
                                        title={t.title}
                                    />
                                ))
                            ) : (
                                <div className={`w-1.5 h-1.5 rounded-full ${day.isToday ? 'bg-white/20' : 'bg-slate-200 dark:bg-white/5'}`} />
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </section>

        {/* --- SECTION DES 3 PRIORITÉS --- */}
        <section className="mb-20">
            <div className="flex items-center gap-3 mb-8">
                <IconTarget className="w-4 h-4 text-primary/40" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Les 3 Priorités Actives</h3>
                <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/5"></div>
            </div>

            <div className="space-y-6">
                {slots.map((item, index) => (
                    <div key={index} className="relative group">
                        {item ? (
                            <div className="space-y-2 animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                                <ItemCard 
                                    item={item} 
                                    projects={projects}
                                    projectName={getProjectName(item.projectId)} 
                                    onUpdateState={handleStateUpdate}
                                    onUpdateDetails={handleDetailUpdate}
                                    onDelete={deleteItem}
                                />
                                <FocusTimer itemId={item.id} initialTime={item.focusTime} initialPomodoros={item.pomodoroCount} />
                            </div>
                        ) : (
                            <div onClick={() => onNavigate('PROJECTS')} className="cursor-pointer py-10 px-6 border border-dashed border-slate-200 dark:border-white/5 rounded-2xl flex items-center justify-center hover:border-primary/20 hover:bg-primary/[0.01] transition-all group">
                                <span className="text-xs font-medium text-slate-400 uppercase tracking-widest group-hover:text-primary transition-colors">Emplacement libre : assignez une tâche ou un projet</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
            {activePriorityItems.length === 0 && (
                <p className="mt-4 text-center text-[10px] text-slate-500 italic">
                    Astuce : Les tâches planifiées pour aujourd'hui dans vos projets apparaissent ici automatiquement.
                </p>
            )}
        </section>

        <section>
            <div className="flex items-center gap-3 mb-8">
                <IconLayout className="w-4 h-4 text-primary/40" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Vos Projets</h3>
                <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/5"></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.slice(0, 6).map((project) => (
                    <div 
                        key={project.id}
                        onClick={() => onSelectProject(project.id)}
                        className="group bg-white/50 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-2xl p-6 cursor-pointer hover:border-primary/40 transition-all"
                    >
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary transition-colors truncate mb-3">{project.name}</h4>
                        <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest">{project.type}</span>
                    </div>
                ))}
            </div>
        </section>

        <FocusStats items={items} />
    </div>
  );
};

export default TodayView;
