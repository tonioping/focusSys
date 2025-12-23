
import React from 'react';
import { ItemState, ItemType, MAX_IN_PROGRESS, Item } from '../types';
import ItemCard from '../components/ItemCard';
import { IconPlus, IconTarget, IconLayout } from '../components/ui/Icons';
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

  // On récupère les 3 premières tâches en cours
  const inProgressItems = items
    .filter(i => i.state === ItemState.IN_PROGRESS && i.type !== ItemType.MINDMAP_NODE)
    .slice(0, MAX_IN_PROGRESS);

  // On crée un tableau fixe de 3 slots pour le design
  const slots = Array(MAX_IN_PROGRESS).fill(null).map((_, index) => inProgressItems[index] || null);

  if (loading && items.length === 0) return (
    <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="w-5 h-5 border border-slate-300 dark:border-white/10 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-slate-400">Synchronisation</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto animate-fade-in pb-20 px-4 md:px-0">
        <header className="mb-16 pt-8">
            <div className="flex flex-col items-start gap-1">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-primary/60">Tableau de bord</span>
                <h2 className="text-3xl font-light text-slate-900 dark:text-white tracking-tight">
                    Focus <span className="font-semibold italic">Quotidien.</span>
                </h2>
            </div>
        </header>

        {/* --- SECTION DES 3 TACHES --- */}
        <section className="mb-20">
            <div className="flex items-center gap-3 mb-8">
                <IconTarget className="w-4 h-4 text-primary/40" />
                <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Les 3 Priorités</h3>
                <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/5"></div>
            </div>

            <div className="space-y-4">
                {slots.map((item, index) => (
                    <div key={index} className="relative group">
                        <div className="absolute -left-8 top-1/2 -translate-y-1/2 hidden md:block">
                            <span className="font-mono text-[10px] text-slate-300 dark:text-white/10">0{index + 1}</span>
                        </div>
                        {item ? (
                            <ItemCard 
                                item={item} 
                                projectName={getProjectName(item.projectId)} 
                                onUpdateState={handleStateUpdate}
                                onUpdateDetails={handleDetailUpdate}
                                onDelete={deleteItem}
                            />
                        ) : (
                            <div 
                                onClick={() => onSelectProject('PROJECTS')}
                                className="cursor-pointer py-8 px-6 border border-dashed border-slate-200 dark:border-white/5 rounded-2xl flex items-center justify-center hover:border-primary/20 hover:bg-primary/[0.01] transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <IconPlus className="w-4 h-4 text-slate-300 group-hover:text-primary/40" />
                                    <span className="text-xs font-medium text-slate-400 group-hover:text-primary/40 tracking-wide">Assigner une tâche prioritaire</span>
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
                
                {/* Bouton Voir tout */}
                <div 
                    onClick={() => onSelectProject('PROJECTS')}
                    className="border border-slate-200 dark:border-white/5 rounded-2xl p-6 flex items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 transition-colors group"
                >
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 group-hover:text-primary transition-colors">Voir tous les projets</span>
                </div>
            </div>
        </section>
    </div>
  );
};

export default TodayView;
