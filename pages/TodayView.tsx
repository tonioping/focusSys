
import React, { useMemo, useState } from 'react';
import { ItemState, ItemType, MAX_IN_PROGRESS, Item } from '../types';
import ItemCard from '../components/ItemCard';
import FocusTimer from '../components/FocusTimer';
import FocusStats from '../components/FocusStats';
import { IconPlus, IconTarget, IconLayout, IconSparkles, IconCalendar, IconAlertTriangle, IconX, IconCheckCircle, IconChevronLeft, IconChevronRight, IconBook } from '../components/ui/Icons';
import { useData } from '../context/DataContext';

interface TodayViewProps {
    onSelectProject: (id: string) => void;
    onNavigate: (view: string) => void;
}

const TodayView: React.FC<TodayViewProps> = ({ onSelectProject, onNavigate }) => {
  const { items, projects, loading, updateItem, deleteItem, plan } = useData();
  const [showScoreInfo, setShowScoreInfo] = useState(false);

  const isPro = plan === 'PRO';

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

  // Fonction utilitaire pour obtenir le lundi de la semaine
  const getStartOfWeek = (d: Date) => {
      const date = new Date(d);
      const day = date.getDay();
      const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Ajuster au Lundi
      date.setDate(diff);
      date.setHours(0, 0, 0, 0);
      return date;
  };

  const [currentWeekStart, setCurrentWeekStart] = useState(() => getStartOfWeek(new Date()));
  const todayStr = useMemo(() => new Date().toDateString(), []);

  const handlePrevWeek = () => {
      const newDate = new Date(currentWeekStart);
      newDate.setDate(newDate.getDate() - 7);
      setCurrentWeekStart(newDate);
  };

  const handleNextWeek = () => {
      const newDate = new Date(currentWeekStart);
      newDate.setDate(newDate.getDate() + 7);
      setCurrentWeekStart(newDate);
  };
  
  const handleToday = () => {
      setCurrentWeekStart(getStartOfWeek(new Date()));
  };

  // Calcul du planning de la semaine
  const weekPlanning = useMemo(() => {
    // On utilise currentWeekStart au lieu de new Date()
    const startOfWeek = new Date(currentWeekStart);
    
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
  }, [items, currentWeekStart, todayStr]);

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

  // LOGIQUE DES PRIORITÉS (Work)
  const activePriorityItems = useMemo(() => {
    return items.filter(i => {
        if (i.type === ItemType.MINDMAP_NODE || i.type === ItemType.LEARNING) return false;
        if (i.state === ItemState.DONE || i.state === ItemState.ABANDONED) return false;
        if (i.state === ItemState.IN_PROGRESS) return true;
        if (i.dueDate && new Date(i.dueDate).toDateString() === todayStr) return true;
        return false;
    }).slice(0, MAX_IN_PROGRESS);
  }, [items, todayStr]);

  // LOGIQUE DES APPRENTISSAGES
  const activeLearnings = useMemo(() => {
      return items.filter(i => i.type === ItemType.LEARNING && i.state === ItemState.IN_PROGRESS).slice(0, 3);
  }, [items]);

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
            <div className="fixed inset-0 z-[1000] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
                <div className="bg-surface border border-white/10 w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative animate-scale-up">
                    <button onClick={() => setShowScoreInfo(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white transition-colors">
                        <IconX className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-3 mb-6">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isPro ? 'bg-amber-500/20' : 'bg-primary/20'}`}>
                            <IconSparkles className={`w-5 h-5 ${isPro ? 'text-amber-500' : 'text-primary'}`} />
                        </div>
                        <h3 className="text-xl font-bold">{isPro ? 'Performance Score' : 'Focus Score'} : {focusStats.globalScore}%</h3>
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
                    <button onClick={() => setShowScoreInfo(false)} className={`w-full mt-8 py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg transition-all ${isPro ? 'bg-amber-500 text-white shadow-amber-500/20' : 'bg-primary text-white shadow-primary/20'}`}>OK</button>
                </div>
            </div>
        )}

        <header className="mb-12 pt-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col items-start gap-1">
                <span className={`text-[10px] font-black uppercase tracking-[0.4em] ${isPro ? 'text-amber-500' : 'text-primary/60'}`}>
                    {isPro ? 'Maker Pro Dashboard' : "Aujourd'hui"}
                </span>
                <h2 className="text-3xl font-light text-slate-900 dark:text-white tracking-tight">
                    Votre <span className={`font-semibold italic ${isPro ? 'text-amber-500' : ''}`}>Focus.</span>
                </h2>
            </div>

            <div 
                onClick={() => setShowScoreInfo(true)}
                className={`group relative overflow-hidden min-w-[280px] bg-surface border rounded-2xl p-4 transition-all duration-500 cursor-pointer hover:border-primary/40 ${
                isPro 
                ? 'border-amber-500/30 shadow-[0_0_25px_rgba(245,158,11,0.1)]' 
                : focusStats.isGoalReached 
                ? 'border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                : 'border-white/5'
            }`}>
                {isPro && <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl -z-10"></div>}
                <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                        <IconSparkles className={`w-4 h-4 ${isPro ? 'text-amber-500 animate-pulse' : focusStats.isGoalReached ? 'text-emerald-500 animate-pulse' : 'text-primary'}`} />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Santé du Système</span>
                    </div>
                    <span className={`text-xs font-mono font-bold ${isPro ? 'text-amber-500' : focusStats.isGoalReached ? 'text-emerald-500' : 'text-primary'}`}>
                        {focusStats.completedToday} / {focusStats.target}
                    </span>
                </div>

                <div className="h-2 w-full bg-black/20 rounded-full flex gap-1 overflow-hidden p-0.5">
                    {[0, 1, 2].map((i) => (
                        <div 
                            key={i}
                            className={`flex-1 rounded-full transition-all duration-700 delay-${i * 100} ${
                                focusStats.completedToday > i 
                                ? (isPro ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' : focusStats.isGoalReached ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-primary') 
                                : 'bg-white/10'
                            }`}
                        />
                    ))}
                </div>
                
                <div className="mt-2 flex justify-between items-center">
                    <span className="text-[8px] font-black uppercase tracking-widest text-slate-400">Performance Index</span>
                    <span className={`text-[10px] font-mono font-bold ${isPro ? 'text-amber-500' : 'text-primary'}`}>{focusStats.globalScore}%</span>
                </div>
            </div>
        </header>

        <section className="mb-16">
            <div className="flex items-center gap-3 mb-6">
                <IconCalendar className="w-4 h-4 text-primary/40" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Calendrier</h3>
                
                {/* Navigation Controls */}
                <div className="flex items-center gap-1 ml-4 bg-white/5 rounded-lg p-0.5 border border-white/5">
                  <button onClick={handlePrevWeek} className="p-1 hover:bg-white/10 rounded-md text-slate-400 hover:text-white transition-colors"><IconChevronLeft className="w-4 h-4" /></button>
                  <button onClick={handleToday} className="px-2 text-[10px] font-bold text-slate-400 hover:text-white transition-colors uppercase">Auj.</button>
                  <button onClick={handleNextWeek} className="p-1 hover:bg-white/10 rounded-md text-slate-400 hover:text-white transition-colors"><IconChevronRight className="w-4 h-4" /></button>
                </div>

                <div className="h-[1px] flex-1 bg-white/5"></div>
            </div>

            <div className="flex flex-nowrap md:grid md:grid-cols-7 gap-3 overflow-x-auto pb-4 scroll-smooth custom-scrollbar">
                {weekPlanning.map((day, i) => (
                    <div 
                        key={i}
                        className={`min-w-[120px] md:min-w-0 flex-1 rounded-2xl border p-3 flex flex-col transition-all ${
                            day.isToday ? (isPro ? 'bg-amber-500 text-white border-amber-500 shadow-lg shadow-amber-500/20 scale-105 z-10' : 'bg-primary text-white border-primary shadow-lg shadow-primary/20 scale-105 z-10') : 'bg-surface border-white/5'
                        }`}
                    >
                        <div className="flex justify-between items-center mb-2">
                             <span className={`text-[10px] font-black uppercase tracking-widest ${day.isToday ? 'text-white/80' : 'text-slate-400'}`}>{day.name}</span>
                             <span className={`text-xl font-bold leading-none ${day.isToday ? 'text-white' : 'text-slate-700 dark:text-slate-300'}`}>{day.date}</span>
                        </div>
                        
                        <div className="flex flex-col gap-1.5 w-full flex-1 min-h-[60px]">
                            {day.tasks.length > 0 ? (
                                day.tasks.map(t => (
                                    <div key={t.id} className={`text-[8px] font-bold truncate px-2 py-1.5 rounded-lg w-full text-left transition-colors ${
                                        day.isToday 
                                        ? 'bg-black/10 text-white' 
                                        : t.state === ItemState.DONE 
                                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 line-through decoration-emerald-500/50' 
                                            : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300'
                                    }`}>
                                        {t.title}
                                    </div>
                                ))
                            ) : (
                                <div className={`flex-1 border border-dashed rounded-lg flex items-center justify-center opacity-30 ${day.isToday ? 'border-white' : 'border-slate-300 dark:border-white/10'}`}>
                                    <span className="text-[8px] uppercase tracking-wider">Libre</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </section>

        <section className="mb-12">
            <div className="flex items-center gap-3 mb-8">
                <IconTarget className="w-4 h-4 text-primary/40" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Les 3 Priorités Actives</h3>
                <div className="h-[1px] flex-1 bg-white/5"></div>
            </div>

            <div className="space-y-6">
                {slots.map((item, index) => (
                    <div key={index} className="relative group">
                        {item ? (
                            <div className="space-y-2 animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                                <ItemCard item={item} projects={projects} projectName={getProjectName(item.projectId)} onUpdateState={handleStateUpdate} onUpdateDetails={handleDetailUpdate} onDelete={deleteItem} />
                                <FocusTimer itemId={item.id} initialTime={item.focusTime} initialPomodoros={item.pomodoroCount} />
                            </div>
                        ) : (
                            <div onClick={() => onNavigate('PROJECTS')} className={`cursor-pointer py-10 px-6 border border-dashed rounded-2xl flex items-center justify-center transition-all group ${isPro ? 'border-amber-500/20 hover:bg-amber-500/[0.01] hover:border-amber-500/40' : 'border-white/5 hover:border-primary/20 hover:bg-primary/[0.01]'}`}>
                                <span className={`text-xs font-medium uppercase tracking-widest group-hover:text-primary transition-colors ${isPro ? 'text-amber-500/40' : 'text-slate-400'}`}>Assignez une priorité</span>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </section>

        {/* SECTION APPRENTISSAGE ACTIF (NEW) */}
        <section className="mb-20">
            <div className="flex items-center gap-3 mb-8">
                <IconBook className="w-4 h-4 text-fuchsia-500" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Apprentissage Actif</h3>
                <div className="h-[1px] flex-1 bg-white/5"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {activeLearnings.map(item => (
                    <div key={item.id} className="bg-gradient-to-br from-fuchsia-500/5 to-purple-600/5 border border-fuchsia-500/20 rounded-2xl p-5 hover:border-fuchsia-500/40 transition-colors cursor-pointer" onClick={() => onNavigate('LEARNING')}>
                        <h4 className="font-bold text-white mb-2">{item.title}</h4>
                        <div className="flex items-center gap-2">
                             <span className="w-2 h-2 rounded-full bg-fuchsia-500 animate-pulse"></span>
                             <span className="text-[10px] font-black uppercase tracking-widest text-fuchsia-500">En cours</span>
                        </div>
                    </div>
                ))}
                {activeLearnings.length < 3 && (
                     <div onClick={() => onNavigate('LEARNING')} className="border border-dashed border-white/10 rounded-2xl p-5 flex items-center justify-center cursor-pointer hover:bg-white/5 transition-colors group">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-fuchsia-500 transition-colors">Ajouter un sujet</span>
                    </div>
                )}
            </div>
        </section>

        <section>
            <div className="flex items-center gap-3 mb-8">
                <IconLayout className="w-4 h-4 text-primary/40" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Vos Projets</h3>
                <div className="h-[1px] flex-1 bg-white/5"></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.slice(0, 6).map((project) => (
                    <div key={project.id} onClick={() => onSelectProject(project.id)} className={`group bg-surface border rounded-2xl p-6 cursor-pointer transition-all ${isPro ? 'border-amber-500/10 hover:border-amber-500/40' : 'border-white/5 hover:border-primary/40'}`}>
                        <h4 className={`text-sm font-bold truncate mb-3 group-hover:text-primary transition-colors ${isPro ? 'text-amber-200' : 'text-white'}`}>{project.name}</h4>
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
