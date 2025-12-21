
import React, { useEffect, useState } from 'react';
import { db } from '../services/storage';
import { Item, ItemState, ItemType } from '../types';
import ItemCard from '../components/ItemCard';
import { IconAlertTriangle, IconLightbulb } from '../components/ui/Icons';

const InboxView: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  // Create Idea
  const [ideaText, setIdeaText] = useState('');

  useEffect(() => {
    refreshItems();
  }, []);

  // Fix: Await async data loading
  const refreshItems = async () => {
    const i = await db.getInboxItems();
    setItems(i);
  };

  // Fix: Await async update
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

  // Fix: Await async update
  const handleDetailUpdate = async (id: string, details: Partial<Item>) => {
      await db.updateItem(id, details);
      await refreshItems();
  };

  // Fix: Await async item creation
  const handleAddIdea = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!ideaText.trim()) return;

      await db.createItem({
          title: ideaText,
          description: '',
          type: ItemType.IDEA,
          projectId: undefined,
          priority: 'LOW',
          dueDate: null
      });

      setIdeaText('');
      await refreshItems();
  };

  return (
    <div className="animate-fade-in max-w-2xl mx-auto pb-12">
        <header className="mb-12 text-center">
            <div className="w-16 h-16 bg-slate-900 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-white/10">
                <IconLightbulb className="w-8 h-8 text-secondary" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Idées de génie</h2>
            <p className="text-slate-500">Capturez vos éclairs de lucidité. Notez tout ici.</p>
        </header>

        {error && (
             <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-4 rounded-xl flex items-center space-x-3 mb-6 backdrop-blur-md">
                <IconAlertTriangle className="w-5 h-5 text-red-500" />
                <span>{error}</span>
            </div>
        )}

        <div className="relative mb-12 group">
             {/* Glow effect on focus */}
            <div className="absolute -inset-1 bg-gradient-to-r from-secondary to-primary rounded-2xl opacity-20 group-focus-within:opacity-50 blur transition duration-500"></div>
            
            <form onSubmit={handleAddIdea} className="relative">
                <input 
                    type="text" 
                    className="w-full bg-slate-900/90 border border-white/10 rounded-xl py-5 px-6 text-xl text-white placeholder-slate-600 focus:outline-none focus:bg-slate-900 shadow-2xl transition-all"
                    placeholder="Quelle est votre prochaine idée brillante ?"
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                    autoFocus
                />
                <div className="absolute right-4 top-4">
                     <button type="submit" className="text-xs font-bold text-slate-500 border border-slate-700 bg-slate-800 px-3 py-1.5 rounded-lg hover:text-white hover:border-slate-500 transition-all">
                        ENTRÉE
                     </button>
                </div>
            </form>
        </div>

        <div className="space-y-4">
            {items.length === 0 ? (
                <div className="text-center py-16 opacity-50">
                    <p className="text-slate-600 text-sm">Votre espace créatif est vide. C'est le moment d'imaginer !</p>
                </div>
            ) : (
                items.map((item, idx) => (
                    <div key={item.id} className="animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                        <ItemCard 
                            item={item} 
                            onUpdateState={handleStateUpdate}
                            onUpdateDetails={handleDetailUpdate}
                        />
                    </div>
                ))
            )}
        </div>
    </div>
  );
};

export default InboxView;
