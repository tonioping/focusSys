
import React, { useMemo } from 'react';
import { Item, ItemState } from '../types';
import { IconTarget, IconSparkles, IconClock } from './ui/Icons';

interface FocusStatsProps {
  items: Item[];
}

const FocusStats: React.FC<FocusStatsProps> = ({ items }) => {
  const stats = useMemo(() => {
    const now = new Date();
    const today = now.toDateString();
    
    // Groupement par jour pour la heatmap et le streak
    const dailyData: Record<string, number> = {};
    let totalFocusSeconds = 0;
    let totalPomodoros = 0;

    items.forEach(item => {
        if (item.state === ItemState.DONE && item.updatedAt) {
            const date = new Date(item.updatedAt).toDateString();
            dailyData[date] = (dailyData[date] || 0) + 1;
        }
        totalFocusSeconds += (item.focusTime || 0);
        totalPomodoros += (item.pomodoroCount || 0);
    });

    // Calcul du streak
    let currentStreak = 0;
    let d = new Date();
    while (dailyData[d.toDateString()] >= 1) { // Au moins 1 tâche pour maintenir le streak
        currentStreak++;
        d.setDate(d.getDate() - 1);
    }

    // Données pour la heatmap (dernières 4 semaines)
    const heatmap = [];
    for (let i = 27; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const count = dailyData[date.toDateString()] || 0;
        heatmap.push({ date: date.toLocaleDateString(), count });
    }

    return {
        currentStreak,
        totalFocusHours: Math.round(totalFocusSeconds / 3600),
        totalPomodoros,
        heatmap,
        completionRate: items.length > 0 ? Math.round((items.filter(i => i.state === ItemState.DONE).length / items.length) * 100) : 0
    };
  }, [items]);

  return (
    <div className="mt-16 space-y-8 animate-fade-in">
        <div className="flex items-center gap-3">
            <IconSparkles className="w-4 h-4 text-primary/40" />
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Performance Global</h3>
            <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/5"></div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Streak" value={`${stats.currentStreak} Jours`} sub="Activité continue" icon="🔥" />
            <StatCard label="Focus" value={`${stats.totalFocusHours}h`} sub="Temps de travail" icon="⏱️" />
            <StatCard label="Pomodoros" value={stats.totalPomodoros} sub="Cycles complets" icon="🍅" />
            <StatCard label="Complétion" value={`${stats.completionRate}%`} sub="Total tâches" icon="📈" />
        </div>

        {/* Heatmap Section */}
        <div className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-2xl p-6">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6 flex justify-between">
                <span>Intensité Focus (4 dernières semaines)</span>
                <span className="text-slate-400 font-normal">Total: {stats.heatmap.reduce((a, b) => a + b.count, 0)} items</span>
            </h4>
            
            <div className="grid grid-cols-7 gap-2">
                {stats.heatmap.map((day, i) => (
                    <div 
                        key={i} 
                        title={`${day.date}: ${day.count} tâches`}
                        className={`aspect-square rounded-[4px] transition-all duration-500 hover:scale-110 cursor-help ${
                            day.count === 0 ? 'bg-slate-100 dark:bg-white/5' :
                            day.count === 1 ? 'bg-primary/20' :
                            day.count === 2 ? 'bg-primary/40' :
                            day.count === 3 ? 'bg-primary/70 shadow-[0_0_8px_rgba(139,92,246,0.3)]' :
                            'bg-primary shadow-[0_0_12px_rgba(139,92,246,0.5)]'
                        }`}
                    />
                ))}
            </div>
            
            <div className="mt-6 flex items-center justify-end gap-2">
                <span className="text-[8px] text-slate-400 uppercase font-bold">Moins</span>
                <div className="flex gap-1">
                    {[0, 1, 2, 3, 4].map(l => (
                        <div key={l} className={`w-2 h-2 rounded-[2px] ${
                            l === 0 ? 'bg-slate-100 dark:bg-white/5' :
                            l === 1 ? 'bg-primary/20' :
                            l === 2 ? 'bg-primary/40' :
                            l === 3 ? 'bg-primary/70' : 'bg-primary'
                        }`} />
                    ))}
                </div>
                <span className="text-[8px] text-slate-400 uppercase font-bold">Plus</span>
            </div>
        </div>
    </div>
  );
};

const StatCard = ({ label, value, sub, icon }: any) => (
    <div className="bg-white/50 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-2xl p-5 hover:border-primary/30 transition-all group">
        <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
            <span className="text-sm grayscale group-hover:grayscale-0 transition-all">{icon}</span>
        </div>
        <div className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{value}</div>
        <div className="text-[9px] text-slate-400 font-medium italic">{sub}</div>
    </div>
);

export default FocusStats;
