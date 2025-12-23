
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
  
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(item.title);
  const [editDesc, setEditDesc] = useState(item.description || '');
  const [editPriority, setEditPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>(item.priority);

  const handleEnhance = async () => {
    setIsEnhancing(true);
    const result = await refineItemWithGemini(item);
    setAiSuggestion(result);
    setIsEnhancing(false);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
      e.preventDefault();
      onUpdateDetails(item.id, { title: editTitle, description: editDesc, priority: editPriority });
      setIsEditing(false);
  };

  if (isEditing) {
      return (
        <div className="bg-white dark:bg-slate-900 border border-primary rounded-2xl p-6 shadow-2xl animate-fade-in">
            <form onSubmit={handleSaveEdit}>
                <input 
                    type="text" 
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-transparent border-b border-white/10 pb-2 text-lg font-bold text-slate-900 dark:text-white focus:outline-none mb-4"
                    autoFocus
                />
                <textarea 
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-white/5 rounded-xl p-3 text-sm text-slate-700 dark:text-slate-300 focus:outline-none min-h-[80px] mb-4"
                    placeholder="Description..."
                />
                <div className="flex items-center justify-between">
                    <select 
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value as any)}
                        className="bg-slate-100 dark:bg-white/5 text-xs rounded-lg px-3 py-2 focus:outline-none"
                    >
                        <option value="LOW">Basse</option>
                        <option value="MEDIUM">Moyenne</option>
                        <option value="HIGH">Haute</option>
                    </select>
                    <div className="flex gap-3">
                        <button type="button" onClick={() => setIsEditing(false)} className="text-slate-500 hover:text-white text-sm font-medium">Annuler</button>
                        <button type="submit" className="bg-primary text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-primary/20">Sauvegarder</button>
                    </div>
                </div>
            </form>
        </div>
      );
  }

  return (
    <div className="group relative">
      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
      
      <div className="relative bg-white dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-white/5 rounded-2xl p-6 md:p-8 shadow-xl transition-all">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-[9px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                {item.type}
              </span>
              {projectName && (
                  <span className="text-[9px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">
                      / {projectName}
                  </span>
              )}
            </div>
            
            <h3 className={`text-xl md:text-2xl font-bold mb-2 transition-colors ${item.state === ItemState.DONE ? 'text-slate-400 line-through' : 'text-slate-900 dark:text-white'}`}>
                {item.title}
            </h3>
            
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed font-light line-clamp-2">
                {item.description || "Aucune description détaillée."}
            </p>
          </div>

          <div className="flex flex-col items-center gap-4">
              {item.state !== ItemState.DONE ? (
                <button
                    onClick={() => onUpdateState(item.id, ItemState.DONE)}
                    className="w-12 h-12 rounded-full border-2 border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-300 dark:text-slate-700 hover:border-emerald-500 hover:text-emerald-500 transition-all transform hover:scale-110"
                >
                    <IconCircle className="w-8 h-8" />
                </button>
              ) : (
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                    <IconCheckCircle className="w-8 h-8" />
                </div>
              )}
              
              <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setIsEditing(true)} className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
                      <IconEdit className="w-4 h-4" />
                  </button>
                  {onDelete && (
                    <button onClick={() => onDelete(item.id)} className="p-2 text-slate-500 hover:text-red-500 hover:bg-red-500/5 rounded-lg transition-colors">
                        <IconTrash className="w-4 h-4" />
                    </button>
                  )}
              </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
          <div className="flex gap-4">
               {item.state === ItemState.IN_PROGRESS && (
                  <button 
                      onClick={() => onUpdateState(item.id, ItemState.BACKLOG)}
                      className="text-[10px] font-bold text-slate-500 hover:text-orange-400 uppercase tracking-widest transition-colors">
                      Mettre en pause
                  </button>
              )}
              {item.state === ItemState.DONE && (
                  <button 
                      onClick={() => onUpdateState(item.id, ItemState.IN_PROGRESS)}
                      className="text-[10px] font-bold text-slate-500 hover:text-primary uppercase tracking-widest transition-colors">
                      Reprendre
                  </button>
              )}
          </div>
          
          <button 
              onClick={handleEnhance}
              disabled={isEnhancing}
              className={`flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all ${
                  isEnhancing 
                  ? 'bg-slate-100 dark:bg-white/5 text-slate-400' 
                  : 'bg-primary/10 text-primary hover:bg-primary/20'
              }`}
          >
              <IconSparkles className={`w-3 h-3 ${isEnhancing ? 'animate-spin' : ''}`} />
              {isEnhancing ? 'Analyse...' : 'Optimiser IA'}
          </button>
        </div>

        {aiSuggestion && (
          <div className="mt-6 p-4 bg-primary/5 rounded-2xl border border-primary/10 animate-slide-up">
              <div className="flex justify-between mb-2">
                  <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Suggestion IA</span>
                  <button onClick={() => setAiSuggestion(null)} className="text-slate-500 hover:text-white">✕</button>
              </div>
              <p className="text-sm text-slate-300 italic mb-4">"{aiSuggestion}"</p>
              <button 
                  onClick={() => { onUpdateDetails(item.id, { description: aiSuggestion }); setAiSuggestion(null); }}
                  className="w-full py-2 bg-primary text-white text-[10px] font-bold uppercase tracking-widest rounded-lg hover:bg-primary/80 transition-all"
              >
                  Appliquer la modification
              </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItemCard;
