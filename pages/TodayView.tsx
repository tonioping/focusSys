
import React from 'react';
import { ItemState, ItemType, MAX_IN_PROGRESS, Item } from '../types';
import ItemCard from '../components/ItemCard';
import { IconPlus, IconSparkles, IconTarget } from '../components/ui/Icons';
import { useData } from '../context/DataContext';

interface TodayViewProps {
    onSelectProject: (id: string) => void;
}

const TodayView: React.FC<TodayViewProps> = ({ onSelectProject }) => {
  const { items, projects, loading, updateItem, deleteItem } = useData();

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

  const inProgressItems = items
    .filter(i => i.state === ItemState.IN_PROGRESS && i.type !== ItemType.MINDMAP_NODE)
    .slice(0, MAX_IN_PROGRESS);

  const slots = Array(MAX_IN_PROGRESS).fill(null).map((_, index) => inProgressItems[index] || null);

  if (loading && items.length === 0) return (
    <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-6 h-6 border border-slate-300 dark:border-white/10 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-slate-400">Système en attente</p>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto animate-fade-in pb-20">
        <header className="mb-16 pt-12">
            <div className="flex flex-col items-start">
                <div className="flex items-center gap-3 mb-2">
                    <span className="text-[9px] font-black uppercase tracking-[0.4em] text-primary/60">Focus 3taches</span>
                    <div className="h-[1px] w-8 bg-primary/20"></div>
                </div>
                <h2 className="text-3xl font-light text-slate-900 dark:text-white tracking-tight">
                    Votre horizon <span className="font-semibold">immédiat.</span>
                </h2>
            </div>
        </header>

        {/* --- LE TRIPTYQUE MINIMALISTE --- */}
        <section className="space-y-6 mb-24">
            {slots.map((item, index) => (
                <div key={index} className="relative">
                    <div className="absolute -left-12 top-1/2 -translate-y-1/2 hidden lg:block">
                        <span className="font-mono text-[10px] text-slate-300 dark:text-white/10 tracking-widest">0{index + 1}</span>
                    </div>

                    {item ? (
                        <ItemCard 
                            item={item} 
                            projectName={getProjectName(item.projectId)} 
                            onUpdateState={handleStateUpdate}
                            onUpdateDetails={handleDetailUpdate}
                            onDelete={(id) => deleteItem(id)}
                        />
                    ) : (
                        <div 
                            onClick={() => onSelectProject('PROJECTS')}
                            className="group cursor-pointer py-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between hover:border-primary/20 transition-colors"
                        >
                            <div className="flex items-center gap-6">
                                <span className="lg:hidden font-mono text-[10px] text-slate-300 dark:text-white/10">0{index + 1}</span>
                                <span className="text-sm font-light text-slate-400 dark:text-slate-600 group-hover:text-primary/40 transition-colors tracking-wide italic">
                                    Emplacement disponible pour un nouvel objectif...
                                </span>
                            </div>
                            <IconPlus className="w-4 h-4 text-slate-200 dark:text-white/5 group-hover:text-primary/40 transition-colors" />
                        </div>
                    )}
                </div>
            ))}
        </section>

        {/* --- MISSIONS (DISCRET) --- */}
        <section className="pt-12 border-t border-slate-100 dark:border-white/5 opacity-60 hover:opacity-100 transition-opacity">
            <h3 className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.3em] mb-8">
                Contextes Actifs
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
                {projects.slice(0, 3).map((project) => (
                    <div 
                        key={project.id}
                        onClick={() => onSelectProject(project.id)}
                        className="group cursor-pointer"
                    >
                        <h4 className="text-[11px] font-bold text-slate-600 dark:text-slate-400 group-hover:text-primary transition-colors mb-2 truncate uppercase tracking-wider">
                            {project.name}
                        </h4>
                        <div className="w-full bg-slate-100 dark:bg-white/5 h-[1px]">
                             <div className="h-full bg-primary/40 w-1/4 transition-all group-hover:w-full duration-1000"></div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    </div>
  );
};

export default TodayView;
