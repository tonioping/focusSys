
import React, { useState, memo } from 'react';
import { Item, ItemState, ItemType, Project } from '../types';
import { IconCheckCircle, IconTrash, IconEdit, IconX, IconFolderPlus, IconClock } from './ui/Icons';

interface ItemCardProps {
  item: Item;
  projects?: Project[];
  projectName?: string | null;
  isCompact?: boolean;
  onUpdateState: (id: string, newState: ItemState) => void;
  onUpdateDetails: (id: string, details: Partial<Item>) => void;
  onDelete?: (id: string) => void;
}

const ItemCard = memo(({ item, projects = [], projectName, isCompact = false, onUpdateState, onUpdateDetails, onDelete }: ItemCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isAttaching, setIsAttaching] = useState(false);
  
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDesc, setEditDesc] = useState(item.description || '');
  const [editPriority, setEditPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>(item.priority);
  const [editEstimated, setEditEstimated] = useState(item.estimatedTime?.toString() || '');

  // Identifier si c'est une tâche de projet (pour le tooltip Kanban)
  const isProjectTask = !!item.projectId;

  const handleSaveEdit = (e: React.FormEvent) => {
      e.preventDefault();
      onUpdateDetails(item.id, { 
        title: editTitle, 
        description: editDesc,
        priority: editPriority,
        estimatedTime: editEstimated ? parseInt(editEstimated) : undefined
      });
      setIsEditing(false);
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete && window.confirm("Supprimer définitivement cet élément ?")) {
      onDelete(item.id);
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
      HIGH: 'text-red-500 bg-red-500/10 border-red-500/20',
      MEDIUM: 'text-orange-500 bg-orange-500/10 border-orange-500/20',
      LOW: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
  };

  if (isEditing) {
      return (
          <div className="bg-surface border border-primary/50 p-6 rounded-2xl shadow-xl animate-scale-up z-50 relative">
              <form onSubmit={handleSaveEdit}>
                  <div className="flex justify-between items-center mb-6">
                    <span className="text-[10px] font-black uppercase tracking-widest text-primary">Édition Item</span>
                    <button type="button" onClick={() => setIsEditing(false)} className="p-1 hover:bg-black/10 rounded-lg"><IconX className="w-4 h-4" /></button>
                  </div>
                  
                  <input autoFocus className="w-full bg-background border border-white/10 rounded-xl p-3 text-sm font-bold mb-4 focus:outline-none focus:ring-2 focus:ring-primary/20" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                  <textarea className="w-full bg-background border border-white/10 rounded-xl p-3 text-sm mb-4 h-24 focus:outline-none focus:ring-2 focus:ring-primary/20" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Détails techniques..." />
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                      <div>
                          <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400 mb-2">Priorité</label>
                          <div className="flex gap-2">
                              {(['LOW', 'MEDIUM', 'HIGH'] as const).map(p => (
                                  <button key={p} type="button" onClick={() => setEditPriority(p)} className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all ${editPriority === p ? priorityColors[p] : 'border-transparent text-slate-400 opacity-40 hover:opacity-100'}`}>{p}</button>
                              ))}
                          </div>
                      </div>
                      <div>
                          <label className="block text-[8px] font-black uppercase tracking-widest text-slate-400 mb-2">Estimation (min)</label>
                          <input type="number" className="w-full bg-background border border-white/10 rounded-lg p-2 text-xs font-mono" value={editEstimated} onChange={(e) => setEditEstimated(e.target.value)} placeholder="Ex: 45" />
                      </div>
                  </div>

                  <div className="flex gap-3">
                      <button type="submit" className="flex-1 bg-primary text-white py-3 rounded-xl text-sm font-bold shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all">Enregistrer</button>
                      {onDelete && <button type="button" onClick={handleDeleteClick} className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500/20 transition-colors"><IconTrash className="w-5 h-5" /></button>}
                  </div>
              </form>
          </div>
      );
  }

  return (
    <div 
      draggable
      onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
      className={`group relative flex flex-col bg-surface border border-white/5 rounded-2xl transition-all duration-300 hover:shadow-2xl hover:border-primary/20 hover:-translate-y-1 ${isCompact ? 'p-3' : 'p-5'} ${item.state === ItemState.DONE ? 'opacity-60' : ''}`}
    >
      {/* DRAG TOOLTIP - Uniquement pour les tâches de projet (Kanban) */}
      {isProjectTask && (
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 pointer-events-none z-[60]">
              <div className="bg-slate-900 text-white text-[9px] font-bold py-1.5 px-3 rounded-xl shadow-xl border border-white/10 whitespace-nowrap flex items-center gap-2 backdrop-blur-md">
                 <div className="grid grid-cols-2 gap-0.5 opacity-50">
                     <div className="w-0.5 h-0.5 bg-white rounded-full"></div>
                     <div className="w-0.5 h-0.5 bg-white rounded-full"></div>
                     <div className="w-0.5 h-0.5 bg-white rounded-full"></div>
                     <div className="w-0.5 h-0.5 bg-white rounded-full"></div>
                     <div className="w-0.5 h-0.5 bg-white rounded-full"></div>
                     <div className="w-0.5 h-0.5 bg-white rounded-full"></div>
                 </div>
                 <span>Glisser : Prêt → En cours → Fini</span>
              </div>
              <div className="w-2 h-2 bg-slate-900 transform rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2 border-b border-r border-white/10"></div>
          </div>
      )}

      <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider border ${priorityColors[item.priority]}`}>{item.priority}</span>
                  {projectName && <span className="text-[9px] font-mono font-bold text-primary/60 truncate uppercase tracking-widest">/ {projectName}</span>}
                  {item.estimatedTime && (
                      <span className="flex items-center gap-1 text-[8px] font-mono text-slate-400 bg-black/20 px-1.5 py-0.5 rounded">
                        <IconClock className="w-2 h-2" /> {item.estimatedTime}m
                      </span>
                  )}
              </div>
              <h4 className={`font-bold leading-snug text-slate-900 dark:text-white truncate ${isCompact ? 'text-xs' : 'text-sm'}`}>{item.title}</h4>
          </div>
          
          <div className="flex items-center gap-1">
              {onDelete && (
                <button 
                  onClick={handleDeleteClick} 
                  className="p-1.5 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                  title="Supprimer"
                >
                  <IconTrash className="w-4 h-4" />
                </button>
              )}
              <button 
                onClick={() => setIsEditing(true)} 
                className="p-1.5 text-slate-400 hover:text-primary transition-colors opacity-0 group-hover:opacity-100"
                title="Modifier"
              >
                <IconEdit className="w-4 h-4" />
              </button>
              <button 
                  onClick={() => onUpdateState(item.id, item.state === ItemState.DONE ? ItemState.BACKLOG : ItemState.DONE)} 
                  className={`p-1.5 transition-all rounded-lg ${item.state === ItemState.DONE ? 'text-emerald-500 bg-emerald-500/10' : 'text-slate-400 hover:text-emerald-500 hover:bg-emerald-500/10'}`}
                  title={item.state === ItemState.DONE ? "Rétablir" : "Terminer"}
              >
                  <IconCheckCircle className="w-5 h-5" />
              </button>
          </div>
      </div>

      {!isCompact && item.description && (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">{item.description}</p>
      )}

      {!item.projectId && (
          <div className={`${isCompact ? 'mt-2' : 'mt-4'} pt-2 border-t border-white/5`}>
              <button 
                onClick={() => setIsAttaching(!isAttaching)}
                className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors"
              >
                  <IconFolderPlus className="w-3 h-3" /> Attacher à un projet
              </button>
              
              {isAttaching && (
                  <div className="mt-3 grid grid-cols-1 gap-2 animate-slide-up">
                      {projects.map(p => (
                          <button key={p.id} onClick={() => handleAttachProject(p.id)} className="text-left px-3 py-2 text-[10px] font-bold bg-black/20 hover:bg-primary hover:text-white rounded-lg transition-all truncate">
                              {p.name}
                          </button>
                      ))}
                      <button onClick={() => setIsAttaching(false)} className="text-center py-2 text-[8px] font-black uppercase text-slate-500">Annuler</button>
                  </div>
              )}
          </div>
      )}
    </div>
  );
});

export default ItemCard;
