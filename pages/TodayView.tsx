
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
      if (!id) return "Idée";
      return projects.find(p => p.id === id)?.name || "Projet";
  }

  // On ne prend que les 3 premières tâches "IN_PROGRESS"
  const inProgressItems = items
    .filter(i => i.state === ItemState.IN_PROGRESS && i.type !== ItemType.MINDMAP_NODE)
    .slice(0, MAX_IN_PROGRESS);

  // Construction des 3 slots
  const slots = Array(MAX_IN_PROGRESS).fill(null).map((_, index) => inProgressItems[index] || null);

  if (loading && items.length === 0) return (
    <div className="flex flex-col items-center justify-center h-96">
        <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="font-mono text-[10px] uppercase tracking-widest text-slate-500">Alignement des priorités...</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-20">
        <header className="text-center mb-16 pt-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 mb-6">
                <IconSparkles className="w-3 h-3 text-primary" />
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Focus 3taches</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-slate-900 dark:text-white mb-4 tracking-tighter">
                L'essentiel, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">uniquement.</span>
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg font-light max-w-md mx-auto">
                Trois slots. Trois priorités. Zéro distraction.
            </p>
        </header>

        {/* --- LE TRIPTYQUE DE FOCUS --- */}
        <section className="grid grid-cols-1 gap-8 mb-20">
            {slots.map((item, index) => (
                <div key={index} className="relative group">
                    {/* Numéro de slot en arrière-plan */}
                    <div className="absolute -left-8 top-1/2 -translate-y-1/2 text-8xl font-black text-slate-100 dark:text-white/[0.02] pointer-events-none select-none hidden lg:block">
                        0{index + 1}
                    </div>

                    {item ? (
                        <div className="transform transition-all duration-500 group-hover:scale-[1.01]">
                            <ItemCard 
                                item={item} 
                                projectName={getProjectName(item.projectId)} 
                                onUpdateState={handleStateUpdate}
                                onUpdateDetails={handleDetailUpdate}
                                onDelete={(id) => deleteItem(id)}
                            />
                        </div>
                    ) : (
                        <div 
                            onClick={() => onSelectProject('PROJECTS')} // On redirige vers les projets pour choisir
                            className="h-32 md:h-40 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-2xl flex flex-col items-center justify-center gap-3 group/slot cursor-pointer hover:border-primary/40 hover:bg-primary/[0.02] transition-all duration-300"
                        >
                            <div className="w-10 h-10 rounded-full border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-300 dark:text-slate-700 group-hover/slot:border-primary/50 group-hover/slot:text-primary transition-all">
                                <IconPlus className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 group-hover/slot:text-primary transition-colors">
                                Emplacement libre
                            </span>
                        </div>
                    )}
                </div>
            ))}
        </section>

        {/* --- SECTION SECONDAIRE : MISSIONS --- */}
        <section className="pt-12 border-t border-slate-200 dark:border-white/5">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                    <IconTarget className="w-4 h-4 text-slate-400" />
                    <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                        Missions Actives
                    </h3>
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.slice(0, 3).map((project) => (
                    <div 
                        key={project.id}
                        onClick={() => onSelectProject(project.id)}
                        className="p-4 rounded-xl bg-white/50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-primary/30 transition-all cursor-pointer group"
                    >
                        <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 group-hover:text-primary transition-colors truncate mb-1">
                            {project.name}
                        </h4>
                        <div className="w-full bg-slate-100 dark:bg-white/5 h-1 rounded-full overflow-hidden">
                             <div className="h-full bg-primary/40 w-1/3"></div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    </div>
  );
};

export default TodayView;
