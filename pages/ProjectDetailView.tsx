
import React, { useEffect, useState, useRef } from 'react';
import { db } from '../services/storage';
import { generateProjectTasks } from '../services/geminiService';
import { Item, ItemState, ItemType, Project, MAX_IN_PROGRESS } from '../types';
import ItemCard from '../components/ItemCard';
import { IconAlertTriangle, IconPlus, IconSparkles } from '../components/ui/Icons';

interface ProjectDetailViewProps {
    projectId: string;
    onBack: () => void;
}

const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({ projectId, onBack }) => {
  const [project, setProject] = useState<Project | undefined>(undefined);
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ItemState | null>(null);
  
  // Create Item State
  const [isCreating, setIsCreating] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Ref for auto-scroll to input
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchData = async () => {
        const p = await db.getProject(projectId);
        const i = await db.getItemsByProject(projectId);
        setProject(p);
        setItems(i);
    };
    fetchData();
  }, [projectId]);

  useEffect(() => {
    if (isCreating && inputRef.current) {
        inputRef.current.focus();
        inputRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isCreating]);

  const refreshItems = async () => {
    const i = await db.getItemsByProject(projectId);
    setItems(i);
  };

  const handleStateUpdate = async (id: string, newState: ItemState) => {
    try {
        setError(null);
        await db.updateItem(id, { state: newState });
        await refreshItems();
    } catch (err: any) {
        setError(err.message);
        setTimeout(() => setError(null), 4000);
    }
  };

  const handleDetailUpdate = async (id: string, details: Partial<Item>) => {
      await db.updateItem(id, details);
      await refreshItems();
  };

  const handleDeleteItem = async (id: string) => {
      try {
          await db.deleteItem(id);
          // Optimistic update
          setItems(prev => prev.filter(i => i.id !== id));
      } catch (err: any) {
          setError("Erreur lors de la suppression: " + err.message);
          refreshItems();
      }
  };

  const handleCreateItem = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!newItemTitle.trim()) return;

      await db.createItem({
          title: newItemTitle,
          description: '',
          type: ItemType.TASK,
          projectId: projectId,
          priority: 'MEDIUM',
          dueDate: null
      });

      setNewItemTitle('');
      setIsCreating(false);
      await refreshItems();
  };

  const handleGeneratePlan = async () => {
      if (!project) return;
      setIsGenerating(true);
      setError(null);
      
      try {
          const suggestions = await generateProjectTasks(project.name, project.objective);
          
          if (suggestions.length === 0) {
              setError("L'IA n'a pas pu générer de tâches. Vérifiez votre clé API.");
          } else {
              // Création séquentielle pour éviter les problèmes de race condition en DB locale simulée ou Supabase
              for (const title of suggestions) {
                  await db.createItem({
                      title: title,
                      description: 'Généré par Gemini',
                      type: ItemType.TASK,
                      projectId: projectId,
                      priority: 'MEDIUM',
                      dueDate: null
                  });
              }
              await refreshItems();
          }
      } catch (err: any) {
          setError("Erreur lors de la génération : " + err.message);
      } finally {
          setIsGenerating(false);
      }
  };

  // --- Drag and Drop Handlers ---
  const handleDragOver = (e: React.DragEvent, state: ItemState) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== state) {
        setDragOverColumn(state);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
      setDragOverColumn(null);
  }

  const handleDrop = (e: React.DragEvent, state: ItemState) => {
    e.preventDefault();
    setDragOverColumn(null);
    const id = e.dataTransfer.getData('text/plain');
    if (id) {
        handleStateUpdate(id, state);
    }
  };

  if (!project) return <div>Projet introuvable</div>;

  // Filtrage : On exclut les éléments de type MINDMAP_NODE de la liste des tâches
  const visibleItems = items.filter(i => i.type !== ItemType.MINDMAP_NODE);
  
  const backlogItems = visibleItems.filter(i => i.state === ItemState.BACKLOG || i.state === ItemState.READY);
  const wipItems = visibleItems.filter(i => i.state === ItemState.IN_PROGRESS);
  const doneItems = visibleItems.filter(i => i.state === ItemState.DONE);

  return (
    <div className="animate-fade-in pb-12">
        <button onClick={onBack} className="group flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white mb-6 text-sm font-medium transition-colors">
            <span className="group-hover:-translate-x-1 transition-transform">&larr;</span> Retour aux projets
        </button>
        
        <header className="mb-10 flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
                <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">{project.name}</h1>
                <p className="text-slate-500 dark:text-slate-400 max-w-xl text-lg font-light leading-relaxed border-l-2 border-primary/30 pl-4">{project.objective}</p>
            </div>
            <button 
                onClick={() => setIsCreating(true)}
                className="bg-white dark:bg-white text-slate-900 px-5 py-3 rounded-xl text-sm font-bold flex items-center gap-2 transition-all shadow-lg shadow-black/5 dark:shadow-white/10 shrink-0 hover:scale-105 active:scale-95"
            >
                <IconPlus className="w-5 h-5" />
                Nouvelle Tâche
            </button>
        </header>

         {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-200 p-4 rounded-xl flex items-center space-x-3 mb-8 backdrop-blur-md animate-slide-up">
                <IconAlertTriangle className="w-6 h-6 text-red-500" />
                <span className="font-medium">{error}</span>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-300px)] min-h-[500px]">
            
            {/* Backlog Column */}
            <div 
                onDragOver={(e) => handleDragOver(e, ItemState.BACKLOG)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, ItemState.BACKLOG)}
                className={`flex flex-col rounded-2xl p-4 border transition-all duration-300 ${
                    dragOverColumn === ItemState.BACKLOG 
                    ? 'bg-slate-100 dark:bg-slate-800/80 border-primary/50 shadow-[0_0_20px_rgba(139,92,246,0.1)]' 
                    : 'bg-slate-50 dark:bg-slate-900/30 border-slate-200 dark:border-white/5'
                }`}
            >
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200 dark:border-white/5">
                     <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-600"></span>
                        En attente
                     </h3>
                     <span className="text-xs font-mono text-slate-600 dark:text-slate-600 bg-slate-200 dark:bg-slate-900 px-2 py-1 rounded">{backlogItems.length}</span>
                </div>

                {isCreating && (
                    <form onSubmit={handleCreateItem} className="mb-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-primary/50 shadow-[0_0_15px_rgba(139,92,246,0.2)] animate-slide-up">
                         <input 
                            ref={inputRef}
                            type="text" 
                            placeholder="Titre de la tâche..." 
                            className="w-full bg-transparent border-b border-slate-300 dark:border-slate-600 pb-2 mb-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-primary placeholder-slate-400 dark:placeholder-slate-500"
                            value={newItemTitle}
                            onChange={(e) => setNewItemTitle(e.target.value)}
                        />
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => setIsCreating(false)} className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white px-3 py-1.5 transition-colors">Annuler</button>
                            <button type="submit" className="text-xs text-white bg-primary hover:bg-primary/90 font-bold px-3 py-1.5 rounded-lg transition-colors">Ajouter</button>
                        </div>
                    </form>
                )}

                <div className="space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar">
                    {backlogItems.map(item => (
                        <ItemCard 
                            key={item.id} 
                            item={item} 
                            onUpdateState={handleStateUpdate}
                            onUpdateDetails={handleDetailUpdate}
                            onDelete={handleDeleteItem}
                        />
                    ))}
                    
                    {/* Empty State with AI Generator */}
                    {backlogItems.length === 0 && !isCreating && (
                        <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-xl space-y-4">
                            <p className="text-xs text-slate-500">Aucune tâche pour le moment.</p>
                            <button 
                                onClick={handleGeneratePlan}
                                disabled={isGenerating}
                                className="group relative flex items-center gap-2 bg-gradient-to-br from-fuchsia-600 to-purple-700 hover:from-fuchsia-500 hover:to-purple-600 text-white px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-wait"
                            >
                                {isGenerating ? (
                                    <>
                                        <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Génération...</span>
                                    </>
                                ) : (
                                    <>
                                        <IconSparkles className="w-4 h-4 animate-pulse" />
                                        <span>Générer un Plan avec IA</span>
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* In Progress Column */}
            <div 
                onDragOver={(e) => handleDragOver(e, ItemState.IN_PROGRESS)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, ItemState.IN_PROGRESS)}
                className={`flex flex-col rounded-2xl p-4 border transition-all duration-300 ${
                    dragOverColumn === ItemState.IN_PROGRESS
                    ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.2)]' 
                    : 'bg-gradient-to-b from-blue-50/50 to-transparent dark:from-blue-900/10 dark:to-transparent border-blue-200 dark:border-blue-500/20'
                }`}
            >
                 <div className="flex items-center justify-between mb-6 pb-3 border-b border-blue-200 dark:border-blue-500/20">
                    <h3 className="text-xs font-bold text-blue-500 dark:text-blue-400 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        En cours
                    </h3>
                    <span className="text-xs font-mono text-blue-600 dark:text-blue-300 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded border border-blue-200 dark:border-blue-500/30">{wipItems.length}/{MAX_IN_PROGRESS}</span>
                 </div>
                 
                 <div className="space-y-3 overflow-y-auto flex-1 pr-1 custom-scrollbar">
                    {wipItems.map(item => (
                         <ItemCard 
                            key={item.id} 
                            item={item} 
                            onUpdateState={handleStateUpdate}
                            onUpdateDetails={handleDetailUpdate}
                            onDelete={handleDeleteItem}
                        />
                    ))}
                     {wipItems.length === 0 && (
                        <div className="text-xs text-slate-400 dark:text-slate-600 text-center py-10 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-xl opacity-50">
                            Rien en cours
                        </div>
                    )}
                 </div>
            </div>

            {/* Done Column */}
            <div 
                onDragOver={(e) => handleDragOver(e, ItemState.DONE)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, ItemState.DONE)}
                className={`flex flex-col rounded-2xl p-4 border transition-all duration-300 ${
                    dragOverColumn === ItemState.DONE
                    ? 'bg-slate-100 dark:bg-slate-800/80 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                    : 'bg-slate-50 dark:bg-slate-900/30 border-slate-200 dark:border-white/5'
                }`}
            >
                 <div className="flex items-center justify-between mb-6 pb-3 border-b border-slate-200 dark:border-white/5">
                    <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                        Terminé
                    </h3>
                    <span className="text-xs font-mono text-slate-600 dark:text-slate-600 bg-slate-200 dark:bg-slate-900 px-2 py-1 rounded">{doneItems.length}</span>
                 </div>
                 <div className="space-y-3 opacity-60 hover:opacity-100 transition-opacity duration-300 overflow-y-auto flex-1 pr-1 custom-scrollbar">
                    {doneItems.map(item => (
                         <ItemCard 
                            key={item.id} 
                            item={item} 
                            onUpdateState={handleStateUpdate}
                            onUpdateDetails={handleDetailUpdate}
                            onDelete={handleDeleteItem}
                        />
                    ))}
                    {doneItems.length === 0 && (
                        <div className="text-xs text-slate-400 dark:text-slate-600 text-center py-10 border-2 border-dashed border-slate-300 dark:border-slate-800 rounded-xl opacity-50">
                            Vide
                        </div>
                    )}
                 </div>
            </div>
        </div>
    </div>
  );
};

export default ProjectDetailView;
