
import React from 'react';
import { ItemState, ItemType, Item } from '../types';
import ItemCard from '../components/ItemCard';
import { IconTarget, IconClock, IconSparkles } from '../components/ui/Icons';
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

  const inProgressItems = items.filter(
    i => i.state === ItemState.IN_PROGRESS && i.type !== ItemType.MINDMAP_NODE
  );

  const upcomingItems = items.filter(
    i => (i.state === ItemState.READY || i.state === ItemState.BACKLOG) && 
    i.type !== ItemType.MINDMAP_NODE
  ).slice(0, 5);

  if (loading && items.length === 0) return (
    <div className="flex flex-col items-center justify-center h-96">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="text-xs font-mono uppercase tracking-widest text-slate-500">Chargement du flux...</p>
    </div>
  );

  return (
    <div className="animate-fade-in max-w-4xl mx-auto pb-20">
        <header className="mb-12">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Tableau de bord</h2>
            <p className="text-slate-500 dark:text-slate-400">Gérez vos priorités et avancez sur vos missions.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Section Gauche : Flux de travail */}
            <div className="lg:col-span-2 space-y-10">
                <section>
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <IconTarget className="w-4 h-4 text-primary" />
                            Actions en cours
                        </h3>
                        <span className="text-[10px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                            {inProgressItems.length} active{inProgressItems.length > 1 ? 's' : ''}
                        </span>
                    </div>

                    <div className="space-y-4">
                        {inProgressItems.length > 0 ? (
                            inProgressItems.map(item => (
                                <ItemCard 
                                    key={item.id} 
                                    item={item} 
                                    projectName={getProjectName(item.projectId)} 
                                    onUpdateState={handleStateUpdate}
                                    onUpdateDetails={handleDetailUpdate}
                                    onDelete={deleteItem}
                                />
                            ))
                        ) : (
                            <div className="p-10 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-2xl text-center">
                                <p className="text-sm text-slate-400 italic">Aucune action en cours. Sélectionnez une tâche du backlog pour commencer.</p>
                            </div>
                        )}
                    </div>
                </section>

                <section>
                    <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-6">
                        <IconClock className="w-4 h-4 text-slate-400" />
                        Prochainement
                    </h3>
                    <div className="space-y-3 opacity-80 hover:opacity-100 transition-opacity">
                        {upcomingItems.map(item => (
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
            </div>

            {/* Section Droite : Projets / Contexte */}
            <div className="space-y-8">
                <section className="bg-white/50 dark:bg-slate-900/40 border border-slate-200 dark:border-white/5 rounded-2xl p-6">
                    <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6">Missions Actives</h3>
                    <div className="space-y-4">
                        {projects.slice(0, 5).map(project => (
                            <div 
                                key={project.id}
                                onClick={() => onSelectProject(project.id)}
                                className="group cursor-pointer p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                            >
                                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary truncate transition-colors">{project.name}</h4>
                                <div className="mt-2 w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
                                    <div className="bg-primary h-full w-1/3"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <div className="bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-3 text-primary">
                        <IconSparkles className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-wider">Astuce Focus</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        Limitez vos tâches "En cours" à 3 maximum pour maintenir une productivité optimale et réduire la charge mentale.
                    </p>
                </div>
            </div>
        </div>
    </div>
  );
};

export default TodayView;
