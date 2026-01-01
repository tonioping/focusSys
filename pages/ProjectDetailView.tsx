
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { ItemState, ItemType, MAX_IN_PROGRESS, Item } from '../types';
import ItemCard from '../components/ItemCard';
import { IconPlus, IconClock, IconCalendar, IconEdit, IconCheckCircle, IconTrash, IconLayout, IconChevronLeft, IconChevronRight } from '../components/ui/Icons';
import { useData } from '../context/DataContext';

interface ProjectDetailViewProps {
    projectId: string;
    onBack: () => void;
}

const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ projectId, onBack }) => {
  const { projects, items: allItems, addItem, updateItem, deleteItem, notify, updateProject, deleteProject } = useData();
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemPriority, setNewItemPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  
  const inputRef = useRef<HTMLInputElement>(null);
  const project = projects.find(p => p.id === projectId);
  const items = allItems.filter(i => i.projectId === projectId);

  // Fonction utilitaire pour obtenir le lundi de la semaine d'une date donnée
  const getStartOfWeek = (d: Date) => {
      const date = new Date(d);
      const day = date.getDay();
      const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Ajuster au Lundi
      date.setDate(diff);
      date.setHours(0, 0, 0, 0);
      return date;
  };

  const [currentWeekStart, setCurrentWeekStart] = useState(() => getStartOfWeek(new Date()));

  const handleDeleteProject = async () => {
      if (window.confirm("Êtes-vous sûr de vouloir supprimer ce projet ? Toutes les tâches associées seront également supprimées. Cette action est irréversible.")) {
          await deleteProject(projectId);
          onBack();
      }
  };

  // Génération des jours de la semaine courante en fonction de la navigation
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
        const d = new Date(currentWeekStart);
        d.setDate(currentWeekStart.getDate() + i);
        return d;
    });
  }, [currentWeekStart]);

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

  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  useEffect(() => {
    if (isCreating && inputRef.current) {
        inputRef.current.focus();
        inputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isCreating]);

  const handleStateUpdate = (id: string, newState: ItemState) => {
    if (newState === ItemState.IN_PROGRESS) {
        const wipItemsCount = items.filter(i => i.state === ItemState.IN_PROGRESS).length;
        if (wipItemsCount >= MAX_IN_PROGRESS) {
            notify(`Limite de ${MAX_IN_PROGRESS} tâches en cours atteinte !`, "error");
            return;
        }
    }
    updateItem(id, { state: newState });
  };

  const handleDropOnDay = (e: React.DragEvent, date: Date) => {
    e.preventDefault();
    setDragOverColumn(null);
    const id = e.dataTransfer.getData('text/plain');
    if (id) {
        const item = items.find(i => i.id === id);
        
        // Si l'item n'est pas déjà en cours, on vérifie la limite WIP
        if (item && item.state !== ItemState.IN_PROGRESS) {
            const wipItemsCount = items.filter(i => i.state === ItemState.IN_PROGRESS).length;
            if (wipItemsCount >= MAX_IN_PROGRESS) {
                notify(`Limite de ${MAX_IN_PROGRESS} tâches en cours atteinte ! Impossible de planifier.`, "error");
                return;
            }
        }

        updateItem(id, { 
            dueDate: date.toISOString(),
            state: ItemState.IN_PROGRESS 
        });
        
        notify(`Planifiée et passée "En cours" pour le ${date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' })}`, "success");
    }
  };

  if (!project) return <div>Projet introuvable</div>;

  const visibleItems = items.filter(i => i.type !== ItemType.MINDMAP_NODE);
  
  // Séparer les items par colonne et par jour de planning
  const backlogItems = visibleItems.filter(i => (i.state === ItemState.BACKLOG || i.state === ItemState.READY) && !i.dueDate);
  const wipItems = visibleItems.filter(i => i.state === ItemState.IN_PROGRESS);
  const doneItems = visibleItems.filter(i => i.state === ItemState.DONE);

  return (
    <div className="animate-fade-in pb-24">
        <button onClick={onBack} className="group flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white mb-6 text-sm font-medium transition-colors">
            <span className="group-hover:-translate-x-1 transition-transform">&larr;</span> Retour aux projets
        </button>
        
        <header className="mb-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">{project.name}</h1>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={handleDeleteProject}
                            className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"
                            title="Supprimer le projet"
                        >
                            <IconTrash className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                
                <p className="text-slate-500 dark:text-slate-400 max-w-xl text-lg font-light leading-relaxed border-l-2 border-primary/30 pl-4">{project.objective}</p>
            </div>
            <button 
                onClick={() => setIsCreating(true)}
                className="bg-primary text-white px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-primary/20 shrink-0 hover:scale-105 active:scale-95"
            >
                <IconPlus className="w-5 h-5" />
                Nouvelle Tâche
            </button>
        </header>

        {/* --- SECTION PLANNING HEBDOMADAIRE (FRISE) --- */}
        <section className="mb-12">
            <div className="flex items-center gap-3 mb-6">
                <IconCalendar className="w-4 h-4 text-primary" />
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Planning Hebdomadaire</h3>
                
                {/* Navigation controls */}
                <div className="flex items-center gap-1 ml-4 bg-white/5 rounded-lg p-0.5 border border-white/5">
                  <button onClick={handlePrevWeek} className="p-1 hover:bg-white/10 rounded-md text-slate-400 hover:text-white transition-colors"><IconChevronLeft className="w-4 h-4" /></button>
                  <button onClick={handleToday} className="px-2 text-[10px] font-bold text-slate-400 hover:text-white transition-colors uppercase">Auj.</button>
                  <button onClick={handleNextWeek} className="p-1 hover:bg-white/10 rounded-md text-slate-400 hover:text-white transition-colors"><IconChevronRight className="w-4 h-4" /></button>
                </div>

                <div className="h-[1px] flex-1 bg-slate-200 dark:bg-white/5"></div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
                {weekDays.map((date, idx) => {
                    const dateStr = date.toDateString();
                    const isToday = new Date().toDateString() === dateStr;
                    const dayTasks = visibleItems.filter(i => i.dueDate && new Date(i.dueDate).toDateString() === dateStr);
                    
                    return (
                        <div 
                            key={idx}
                            onDragOver={(e) => { e.preventDefault(); setDragOverColumn(`day-${idx}`); }}
                            onDragLeave={() => setDragOverColumn(null)}
                            onDrop={(e) => handleDropOnDay(e, date)}
                            className={`min-h-[160px] rounded-2xl border p-3 flex flex-col transition-all duration-300 ${
                                isToday ? 'bg-primary/5 border-primary shadow-lg shadow-primary/5' : 'bg-white/50 dark:bg-slate-900/40 border-slate-200 dark:border-white/5'
                            } ${dragOverColumn === `day-${idx}` ? 'scale-[1.02] border-primary bg-primary/10' : ''}`}
                        >
                            <div className="flex justify-between items-center mb-3">
                                <span className={`text-[10px] font-black uppercase tracking-widest ${isToday ? 'text-primary' : 'text-slate-400'}`}>
                                    {dayNames[idx]} {date.getDate()}
                                </span>
                                {dayTasks.length > 0 && (
                                    <span className="text-[8px] font-bold bg-slate-100 dark:bg-white/10 px-1.5 py-0.5 rounded-full text-slate-500">
                                        {dayTasks.length}
                                    </span>
                                )}
                            </div>
                            
                            <div className="space-y-2 flex-1 overflow-y-auto max-h-[120px] custom-scrollbar">
                                {dayTasks.map(task => (
                                    <div 
                                        key={task.id} 
                                        className={`p-2 rounded-lg text-[10px] font-bold border truncate group relative ${
                                            task.state === ItemState.DONE 
                                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 opacity-50' 
                                            : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-white/5 text-slate-700 dark:text-slate-200'
                                        }`}
                                    >
                                        {task.title}
                                        <button 
                                            onClick={() => updateItem(task.id, { dueDate: null })}
                                            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-red-500 text-white rounded-full w-3 h-3 flex items-center justify-center"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                                {dayTasks.length === 0 && (
                                    <div className="flex-1 flex items-center justify-center border border-dashed border-slate-200 dark:border-white/5 rounded-xl opacity-20 group">
                                        <IconPlus className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors" />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>

        {/* --- INSTRUCTION FIXE WORKFLOW --- */}
        <div className="mb-8 flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
             <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <IconLayout className="w-5 h-5" />
                 </div>
                 <div>
                     <h4 className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Workflow Kanban</h4>
                     <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Glissez les cartes d'une colonne à l'autre pour faire progresser vos tâches.</p>
                 </div>
             </div>
             <div className="hidden md:flex items-center gap-2 text-[10px] font-bold text-slate-600 dark:text-slate-500 uppercase tracking-widest opacity-60">
                <span>Prêt</span>
                <span className="text-slate-700 dark:text-slate-300">→</span>
                <span>En cours</span>
                <span className="text-slate-700 dark:text-slate-300">→</span>
                <span>Terminé</span>
             </div>
        </div>

        {/* --- COLONNES KANBAN --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[500px]">
            {/* Backlog Column */}
            <div 
                onDragOver={(e) => { e.preventDefault(); setDragOverColumn('backlog'); }}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragOverColumn(null);
                    const id = e.dataTransfer.getData('text/plain');
                    if (id) {
                        updateItem(id, { state: ItemState.BACKLOG, dueDate: null });
                    }
                }}
                className={`flex flex-col rounded-2xl p-4 border transition-all duration-300 ${
                    dragOverColumn === 'backlog' 
                    ? 'bg-slate-100 dark:bg-slate-800/80 border-primary/50 shadow-xl' 
                    : 'bg-slate-50 dark:bg-slate-900/30 border-slate-200 dark:border-white/5'
                }`}
            >
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200 dark:border-white/5">
                     <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                        Backlog / Prêt
                     </h3>
                     <span className="text-xs font-mono text-slate-500 bg-slate-200 dark:bg-slate-900 px-2 py-1 rounded">{backlogItems.length}</span>
                </div>

                {isCreating && (
                    <form onSubmit={async (e) => {
                        e.preventDefault();
                        if(!newItemTitle.trim()) return;
                        await addItem({ title: newItemTitle, type: ItemType.TASK, projectId: projectId, priority: newItemPriority });
                        setNewItemTitle(''); setIsCreating(false);
                    }} className="mb-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-primary/50 shadow-lg animate-slide-up">
                         <input ref={inputRef} type="text" placeholder="Titre..." className="w-full bg-transparent border-b border-slate-300 dark:border-slate-600 pb-2 mb-4 text-sm text-slate-900 dark:text-white focus:outline-none" value={newItemTitle} onChange={(e) => setNewItemTitle(e.target.value)} />
                         <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setIsCreating(false)} className="text-xs text-slate-500">Annuler</button>
                            <button type="submit" className="text-xs text-white bg-primary font-bold px-3 py-1.5 rounded-lg shadow-md">Ajouter</button>
                         </div>
                    </form>
                )}

                <div className="space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar">
                    {backlogItems.map(item => (
                        <ItemCard key={item.id} item={item} onUpdateState={handleStateUpdate} onUpdateDetails={(id, d) => updateItem(id, d)} onDelete={deleteItem} />
                    ))}
                    {backlogItems.length === 0 && !isCreating && (
                        <div className="py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-center opacity-30 text-xs">Colonne vide</div>
                    )}
                </div>
            </div>

            {/* In Progress Column */}
            <div 
                onDragOver={(e) => { e.preventDefault(); setDragOverColumn('wip'); }}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragOverColumn(null);
                    const id = e.dataTransfer.getData('text/plain');
                    if (id) handleStateUpdate(id, ItemState.IN_PROGRESS);
                }}
                className={`flex flex-col rounded-2xl p-4 border transition-all duration-300 ${
                    dragOverColumn === 'wip' 
                    ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-500/50 shadow-xl' 
                    : 'bg-gradient-to-b from-blue-50/20 to-transparent dark:from-blue-900/10 dark:to-transparent border-blue-100 dark:border-blue-500/10'
                }`}
            >
                 <div className="flex items-center justify-between mb-6 pb-3">
                    <h3 className="text-xs font-bold text-blue-500 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        En cours
                    </h3>
                    <span className="text-xs font-mono text-blue-600 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded">{wipItems.length}/{MAX_IN_PROGRESS}</span>
                 </div>
                 
                 <div className="space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar">
                    {wipItems.map(item => (
                         <ItemCard key={item.id} item={item} onUpdateState={handleStateUpdate} onUpdateDetails={(id, d) => updateItem(id, d)} onDelete={deleteItem} />
                    ))}
                 </div>
            </div>

            {/* Done Column */}
            <div 
                onDragOver={(e) => { e.preventDefault(); setDragOverColumn('done'); }}
                onDragLeave={() => setDragOverColumn(null)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragOverColumn(null);
                    const id = e.dataTransfer.getData('text/plain');
                    if (id) handleStateUpdate(id, ItemState.DONE);
                }}
                className={`flex flex-col rounded-2xl p-4 border transition-all duration-300 ${
                    dragOverColumn === 'done' 
                    ? 'bg-emerald-50 dark:bg-emerald-900/30 border-emerald-500/50 shadow-xl' 
                    : 'bg-slate-50 dark:bg-slate-900/30 border-slate-200 dark:border-white/5'
                }`}
            >
                 <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200 dark:border-white/5">
                    <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                        Terminé
                    </h3>
                    <span className="text-xs font-mono text-slate-500 bg-slate-200 dark:bg-slate-900 px-2 py-1 rounded">{doneItems.length}</span>
                 </div>
                 <div className="space-y-3 opacity-60 hover:opacity-100 transition-opacity overflow-y-auto flex-1 pr-1 custom-scrollbar">
                    {doneItems.map(item => (
                         <ItemCard key={item.id} item={item} onUpdateState={handleStateUpdate} onUpdateDetails={(id, d) => updateItem(id, d)} onDelete={deleteItem} />
                    ))}
                 </div>
            </div>
        </div>
    </div>
  );
};

export default ProjectDetailView;
