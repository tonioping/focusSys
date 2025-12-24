
import React, { useState } from 'react';
import { Item, ItemState, ItemType, Project } from '../types';
import { IconCheckCircle, IconTrash, IconEdit, IconX, IconFolderPlus, IconSparkles } from './ui/Icons';
import { useData } from '../context/DataContext';
import { decomposeTaskWithGemini } from '../services/geminiService';

interface ItemCardProps {
  item: Item;
  projects?: Project[];
  projectName?: string | null;
  isCompact?: boolean;
  onUpdateState: (id: string, newState: ItemState) => void;
  onUpdateDetails: (id: string, details: Partial<Item>) => void;
  onDelete?: (id: string) => void;
}

const ItemCard: React.FC<ItemCardProps> = ({ item, projects = [], projectName, isCompact = false, onUpdateState, onUpdateDetails, onDelete }) => {
  const { addItem, notify } = useData();
  const [isEditing, setIsEditing] = useState(false);
  const [isAttaching, setIsAttaching] = useState(false);
  const [isDecomposing, setIsDecomposing] = useState(false);
  
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDesc, setEditDesc] = useState(item.description || '');
  const [editPriority, setEditPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>(item.priority);

  const handleSaveEdit = (e: React.FormEvent) => {
      e.preventDefault();
      onUpdateDetails(item.id, { 
        title: editTitle, 
        description: editDesc,
        priority: editPriority 
      });
      setIsEditing(false);
  };

  const handleSmartDecompose = async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isDecomposing) return;
      
      setIsDecomposing(true);
      try {
          const subTasks = await decomposeTaskWithGemini(item.title, item.description);
          
          if (subTasks && subTasks.length > 0) {
              for (const sub of subTasks) {
                  await addItem({
                      title: sub.title,
                      description: sub.description,
                      type: item.type, // Garder le même type (Idée ou Tâche)
                      projectId: item.projectId,
                      priority: item.priority,
                      state: ItemState.BACKLOG
                  });
              }
              notify(`${subTasks.length} sous-étapes générées par l'IA.`, "success");
          } else {
              notify("Gemini n'a pas pu diviser cette tâche.", "info");
          }
      } catch (err: any) {
          console.error(err);
          notify("Échec de la décomposition IA. Vérifiez votre clé API.", "error");
      } finally {
          setIsDecomposing(false);
      }
  };

  const handleAttachProject = (projectId: string) => {
      onUpdateDetails(item.id, { 
          projectId, 
          type: ItemType.TASK, 
          state: ItemState.BACKLOG 
      });
      setIsAttaching(false);
  };

  const priorityColors = {
      HIGH: 'text-red-500 bg-red-500/10',
      MEDIUM: 'text-orange-500 bg-orange-500/10',
      LOW: 'text-slate-400 bg-slate-400/10'
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', item.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  if (isEditing) {
      return (
        <div className="bg-white dark:bg-slate-900 border border-primary/50 rounded-2xl p-6 shadow-2xl animate-fade-in z-50 relative">
            <form onSubmit={handleSaveEdit}>
                <div className="flex justify-between mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Édition</span>
                    <button type="button" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-white transition-colors"><IconX className="w-4 h-4" /></button>
                </div>
                
                <input 
                    type="text" 
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-white/10 pb-2 text-lg font-bold text-slate-900 dark:text-white focus:outline-none mb-4"
                    autoFocus
                />

                <div className="flex items-center gap-2 mb-6">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mr-2">Priorité:</span>
                    {(['LOW', 'MEDIUM', 'HIGH'] as const).map((p) => (
                        <button
                            key={p}
                            type="button"
                            onClick={() => setEditPriority(p)}
                            className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all ${
                                editPriority === p 
                                ? (p === 'HIGH' ? 'bg-red-500 text-white' : p === 'MEDIUM' ? 'bg-orange-500 text-white' : 'bg-slate-500 text-white')
                                : 'bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>

                <textarea 
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Notes additionnelles..."
                    className="w-full bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-sm text-slate-600 dark:text-slate-300 focus:outline-none min-h-[100px] mb-6"
                />
                
                <div className="flex justify-end gap-3">
                    <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 text-xs font-bold text-slate-500 uppercase tracking-widest hover:text-slate-700 transition-colors">Annuler</button>
                    <button type="submit" className="px-6 py-2 bg-primary text-white text-xs font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">Enregistrer</button>
                </div>
            </form>
        </div>
      );
  }

  return (
    <div 
        draggable 
        onDragStart={handleDragStart}
        className="group relative cursor-grab active:cursor-grabbing"
    >
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl opacity-0 group-hover:opacity-100 transition duration-500 blur-sm"></div>
        <div className={`relative bg-white dark:bg-slate-900/40 backdrop-blur-md border border-slate-200 dark:border-white/5 rounded-2xl transition-all group-active:scale-[0.98] ${isCompact ? 'p-3' : 'p-5'}`}>
            <div className="flex items-start gap-3">
                <button
                    onClick={() => onUpdateState(item.id, item.state === ItemState.DONE ? ItemState.IN_PROGRESS : ItemState.DONE)}
                    className={`mt-1 shrink-0 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                        item.state === ItemState.DONE 
                        ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]' 
                        : 'border-2 border-slate-200 dark:border-white/10 text-transparent hover:border-primary hover:text-primary/50'
                    }`}
                >
                    <IconCheckCircle className="w-4 h-4" />
                </button>

                <div className="flex-1 min-w-0">
                    {!isCompact && (
                        <div className="flex items-center gap-3 mb-1.5 flex-wrap pointer-events-none">
                            {projectName && (
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest truncate max-w-[150px]">
                                    {projectName}
                                </span>
                            )}
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest ${priorityColors[item.priority] || priorityColors.MEDIUM}`}>
                                {item.priority}
                            </span>
                        </div>
                    )}
                    
                    <h3 className={`text-base font-bold transition-colors pointer-events-none ${item.state === ItemState.DONE ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-200'}`}>
                        {item.title}
                    </h3>
                    
                    {item.description && !isCompact && (
                        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1 italic font-light leading-relaxed pointer-events-none">
                            {item.description}
                        </p>
                    )}

                    {/* ACTIONS HORIZONTALES (Mode Compact) */}
                    {isCompact && (
                        <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-2 opacity-40 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => setIsEditing(true)} className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors" title="Éditer">
                                    <IconEdit className="w-3.5 h-3.5" />
                                </button>
                                
                                {item.state !== ItemState.DONE && (
                                    <button 
                                        onClick={handleSmartDecompose} 
                                        disabled={isDecomposing}
                                        className={`p-1 transition-all ${isDecomposing ? 'text-primary animate-pulse' : 'text-slate-400 hover:text-primary hover:scale-125'}`}
                                        title="Décomposer avec l'IA"
                                    >
                                        <IconSparkles className="w-3.5 h-3.5" />
                                    </button>
                                )}

                                {!item.projectId && projects.length > 0 && (
                                    <div className="relative">
                                        <button 
                                            onClick={() => setIsAttaching(!isAttaching)} 
                                            className={`p-1 transition-colors ${isAttaching ? 'text-primary' : 'text-slate-400 hover:text-primary'}`}
                                            title="Rattacher à un projet"
                                        >
                                            <IconFolderPlus className="w-3.5 h-3.5" />
                                        </button>
                                        {isAttaching && (
                                            <div className="absolute left-0 top-6 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-slide-up">
                                                <div className="max-h-40 overflow-y-auto">
                                                    {projects.map(p => (
                                                        <button 
                                                            key={p.id}
                                                            onClick={() => handleAttachProject(p.id)}
                                                            className="w-full text-left px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-primary/10 hover:text-primary transition-colors truncate"
                                                        >
                                                            {p.name}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {onDelete && (
                                    <button onClick={() => onDelete(item.id)} className="p-1 text-slate-400 hover:text-red-500 transition-colors" title="Supprimer">
                                        <IconTrash className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>
                            <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest ${priorityColors[item.priority] || priorityColors.MEDIUM}`}>
                                {item.priority}
                            </span>
                        </div>
                    )}
                </div>

                {/* ACTIONS VERTICALES (Mode Standard) */}
                {!isCompact && (
                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setIsEditing(true)} className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors" title="Éditer">
                            <IconEdit className="w-4 h-4" />
                        </button>
                        
                        {item.state !== ItemState.DONE && (
                            <button 
                                onClick={handleSmartDecompose} 
                                disabled={isDecomposing}
                                className={`p-2 transition-all ${isDecomposing ? 'text-primary animate-pulse' : 'text-slate-400 hover:text-primary hover:scale-125'}`}
                                title="Décomposer avec l'IA"
                            >
                                <IconSparkles className="w-4 h-4" />
                            </button>
                        )}

                        {!item.projectId && projects.length > 0 && (
                            <div className="relative">
                                <button 
                                    onClick={() => setIsAttaching(!isAttaching)} 
                                    className={`p-2 transition-colors ${isAttaching ? 'text-primary' : 'text-slate-400 hover:text-primary'}`}
                                    title="Rattacher à un projet"
                                >
                                    <IconFolderPlus className="w-4 h-4" />
                                </button>
                                {isAttaching && (
                                    <div className="absolute right-0 top-10 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-slide-up">
                                        <div className="p-2 border-b border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-slate-900/50">
                                            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500">Choisir un projet</p>
                                        </div>
                                        <div className="max-h-40 overflow-y-auto">
                                            {projects.map(p => (
                                                <button 
                                                    key={p.id}
                                                    onClick={() => handleAttachProject(p.id)}
                                                    className="w-full text-left px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-primary/10 hover:text-primary transition-colors truncate"
                                                >
                                                    {p.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        {onDelete && (
                            <button onClick={() => onDelete(item.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Supprimer">
                                <IconTrash className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                )}
            </div>

            {!isCompact && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between pointer-events-none">
                    <div className="flex gap-4">
                        {item.state !== ItemState.IN_PROGRESS && item.state !== ItemState.DONE && (
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest opacity-60">
                                {item.projectId ? 'Prêt pour focus' : 'Hors projet'}
                            </span>
                        )}
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{item.type}</span>
                </div>
            )}
        </div>
    </div>
  );
};

export default ItemCard;
