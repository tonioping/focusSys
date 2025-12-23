
import React, { useState } from 'react';
import { Item, ItemState, ItemType } from '../types';
import { IconCheckCircle, IconCircle, IconSparkles, IconTrash } from './ui/Icons';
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

  const handleEnhance = async () => {
    setIsEnhancing(true);
    setAiSuggestion(null);
    const result = await refineItemWithGemini(item);
    setAiSuggestion(result);
    setIsEnhancing(false);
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
      default: return 'text-slate-400 border-slate-700';
    }
  };

  const getPriorityDots = (p: string) => {
    if (p === 'HIGH') return <div className="flex gap-0.5"><div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div><div className="w-1.5 h-1.5 rounded-full bg-red-500"></div><div className="w-1.5 h-1.5 rounded-full bg-red-500"></div></div>;
    if (p === 'MEDIUM') return <div className="flex gap-0.5"><div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div><div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div><div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div></div>;
    return <div className="flex gap-0.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div><div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div><div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div></div>;
  };

  return (
    <div 
      draggable="true"
      onDragStart={handleDragStart}
      className="group relative transition-all duration-300 hover:-translate-y-1 cursor-grab active:cursor-grabbing"
    >
      <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-secondary rounded-xl opacity-0 group-hover:opacity-30 blur transition duration-500"></div>
      
      <div className="relative bg-slate-900 bg-opacity-80 backdrop-blur-sm border border-white border-opacity-5 rounded-xl p-4 shadow-xl hover:shadow-2xl hover:border-opacity-10 transition-all">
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
            
            <h3 className={`text-sm font-medium mb-1 transition-colors ${item.state === ItemState.DONE ? 'text-slate-500 line-through' : 'text-slate-100 group-hover:text-white'}`}>
                {item.title}
            </h3>
            
            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {item.description || <span className="italic opacity-50">Pas de description</span>}
            </p>
          </div>

          <div className="flex items-center gap-3 pl-2">
            {/* Delete Button - Only visible on hover if onDelete provided */}
            {onDelete && (
                <button
                    onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                    className="text-slate-600 hover:text-red-400 transition-all opacity-0 group-hover:opacity-100 transform hover:scale-110"
                    title="Supprimer"
                >
                    <IconTrash className="w-4 h-4" />
                </button>
            )}

            {item.state !== ItemState.DONE && (
              <button
                onClick={() => onUpdateState(item.id, ItemState.DONE)}
                className="text-slate-600 hover:text-emerald-400 transition-all transform hover:scale-110 active:scale-95"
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

        <div className="mt-4 pt-3 border-t border-white border-opacity-5 flex items-center justify-between">
          <div className="flex space-x-3">
              {item.state === ItemState.BACKLOG && (
                  <button 
                      onClick={() => onUpdateState(item.id, ItemState.IN_PROGRESS)}
                      className="text-xs font-medium text-slate-400 hover:text-primary transition-colors flex items-center gap-1 group/btn">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover/btn:bg-primary transition-colors"></span>
                      Démarrer
                  </button>
              )}
               {item.state === ItemState.IN_PROGRESS && (
                  <button 
                      onClick={() => onUpdateState(item.id, ItemState.BACKLOG)}
                      className="text-xs font-medium text-slate-400 hover:text-orange-400 transition-colors flex items-center gap-1 group/btn">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 group-hover/btn:bg-orange-400 transition-colors animate-pulse"></span>
                      Mettre en pause
                  </button>
              )}
               {item.state === ItemState.DONE && (
                  <button 
                      onClick={() => onUpdateState(item.id, ItemState.IN_PROGRESS)}
                      className="text-xs font-medium text-slate-500 hover:text-blue-400 transition-colors flex items-center gap-1 group/btn">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-700 group-hover/btn:bg-blue-400 transition-colors"></span>
                      Reprendre
                  </button>
              )}
          </div>
          
          <button 
              onClick={handleEnhance}
              disabled={isEnhancing}
              className={`flex items-center space-x-1.5 text-xs px-2.5 py-1 rounded-md transition-all border border-transparent ${
                  isEnhancing 
                  ? 'text-slate-500 cursor-wait bg-slate-800' 
                  : 'text-fuchsia-300 bg-fuchsia-500 bg-opacity-5 hover:bg-opacity-10 hover:border-opacity-20'
              }`}
          >
              <IconSparkles className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-spin' : ''}`} />
              <span>{isEnhancing ? 'IA réfléchit...' : 'Boost IA'}</span>
          </button>
        </div>

        {aiSuggestion && (
          <div className="mt-3 bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg p-3 border border-fuchsia-500 border-opacity-30 text-xs shadow-inner animate-slide-up">
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-white border-opacity-5">
                  <div className="flex items-center gap-2">
                      <IconSparkles className="w-3 h-3 text-fuchsia-400" />
                      <span className="text-fuchsia-400 font-bold tracking-wide">CONSEIL GEMINI</span>
                  </div>
                  <button onClick={() => setAiSuggestion(null)} className="text-slate-500 hover:text-white transition-colors">✕</button>
              </div>
              <div className="text-slate-300 whitespace-pre-wrap leading-relaxed font-light">{aiSuggestion}</div>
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
