
import React, { useMemo, useState } from 'react';
import { useData } from '../context/DataContext';
import { Item, ItemState, MAX_IN_PROGRESS } from '../types';
import { IconSparkles, IconClock, IconTarget, IconLayout, IconAlertTriangle } from '../components/ui/Icons';

const AnalyticsView: React.FC = () => {
  const { items, projects } = useData();
  const [activeTooltip, setActiveTooltip] = useState<{ label: string, value: string, x: number, y: number } | null>(null);

  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    
    let totalFocusSeconds: number = 0;
    let totalEstimatedMinutes: number = 0;
    let doneToday: number = 0;
    const projectTime: Record<string, number> = {};
    const hourlyActivity = Array(24).fill(0);
    const dayActivity = Array(7).fill(0); 

    items.forEach(item => {
      totalFocusSeconds += (item.focusTime || 0);
      if (item.state === ItemState.DONE) {
          totalEstimatedMinutes += (item.estimatedTime || 0);
          if (item.updatedAt && new Date(item.updatedAt).toDateString() === todayStr) {
              doneToday++;
          }
      }

      if (item.projectId && item.focusTime) {
          projectTime[item.projectId] = (projectTime[item.projectId] || 0) + item.focusTime;
      }

      if (item.updatedAt && item.state === ItemState.DONE) {
          const date = new Date(item.updatedAt);
          hourlyActivity[date.getHours()]++;
          dayActivity[date.getDay()]++;
      }
    });

    const wipCount = items.filter(i => i.state === ItemState.IN_PROGRESS).length;
    const efficiency = totalEstimatedMinutes > 0 ? Math.round(((totalFocusSeconds / 60) / totalEstimatedMinutes) * 100) : 0;
    const focusScore = Math.min(100, Math.round((doneToday / 3) * 60 + (wipCount <= MAX_IN_PROGRESS ? 40 : 20)));

    return {
      totalFocusHours: Math.round(totalFocusSeconds / 3600),
      totalPomodoros: items.reduce((acc, i) => acc + (i.pomodoroCount || 0), 0),
      efficiency,
      wipCount,
      focusScore,
      projectTime,
      hourlyActivity,
      dayActivity,
      doneCount: items.filter(i => i.state === ItemState.DONE).length
    };
  }, [items]);

  const sortedProjects = useMemo(() => {
      return (Object.entries(stats.projectTime) as [string, number][])
        .map(([id, time]) => ({
            name: projects.find(p => p.id === id)?.name || 'Inbox/Libre',
            time: Math.round(time / 3600 * 10) / 10,
            percent: Math.round(time / (stats.totalFocusHours * 3600 || 1) * 100)
        }))
        .sort((a, b) => b.time - a.time)
        .slice(0, 5);
  }, [stats.projectTime, projects, stats.totalFocusHours]);

  const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const maxHourly = Math.max(...stats.hourlyActivity, 1);
  const maxDaily = Math.max(...stats.dayActivity, 1);

  const handleMouseMove = (e: React.MouseEvent, label: string, value: string) => {
    setActiveTooltip({
        label,
        value,
        x: e.clientX,
        y: e.clientY
    });
  };

  return (
    <div className="animate-fade-in pb-20 max-w-6xl mx-auto relative">
      {/* Tooltip Bulle */}
      {activeTooltip && (
          <div 
            className="fixed z-[1000] pointer-events-none bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-3 py-2 rounded-2xl shadow-2xl border border-white/10 dark:border-slate-200 animate-in fade-in zoom-in duration-200"
            style={{ 
                left: activeTooltip.x + 15, 
                top: activeTooltip.y - 40,
                transform: 'translate(-50%, -100%)'
            }}
          >
              <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-0.5">{activeTooltip.label}</div>
              <div className="text-sm font-bold">{activeTooltip.value}</div>
              <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-inherit rotate-45 border-r border-b border-white/10 dark:border-slate-200"></div>
          </div>
      )}

      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <IconSparkles className="w-5 h-5 text-primary" />
            <span className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">Moteur de Performance</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Analyse <span className="italic font-light">Focus.</span></h2>
        </div>

        <div className="flex gap-4">
            <div 
                onMouseMove={(e) => handleMouseMove(e, "Score de Focus", `${stats.focusScore}/100`)}
                onMouseLeave={() => setActiveTooltip(null)}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 px-6 py-4 rounded-3xl shadow-sm text-center hover:scale-105 transition-transform cursor-default"
            >
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Score Focus</div>
                <div className={`text-3xl font-black ${stats.focusScore > 70 ? 'text-emerald-500' : 'text-primary'}`}>{stats.focusScore}</div>
            </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* WIP Limit / Surcharge */}
        <div 
            onMouseMove={(e) => handleMouseMove(e, "WIP Limit", `${stats.wipCount} en cours sur ${MAX_IN_PROGRESS} max.`)}
            onMouseLeave={() => setActiveTooltip(null)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] shadow-sm relative overflow-hidden group cursor-default transition-all duration-300 hover:shadow-xl"
        >
            <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-10 transition-colors duration-500 group-hover:opacity-20 ${stats.wipCount > MAX_IN_PROGRESS ? 'bg-red-500' : 'bg-primary'}`}></div>
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                <IconAlertTriangle className="w-4 h-4" /> Charge Mentale
            </h3>
            <div className="flex items-end gap-3 mb-4">
                <div className={`text-6xl font-black tracking-tighter group-hover:scale-110 transition-transform ${stats.wipCount > MAX_IN_PROGRESS ? 'text-red-500' : 'text-slate-900 dark:text-white'}`}>
                    {stats.wipCount}
                </div>
                <div className="text-sm font-bold text-slate-400 pb-2">/ {MAX_IN_PROGRESS} WIP Limit</div>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed italic">
                {stats.wipCount > MAX_IN_PROGRESS 
                    ? "Surcharge détectée. Terminez vos tâches en cours." 
                    : "Équilibre optimal. Votre flux est sain."}
            </p>
        </div>

        {/* Efficiency Matrix */}
        <div 
            onMouseMove={(e) => handleMouseMove(e, "Précision", `${stats.efficiency}% des estimations réalisées`)}
            onMouseLeave={() => setActiveTooltip(null)}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all cursor-default"
        >
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                <IconTarget className="w-4 h-4" /> Efficience
            </h3>
            <div className="text-4xl font-black text-slate-900 dark:text-white mb-4">
                {stats.efficiency}% <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Réel vs Estimé</span>
            </div>
            <div className="w-full h-3 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden mb-4 p-0.5">
                <div 
                    className={`h-full rounded-full transition-all duration-1000 ${stats.efficiency > 100 ? 'bg-orange-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min(100, stats.efficiency)}%` }}
                ></div>
            </div>
            <p className="text-xs text-slate-500 italic">Moyenne basée sur {stats.doneCount} items terminés.</p>
        </div>

        {/* Global Volume */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                <IconClock className="w-4 h-4" /> Volume Global
            </h3>
            <div className="grid grid-cols-2 gap-4">
                <div onMouseMove={(e) => handleMouseMove(e, "Temps Total", `${stats.totalFocusHours} heures de concentration`)} onMouseLeave={() => setActiveTooltip(null)}>
                    <div className="text-2xl font-black text-slate-900 dark:text-white hover:text-primary transition-colors">{stats.totalFocusHours}h</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Focus Total</div>
                </div>
                <div onMouseMove={(e) => handleMouseMove(e, "Productivité", `${stats.doneCount} tâches livrées`)} onMouseLeave={() => setActiveTooltip(null)}>
                    <div className="text-2xl font-black text-slate-900 dark:text-white hover:text-primary transition-colors">{stats.doneCount}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Items Livrés</div>
                </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-white/5">
                <div className="text-xl font-bold text-primary">{stats.totalPomodoros}</div>
                <div className="text-[10px] font-bold text-slate-400 uppercase">Sessions Pomodoro</div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Temps par Projet */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem]">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-8 flex items-center gap-2">
                <IconLayout className="w-4 h-4" /> Répartition du Temps
            </h3>
            <div className="space-y-6">
                {sortedProjects.length > 0 ? sortedProjects.map((p, i) => (
                    <div 
                        key={i} 
                        className="group cursor-pointer"
                        onMouseMove={(e) => handleMouseMove(e, p.name, `${p.time}h (${p.percent}%)`)}
                        onMouseLeave={() => setActiveTooltip(null)}
                    >
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200 group-hover:text-primary transition-colors">{p.name}</span>
                            <span className="text-xs font-mono font-bold text-slate-400">{p.time}h</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-primary rounded-full transition-all duration-700 group-hover:bg-fuchsia-500" style={{ width: `${p.percent}%` }}></div>
                        </div>
                    </div>
                )) : (
                    <div className="py-20 text-center opacity-30 text-xs uppercase tracking-widest font-black">Aucune donnée projet</div>
                )}
            </div>
        </div>

        {/* Heatmap d'activité Horaire */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem]">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-8">Densité d'Activité Horaire</h3>
            <div className="flex items-end justify-between h-32 gap-1.5">
                {stats.hourlyActivity.map((count, i) => (
                    <div 
                        key={i} 
                        className="flex-1 flex flex-col items-center gap-2 group cursor-pointer h-full justify-end"
                        onMouseMove={(e) => handleMouseMove(e, `${i}h - ${i+1}h`, `${count} action${count > 1 ? 's' : ''}`)}
                        onMouseLeave={() => setActiveTooltip(null)}
                    >
                        <div 
                            className={`w-full rounded-t-lg transition-all duration-300 hover:scale-x-110 hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] ${count > 0 ? 'bg-primary group-hover:bg-fuchsia-500' : 'bg-slate-100 dark:bg-white/5'}`}
                            style={{ height: `${(count / maxHourly) * 100}%` }}
                        ></div>
                        <span className={`text-[8px] font-mono transition-opacity ${i % 4 === 0 ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>{i}h</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Jours les plus productifs */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-8 rounded-[2.5rem] lg:col-span-2">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-8">Performance Hebdomadaire</h3>
            <div className="grid grid-cols-7 gap-4">
                {stats.dayActivity.map((count, i) => {
                    const dayName = days[i];
                    return (
                        <div 
                            key={i} 
                            className="flex flex-col items-center group cursor-pointer"
                            onMouseMove={(e) => handleMouseMove(e, dayName, `${count} items terminés`)}
                            onMouseLeave={() => setActiveTooltip(null)}
                        >
                            <div className="w-full bg-slate-100 dark:bg-white/5 rounded-2xl h-40 relative overflow-hidden mb-3">
                                <div 
                                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-primary to-fuchsia-500 transition-all duration-1000 group-hover:shadow-[0_0_20px_rgba(139,92,246,0.5)]"
                                    style={{ height: `${(count / maxDaily) * 100}%` }}
                                ></div>
                                {count > 0 && <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[10px] font-black text-white bg-black/20 px-2 py-1 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">{count}</span>}
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 group-hover:text-primary transition-colors">{dayName.slice(0, 3)}</span>
                        </div>
                    );
                })}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsView;
