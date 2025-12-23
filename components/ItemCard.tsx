
import React, { useState } from 'react';
import { Item, ItemState, ItemType } from '../types';
import { IconCheckCircle, IconCircle, IconSparkles, IconTrash, IconEdit, IconX } from './ui/Icons';
import { refineItemWithGemini } from '../services/geminiService';

interface ItemCardProps {
  item: Item;
  projectName?: string | null;
  onUpdateState: (id: string, newState: ItemState) => void;
  onUpdateDetails: (id: string, details: Partial<Item>) => void;
  onDelete?: (id: string) => void;
}

const ItemCard: React.FC<ItemCardProps> = ({ item, projectName, onUpdateState, onUpdateDetails, onDelete }) => {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDesc, setEditDesc] = useState(item.description || '');

  const handleEnhance = async () => {
    setIsEnhancing(true);
    const result = await refineItemWithGemini(item);
    setAiSuggestion(result);
    setIsEnhancing(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
      e.preventDefault();
      onUpdateDetails(item.id, { title: editTitle, description: editDesc });
      setIsEditing(false);
  };

  const priorityColors = {
      HIGH: 'text-red-500 bg-red-500/10',
      MEDIUM: 'text-orange-500 bg-orange-500/10',
      LOW: 'text-slate-400 bg-slate-400/10'
  };

  if (isEditing) {
      return (
        <div className="bg-white dark:bg-slate-900 border border-primary/50 rounded-2xl p-6 shadow-2xl animate-fade-in z-50 relative">
            <form onSubmit={handleSaveEdit}>
                <div className="flex justify-between mb-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Édition de l'objet</span>
                    <button type="button" onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-white"><IconX className="w-4 h-4" /></button>
                </div>
                <input 
                    type="text" 
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-transparent border-b border-slate-200 dark:border-white/10 pb-2 text-lg font-bold text-slate-900 dark:text-white focus:outline-none mb-4"
                    autoFocus
                />
                <textarea 
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder="Description détaillée..."
                    className="w-full bg-slate-50 dark:bg-white/5 rounded-xl p-4 text-sm text-slate-600 dark:text-slate-300 focus:outline-none min-h-[100px] mb-6"
                />
                <div className="flex justify-end gap-3">
                    <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 text-xs font-bold text-slate-500 uppercase tracking-widest">Annuler</button>
                    <button type="submit" className="px-6 py-2 bg-primary text-white text-xs font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20">Mettre à jour</button>
                </div>
            </form>
        </div>
      );
  }

  return (
    <div className="group relative">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl opacity-0 group-hover:opacity-100 transition duration-500 blur-sm"></div>
        <div className="relative bg-white dark:bg-slate-900/40 backdrop-blur-md border border-slate-200 dark:border-white/5 rounded-2xl p-5 transition-all">
            <div className="flex items-start gap-4">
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
                    <div className="flex items-center gap-3 mb-1.5 flex-wrap">
                        {projectName && (
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest truncate max-w-[150px]">
                                {projectName}
                            </span>
                        )}
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest ${priorityColors[item.priority] || priorityColors.MEDIUM}`}>
                            {item.priority}
                        </span>
                    </div>
                    
                    <h3 className={`text-base font-bold transition-colors ${item.state === ItemState.DONE ? 'text-slate-400 line-through' : 'text-slate-800 dark:text-slate-200'}`}>
                        {item.title}
                    </h3>
                    
                    {item.description && (
                        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-1 italic font-light">
                            {item.description}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                        onClick={handleEnhance}
                        disabled={isEnhancing}
                        className="p-2 text-slate-400 hover:text-primary transition-colors"
                        title="Améliorer via IA"
                    >
                        <IconSparkles className={`w-4 h-4 ${isEnhancing ? 'animate-spin' : ''}`} />
                    </button>
                    <button onClick={() => setIsEditing(true)} className="p-2 text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
                        <IconEdit className="w-4 h-4" />
                    </button>
                    {onDelete && (
                        <button onClick={() => onDelete(item.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                            <IconTrash className="w-4 h-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Barre d'état contextuelle */}
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                <div className="flex gap-4">
                    {item.state !== ItemState.IN_PROGRESS && item.state !== ItemState.DONE && (
                        <button 
                            onClick={() => onUpdateState(item.id, ItemState.IN_PROGRESS)}
                            className="text-[10px] font-bold text-primary hover:underline uppercase tracking-widest"
                        >
                            Démarrer
                        </button>
                    )}
                    {item.state === ItemState.IN_PROGRESS && (
                        <button 
                            onClick={() => onUpdateState(item.id, ItemState.BACKLOG)}
                            className="text-[10px] font-bold text-slate-400 hover:text-orange-400 uppercase tracking-widest"
                        >
                            Mettre en attente
                        </button>
                    )}
                </div>
                <span className="text-[10px] font-mono text-slate-400">{item.type}</span>
            </div>

            {aiSuggestion && (
                <div className="mt-4 p-4 bg-primary/5 rounded-xl border border-primary/20 animate-slide-up">
                    <div className="flex justify-between mb-2">
                        <span className="text-[10px] font-bold text-primary uppercase">Suggestion IA</span>
                        <button onClick={() => setAiSuggestion(null)} className="text-slate-400 hover:text-slate-600">✕</button>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 italic mb-4">"{aiSuggestion}"</p>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => { onUpdateDetails(item.id, { title: aiSuggestion }); setAiSuggestion(null); }}
                            className="text-[10px] font-bold bg-primary text-white px-3 py-1.5 rounded-lg"
                        >
                            Appliquer
                        </button>
                        <button onClick={() => setAiSuggestion(null)} className="text-[10px] font-bold text-slate-500">Ignorer</button>
                    </div>
                </div>
            )}
        </div>
    </div>
  );
};

export default ItemCard;
