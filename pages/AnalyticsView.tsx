
import React, { useMemo, useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Item, ItemState, MAX_IN_PROGRESS } from '../types';
import { IconSparkles, IconClock, IconTarget, IconLayout, IconAlertTriangle, IconX, IconCheckCircle, IconMoreHorizontal } from '../components/ui/Icons';
import { generatePerformanceInsight } from '../services/geminiService';

const AnalyticsView: React.FC = () => {
  const { items, projects, plan } = useData();
  const [activeTooltip, setActiveTooltip] = useState<{ label: string, value: string, x: number, y: number } | null>(null);
  const [showScoreExplainer, setShowScoreExplainer] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [isInsightLoading, setIsInsightLoading] = useState(false);

  const isPro = plan === 'PRO';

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
    
    const productivityPoints = Math.min(60, (doneToday / 3) * 60);
    const wipPoints = wipCount <= MAX_IN_PROGRESS ? 40 : 20;
    const focusScore = Math.round(productivityPoints + wipPoints);

    return {
      totalFocusHours: Math.round(totalFocusSeconds / 3600),
      totalPomodoros: items.reduce((acc, i) => acc + (i.pomodoroCount || 0), 0),
      efficiency,
      wipCount,
      focusScore,
      projectTime,
      hourlyActivity,
      dayActivity,
      doneCount: items.filter(i => i.state === ItemState.DONE).length,
      doneToday,
      productivityPoints,
      wipPoints
    };
  }, [items]);

  useEffect(() => {
    if (isPro && !aiInsight && stats.doneCount > 0) {
        setIsInsightLoading(true);
        generatePerformanceInsight(stats).then(res => {
            setAiInsight(res);
            setIsInsightLoading(false);
        });
    }
  }, [isPro, stats, aiInsight]);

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
    setActiveTooltip({ label, value, x: e.clientX, y: e.clientY });
  };

  return (
    <div className={`animate-fade-in pb-24 max-w-6xl mx-auto relative ${isPro ? 'pro-theme' : ''}`}>
      {/* Tooltip */}
      {activeTooltip && (
          <div className="fixed z-[1000] pointer-events-none bg-slate-900 dark:bg-slate-800 text-white px-3 py-2 rounded-xl shadow-2xl border border-white/10 animate-in fade-in zoom-in duration-200"
            style={{ left: activeTooltip.x + 15, top: activeTooltip.y - 40, transform: 'translate(-50%, -100%)' }}>
              <div className="text-[9px] font-black uppercase tracking-widest opacity-60">{activeTooltip.label}</div>
              <div className="text-xs font-bold">{activeTooltip.value}</div>
          </div>
      )}

      {/* HEADER AVEC AI INSIGHT POUR PRO */}
      <header className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <IconSparkles className={`w-5 h-5 ${isPro ? 'text-amber-500 animate-pulse' : 'text-primary'}`} />
                    <span className={`text-[10px] font-black uppercase tracking-[0.3em] ${isPro ? 'text-amber-500' : 'text-slate-500'}`}>
                        {isPro ? 'MAKER PRO INTELLIGENCE' : 'Analyse Standard'}
                    </span>
                </div>
                <h2 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">Focus <span className="italic font-light">Engine.</span></h2>
            </div>
            
            <div onClick={() => setShowScoreExplainer(true)} className={`cursor-pointer px-8 py-5 rounded-[2rem] border transition-all duration-500 hover:scale-105 active:scale-95 ${isPro ? 'bg-amber-500 text-white border-amber-400 shadow-xl shadow-amber-500/20' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/5 shadow-sm'}`}>
                <div className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Focus Score</div>
                <div className="text-4xl font-black tracking-tighter">{stats.focusScore}<span className="text-sm opacity-40 ml-1">/100</span></div>
            </div>
        </div>

        {isPro && (
            <div className="relative group overflow-hidden bg-gradient-to-r from-amber-500 to-orange-600 p-[1px] rounded-[2rem] shadow-2xl shadow-amber-500/10">
                <div className="bg-slate-900/90 backdrop-blur-3xl p-6 rounded-[1.95rem] flex items-center gap-6">
                    <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center shrink-0">
                        <IconSparkles className="w-6 h-6 text-amber-500" />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">Coach IA Pro</h4>
                        {isInsightLoading ? (
                            <div className="flex gap-1 items-center">
                                <div className="w-1.5 h-1.5 bg-amber-500/40 rounded-full animate-bounce"></div>
                                <div className="w-1.5 h-1.5 bg-amber-500/40 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                <div className="w-1.5 h-1.5 bg-amber-500/40 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                            </div>
                        ) : (
                            <p className="text-sm text-slate-200 font-medium italic leading-relaxed">"{aiInsight || 'Analyse en cours...'}"</p>
                        )}
                    </div>
                </div>
            </div>
        )}
      </header>

      {/* GRILLE ANALYTIQUE */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <MetricCard 
            title="Charge Mentale" 
            value={stats.wipCount} 
            max={MAX_IN_PROGRESS} 
            isPro={isPro}
            sub={stats.wipCount > MAX_IN_PROGRESS ? "Surcharge cognitive détectée" : "Flux de travail optimal"}
            status={stats.wipCount > MAX_IN_PROGRESS ? 'warning' : 'success'}
            icon={<IconAlertTriangle className="w-4 h-4" />}
        />
        <MetricCard 
            title="Efficience Réelle" 
            value={`${stats.efficiency}%`} 
            isPro={isPro}
            sub="Ratio Réel vs Estimé"
            status={stats.efficiency > 90 ? 'success' : 'neutral'}
            icon={<IconTarget className="w-4 h-4" />}
        />
        <MetricCard 
            title="Volume Global" 
            value={`${stats.totalFocusHours}h`} 
            isPro={isPro}
            sub={`${stats.totalPomodoros} Sessions Focus`}
            status="neutral"
            icon={<IconClock className="w-4 h-4" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* REPARTITION PROJETS */}
        <div className={`p-10 rounded-[2.5rem] border transition-all ${isPro ? 'bg-slate-900 border-amber-500/20 shadow-xl' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/5'}`}>
            <h3 className={`text-[10px] font-black uppercase tracking-widest mb-8 flex items-center gap-2 ${isPro ? 'text-amber-500' : 'text-slate-500'}`}>
                <IconLayout className="w-4 h-4" /> Allocation des ressources
            </h3>
            <div className="space-y-7">
                {sortedProjects.map((p, i) => (
                    <div key={i} className="group cursor-default" onMouseMove={(e) => handleMouseMove(e, p.name, `${p.time}h focus`)}>
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200 group-hover:text-primary transition-colors">{p.name}</span>
                            <span className="text-xs font-mono font-bold text-slate-400">{p.time}h</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden p-0.5">
                            <div className={`h-full rounded-full transition-all duration-1000 ${isPro ? 'bg-amber-500' : 'bg-primary'}`} style={{ width: `${p.percent}%` }}></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* ACTIVITÉ HORAIRE */}
        <div className={`p-10 rounded-[2.5rem] border transition-all ${isPro ? 'bg-slate-900 border-amber-500/20 shadow-xl' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/5'}`}>
            <h3 className={`text-[10px] font-black uppercase tracking-widest mb-8 ${isPro ? 'text-amber-500' : 'text-slate-500'}`}>Densité Chronologique</h3>
            <div className="flex items-end justify-between h-40 gap-1.5 pt-4">
                {stats.hourlyActivity.map((count, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-3 h-full justify-end group cursor-default" onMouseMove={(e) => handleMouseMove(e, `${i}h`, `${count} complétions`)}>
                        <div className={`w-full rounded-t-xl transition-all duration-500 group-hover:scale-x-110 ${count > 0 ? (isPro ? 'bg-amber-500 shadow-lg shadow-amber-500/20' : 'bg-primary') : 'bg-slate-100 dark:bg-white/5'}`} 
                             style={{ height: `${(count / maxHourly) * 100}%` }}></div>
                        <span className={`text-[8px] font-mono transition-opacity ${i % 4 === 0 ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>{i}h</span>
                    </div>
                ))}
            </div>
        </div>

        {/* SECTION PRO EXCLUSIVE : PERFORMANCE FORECAST & VELOCITY */}
        {isPro && (
            <div className="lg:col-span-2 p-12 rounded-[3rem] bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/30 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-12 opacity-10">
                    <IconSparkles className="w-32 h-32 text-amber-500" />
                </div>
                
                <h3 className="text-xs font-black text-amber-500 uppercase tracking-widest mb-10 flex items-center gap-2">
                    <IconTarget className="w-4 h-4" /> Vitesse de Production Hebdomadaire
                </h3>
                
                <div className="grid grid-cols-7 gap-6">
                    {stats.dayActivity.map((count, i) => (
                        <div key={i} className="flex flex-col items-center group cursor-default" onMouseMove={(e) => handleMouseMove(e, days[i], `${count} livraisons`)}>
                            <div className="w-full bg-white/5 rounded-3xl h-48 relative overflow-hidden mb-4 border border-white/5 group-hover:border-amber-500/30 transition-colors">
                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-amber-600 to-amber-400 transition-all duration-1000 group-hover:shadow-[0_0_30px_rgba(245,158,11,0.4)]"
                                     style={{ height: `${(count / maxDaily) * 100}%` }}></div>
                            </div>
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-amber-500 transition-colors">{days[i].slice(0, 3)}</span>
                        </div>
                    ))}
                </div>

                <div className="mt-12 pt-10 border-t border-white/5 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2">Prédicteur Pro</div>
                        <div className="text-xl font-bold text-white">Maintenance Focus</div>
                        <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tighter">Vitesse stable de 1.4 items/jour</p>
                    </div>
                    <div>
                        <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2">Qualité Focus</div>
                        <div className="text-xl font-bold text-white">Haut Débit</div>
                        <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tighter">Taux de rejet estimé &lt; 5%</p>
                    </div>
                    <div className="flex flex-col items-end justify-center">
                        <div className="px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full text-amber-500 text-[10px] font-black uppercase tracking-widest">
                            Statut : Optimisé
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* Score Explainer Modal */}
      {showScoreExplainer && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center p-6">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setShowScoreExplainer(false)}></div>
            <div className="bg-white dark:bg-slate-900 border border-white/10 w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl relative animate-scale-up">
                <button onClick={() => setShowScoreExplainer(false)} className="absolute top-6 right-6 p-2 text-slate-400 hover:text-white transition-colors">
                    <IconX className="w-5 h-5" />
                </button>
                <div className="flex items-center gap-3 mb-6">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isPro ? 'bg-amber-500/20' : 'bg-primary/20'}`}>
                        <IconSparkles className={`w-5 h-5 ${isPro ? 'text-amber-500' : 'text-primary'}`} />
                    </div>
                    <h3 className="text-xl font-bold">Focus Score</h3>
                </div>
                <div className="space-y-6">
                    <div className="flex gap-4">
                        <IconCheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                        <div>
                            <h4 className="text-sm font-bold mb-1">Productivité (60 pts)</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">Score basé sur la validation de 3 tâches par jour. Statut : +{stats.productivityPoints.toFixed(0)} pts.</p>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <IconAlertTriangle className={`w-5 h-5 shrink-0 ${stats.wipCount > MAX_IN_PROGRESS ? 'text-red-500' : 'text-blue-500'}`} />
                        <div>
                            <h4 className="text-sm font-bold mb-1">Hygiène Cognitive (40 pts)</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">Bonus si vous travaillez sur moins de {MAX_IN_PROGRESS} tâches simultanément. Statut : +{stats.wipPoints} pts.</p>
                        </div>
                    </div>
                </div>
                <button onClick={() => setShowScoreExplainer(false)} className={`w-full mt-10 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${isPro ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/20' : 'bg-primary text-white shadow-lg shadow-primary/20'}`}>Compris</button>
            </div>
        </div>
      )}

      <style>{`
        .pro-theme .MetricCard { background: #0F172A; border-color: rgba(245, 158, 11, 0.2); }
      `}</style>
    </div>
  );
};

const MetricCard = ({ title, value, max, sub, status, icon, isPro }: any) => (
  <div className={`p-8 rounded-[2.5rem] border transition-all duration-300 group hover:shadow-2xl ${
      isPro 
      ? 'bg-slate-900 border-amber-500/20 hover:border-amber-500/40' 
      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/5 hover:border-primary/30'
  }`}>
      <div className="flex items-center justify-between mb-6">
          <h3 className={`text-[10px] font-black uppercase tracking-widest ${isPro ? 'text-amber-500' : 'text-slate-500'}`}>{title}</h3>
          <div className={`p-2 rounded-xl ${isPro ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-100 dark:bg-white/5 text-slate-400'}`}>{icon}</div>
      </div>
      <div className="flex items-end gap-2 mb-4">
          <div className="text-5xl font-black tracking-tighter group-hover:scale-105 transition-transform">{value}</div>
          {max && <div className="text-xs font-bold text-slate-400 pb-2">/ {max} Limit</div>}
      </div>
      <p className={`text-[10px] font-bold uppercase tracking-widest ${status === 'warning' ? 'text-red-500' : status === 'success' ? 'text-emerald-500' : 'text-slate-500 opacity-60'}`}>
          {sub}
      </p>
  </div>
);

export default AnalyticsView;
