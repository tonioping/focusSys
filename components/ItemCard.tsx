
import React, { useState } from 'react';
import { Item, ItemState, ItemType } from '../types';
import { IconCheckCircle, IconCircle, IconSparkles, IconTrash, IconEdit, IconX } from './ui/Icons';
import { refineItemWithGemini } from '../services/geminiService';

interface ItemCardProps {
  item: Item;
  projectName?: string;
  onUpdateState: (id: string, newState: ItemState) => void;
  onUpdateDetails: (id: string, details: Partial<Item>) => void;
  onDelete?: (id: string) => void;
}

const ItemCard: React.FC<ItemCardProps> = ({ item, projectName, onUpdateState, onUpdateDetails, onDelete }) => {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  
  // Edit Mode State
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDesc, setEditDesc] = useState(item.description || '');
  const [editPriority, setEditPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>(item.priority);

  const handleEnhance = async () => {
    setIsEnhancing(true);
    setAiSuggestion(null);
    const result = await refineItemWithGemini(item);
    setAiSuggestion(result);
    setIsEnhancing(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
      e.preventDefault();
      onUpdateDetails(item.id, {
          title: editTitle,
          description: editDesc,
          priority: editPriority
      });
      setIsEditing(false);
  };

  const cancelEdit = () => {
      setEditTitle(item.title);
      setEditDesc(item.description || '');
      setEditPriority(item.priority);
      setIsEditing(false);
  };

  const handleDelete = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (onDelete && window.confirm("Êtes-vous sûr de vouloir supprimer cet élément ?")) {
          onDelete(item.id);
      }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', item.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const getTranslatedType = (type: ItemType) => {
      switch(type) {
          case ItemType.TASK: return 'TÂCHE';
          case ItemType.IDEA: return 'IDÉE';
          case ItemType.DECISION: return 'DÉCISION';
          case ItemType.MEETING: return 'RÉUNION';
          case ItemType.BLOCKER: return 'BLOQUANT';
          case ItemType.MINDMAP_NODE: return 'NOTE';
          default: return type;
      }
  };

  const getTypeStyles = (type: ItemType) => {
    switch (type) {
      case ItemType.TASK: return 'text-blue-300 bg-blue-500 bg-opacity-10 border-blue-500 border-opacity-20';
      case ItemType.IDEA: return 'text-fuchsia-300 bg-fuchsia-500 bg-opacity-10 border-fuchsia-500 border-opacity-20';
      case ItemType.BLOCKER: return 'text-red-300 bg-red-500 bg-opacity-10 border-red-500 border-opacity-20';
      case ItemType.DECISION: return 'text-amber-300 bg-amber-500 bg-opacity-10 border-amber-500 border-opacity-20';
      case ItemType.MEETING: return 'text-emerald-300 bg-emerald-500 bg-opacity-10 border-emerald-500 border-opacity-20';
      case ItemType.MINDMAP_NODE: return 'text-slate-400 bg-slate-500 bg-opacity-10 border-slate-500 border-opacity-20';
      default: return 'text-slate-400 border-slate-700';
    }
  };

  const getPriorityDots = (p: string) => {
    if (p === 'HIGH') return <div className="flex gap-0.5"><div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div><div className="w-1.5 h-1.5 rounded-full bg-red-500"></div><div className="w-1.5 h-1.5 rounded-full bg-red-500"></div></div>;
    if (p === 'MEDIUM') return <div className="flex gap-0.5"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div><div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div><div className="w-1.5 h-1.5 rounded-full bg-slate-700 dark:bg-slate-600"></div></div>;
    return <div className="flex gap-0.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div><div className="w-1.5 h-1.5 rounded-full bg-slate-700 dark:bg-slate-600"></div><div className="w-1.5 h-1.5 rounded-full bg-slate-700 dark:bg-slate-600"></div></div>;
  };

  // --- RENDER: EDIT MODE ---
  if (isEditing) {
      return (
        <div className="relative bg-white dark:bg-slate-900 border border-primary/50 rounded-xl p-4 shadow-xl z-10 animate-fade-in">
            <form onSubmit={handleSaveEdit}>
                <div className="mb-3">
                    <input 
                        type="text" 
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-white/10 rounded-lg p-2 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-primary mb-2"
                        placeholder="Titre de la tâche"
                        autoFocus
                    />
                    <textarea 
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-white/10 rounded-lg p-2 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:border-primary min-h-[60px]"
                        placeholder="Description (optionnel)"
                    />
                </div>
                <div className="flex items-center justify-between">
                    <select 
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value as any)}
                        className="bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-white/10 text-slate-700 dark:text-white text-xs rounded-lg px-2 py-1 focus:outline-none focus:border-primary"
                    >
                        <option value="LOW">Basse</option>
                        <option value="MEDIUM">Moyenne</option>
                        <option value="HIGH">Haute</option>
                    </select>
                    <div className="flex gap-2">
                        <button type="button" onClick={cancelEdit} className="p-1.5 text-slate-500 hover:text-red-400">
                            <IconX className="w-4 h-4" />
                        </button>
                        <button type="submit" className="px-3 py-1.5 bg-primary text-white rounded-lg text-xs font-bold hover:bg-primary/90">
                            Sauvegarder
                        </button>
                    </div>
                </div>
            </form>
        </div>
      );
  }

  // --- RENDER: VIEW MODE ---
  return (
    <div 
      draggable="true"
      onDragStart={handleDragStart}
      className="group relative transition-all duration-300 hover:-translate-y-1 cursor-grab active:cursor-grabbing"
    >
      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-secondary rounded-xl opacity-0 group-hover:opacity-30 blur transition duration-500"></div>
      
      <div className="relative bg-white dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200 dark:border-white/5 rounded-xl p-4 shadow-sm dark:shadow-xl hover:shadow-lg dark:hover:shadow-2xl hover:border-primary/20 transition-all">
        <div className="flex items-start justify-between">
          <div className="flex-1 pr-4">
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-[10px] font-bold font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${getTypeStyles(item.type)}`}>
                {getTranslatedType(item.type)}
              </span>
              {projectName && (
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                      • {projectName}
                  </span>
              )}
              <div className="ml-auto md:ml-2">
                 {getPriorityDots(item.priority)}
              </div>
            </div>
            
            <h3 className={`text-sm font-medium mb-1 transition-colors ${item.state === ItemState.DONE ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-slate-100 group-hover:text-primary dark:group-hover:text-white'}`}>
                {item.title}
            </h3>
            
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {item.description || <span className="italic opacity-50">Pas de description</span>}
            </p>
          </div>

          <div className="flex items-center gap-2 pl-2 flex-col md:flex-row">
            {/* Action Buttons Group */}
            <div className="flex flex-col gap-1 md:flex-row md:items-center">
                {/* Edit Button */}
                <button
                    onClick={() => setIsEditing(true)}
                    className="text-slate-400 hover:text-blue-500 transition-all opacity-0 group-hover:opacity-100 p-1"
                    title="Éditer"
                >
                    <IconEdit className="w-4 h-4" />
                </button>

                 {/* Delete Button */}
                {onDelete && (
                    <button
                        onClick={handleDelete}
                        className="text-slate-400 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 p-1"
                        title="Supprimer"
                    >
                        <IconTrash className="w-4 h-4" />
                    </button>
                )}
            </div>

            {/* Complete Checkbox/Button */}
            <div className="mt-2 md:mt-0">
                {item.state !== ItemState.DONE && (
                <button
                    onClick={() => onUpdateState(item.id, ItemState.DONE)}
                    className="text-slate-400 hover:text-emerald-500 transition-all transform hover:scale-110 active:scale-95"
                    title="Terminer"
                >
                    <IconCircle className="w-6 h-6" />
                </button>
                )}
                {item.state === ItemState.DONE && (
                <span className="text-emerald-500 animate-fade-in drop-shadow-emerald">
                    <IconCheckCircle className="w-6 h-6" />
                </span>
                )}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
          <div className="flex space-x-3">
              {item.state === ItemState.BACKLOG && (
                  <button 
                      onClick={() => onUpdateState(item.id, ItemState.IN_PROGRESS)}
                      className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-primary transition-colors flex items-center gap-1 group/btn">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-600 group-hover/btn:bg-primary transition-colors"></span>
                      Démarrer
                  </button>
              )}
               {item.state === ItemState.IN_PROGRESS && (
                  <button 
                      onClick={() => onUpdateState(item.id, ItemState.BACKLOG)}
                      className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-orange-400 transition-colors flex items-center gap-1 group/btn">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 group-hover/btn:bg-orange-400 transition-colors animate-pulse"></span>
                      Pause
                  </button>
              )}
               {item.state === ItemState.DONE && (
                  <button 
                      onClick={() => onUpdateState(item.id, ItemState.IN_PROGRESS)}
                      className="text-xs font-medium text-slate-500 hover:text-blue-400 transition-colors flex items-center gap-1 group/btn">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 group-hover/btn:bg-blue-400 transition-colors"></span>
                      Reprendre
                  </button>
              )}
          </div>
          
          <button 
              onClick={handleEnhance}
              disabled={isEnhancing}
              className={`flex items-center space-x-1.5 text-xs px-2.5 py-1 rounded-md transition-all border border-transparent ${
                  isEnhancing 
                  ? 'text-slate-500 cursor-wait bg-slate-100 dark:bg-slate-800' 
                  : 'text-fuchsia-600 dark:text-fuchsia-300 bg-fuchsia-50 dark:bg-fuchsia-500/5 hover:bg-fuchsia-100 dark:hover:bg-fuchsia-500/10'
              }`}
          >
              <IconSparkles className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-spin' : ''}`} />
              <span>{isEnhancing ? 'IA...' : 'Boost IA'}</span>
          </button>
        </div>

        {aiSuggestion && (
          <div className="mt-3 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 rounded-lg p-3 border border-fuchsia-500/30 text-xs shadow-inner animate-slide-up">
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-200 dark:border-white/5">
                  <div className="flex items-center gap-2">
                      <IconSparkles className="w-3 h-3 text-fuchsia-500" />
                      <span className="text-fuchsia-600 dark:text-fuchsia-400 font-bold tracking-wide">CONSEIL GEMINI</span>
                  </div>
                  <button onClick={() => setAiSuggestion(null)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">✕</button>
              </div>
              <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed font-light">{aiSuggestion}</div>
              <div className="mt-3 flex justify-end">
                  <button 
                      onClick={() => {
                          onUpdateDetails(item.id, { description: aiSuggestion });
                          setAiSuggestion(null);
                      }}
                      className="px-3 py-1.5 bg-fuchsia-600 hover:bg-fuchsia-500 text-white rounded shadow-lg text-[10px] font-bold tracking-wide transition-all hover:scale-105">
                      APPLIQUER
                  </button>
              </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemCard;
