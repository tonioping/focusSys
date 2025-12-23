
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

  if (isEditing) {
      return (
        <div className="bg-white dark:bg-slate-900 border border-primary/30 rounded-xl p-4 shadow-xl animate-fade-in">
            <form onSubmit={handleSaveEdit}>
                <input 
                    type="text" 
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-transparent border-b border-white/10 pb-1 text-base font-medium text-slate-900 dark:text-white focus:outline-none mb-3"
                    autoFocus
                />
                <div className="flex justify-end gap-3">
                    <button type="button" onClick={() => setIsEditing(false)} className="text-[10px] text-slate-400 hover:text-white uppercase font-bold tracking-widest">Annuler</button>
                    <button type="submit" className="text-[10px] text-primary hover:text-primary/80 uppercase font-black tracking-[0.2em]">Valider</button>
                </div>
            </form>
        </div>
      );
  }

  return (
    <div className="group relative py-4 md:py-6 border-b border-slate-100 dark:border-white/5 transition-colors hover:bg-slate-50/50 dark:hover:bg-white/[0.01]">
        <div className="flex items-center gap-6">
            {/* Checkmark Minimaliste */}
            <div className="shrink-0">
                {item.state !== ItemState.DONE ? (
                    <button
                        onClick={() => onUpdateState(item.id, ItemState.DONE)}
                        className="w-6 h-6 rounded-full border border-slate-200 dark:border-white/10 flex items-center justify-center text-transparent hover:text-emerald-500 hover:border-emerald-500 transition-all"
                    >
                        <div className="w-1.5 h-1.5 bg-current rounded-full"></div>
                    </button>
                ) : (
                    <div className="w-6 h-6 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                        <IconCheckCircle className="w-4 h-4" />
                    </div>
                )}
            </div>

            {/* Contenu */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                    {projectName && (
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest truncate max-w-[120px]">
                            {projectName}
                        </span>
                    )}
                    <span className="h-[1px] w-2 bg-slate-200 dark:bg-white/10"></span>
                    <span className="text-[9px] text-slate-400 font-mono">
                        {item.type}
                    </span>
                </div>
                
                <h3 className={`text-base md:text-lg font-medium transition-colors ${item.state === ItemState.DONE ? 'text-slate-400 line-through font-light' : 'text-slate-800 dark:text-slate-200'}`}>
                    {item.title}
                </h3>
            </div>

            {/* Actions Contextuelles */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                    onClick={handleEnhance}
                    disabled={isEnhancing}
                    className="p-2 text-slate-400 hover:text-primary transition-colors"
                    title="Améliorer via IA"
                >
                    <IconSparkles className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-spin text-primary' : ''}`} />
                </button>
                <button onClick={() => setIsEditing(true)} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                    <IconEdit className="w-3.5 h-3.5" />
                </button>
                {onDelete && (
                    <button onClick={() => onDelete(item.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                        <IconTrash className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>
        </div>

        {/* Suggestion IA (Intégrée proprement) */}
        {aiSuggestion && (
            <div className="mt-3 ml-12 p-3 bg-primary/[0.03] border-l-2 border-primary/30 animate-slide-up">
                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic mb-2">"{aiSuggestion}"</p>
                <div className="flex gap-4">
                    <button 
                        onClick={() => { onUpdateDetails(item.id, { title: aiSuggestion }); setAiSuggestion(null); }}
                        className="text-[9px] font-bold text-primary uppercase tracking-widest hover:underline"
                    >
                        Appliquer
                    </button>
                    <button onClick={() => setAiSuggestion(null)} className="text-[9px] font-bold text-slate-400 uppercase tracking-widest hover:underline">Ignorer</button>
                </div>
            </div>
        )}
    </div>
  );
};

export default ItemCard;
