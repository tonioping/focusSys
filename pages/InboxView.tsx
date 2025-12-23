
import React, { useEffect, useState } from 'react';
import { db } from '../services/storage.ts';
import { Item, ItemState, ItemType } from '../types.ts';
import ItemCard from '../components/ItemCard.tsx';
import { IconAlertTriangle, IconLightbulb, IconSparkles } from '../components/ui/Icons.tsx';
import { researchIdeaWithSearch, ResearchResult } from '../services/geminiService.ts';

const InboxView: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [ideaText, setIdeaText] = useState('');
  const [isResearching, setIsResearching] = useState(false);
  const [researchData, setResearchData] = useState<ResearchResult | null>(null);

  useEffect(() => { refreshItems(); }, []);

  const refreshItems = async () => {
    try {
        const i = await db.getInboxItems();
        setItems(i);
    } catch (err: any) {
        console.error("Erreur chargement Inbox:", err);
    }
  };

  const handleAddIdea = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!ideaText.trim()) return;
      setError(null);
      
      try {
          await db.createItem({
              title: ideaText,
              description: '',
              type: ItemType.IDEA,
              projectId: null,
              priority: 'LOW',
              dueDate: null
          });
          setIdeaText('');
          refreshItems();
      } catch (err: any) {
          console.error(err);
          setError("Impossible d'enregistrer : " + (err.message || "Erreur inconnue"));
      }
  };

  const handleResearch = async (query: string) => {
    setIsResearching(true);
    setError(null);
    try {
      const res = await researchIdeaWithSearch(query);
      setResearchData(res);
    } catch (e) {
      setError("La recherche a échoué.");
    } finally {
      setIsResearching(false);
    }
  };

  const handleDelete = async (id: string) => {
      if (window.confirm("Voulez-vous vraiment supprimer cette idée ?")) {
          try {
              await db.deleteItem(id);
              // Optimistic UI update
              setItems(prev => prev.filter(i => i.id !== id));
          } catch (err: any) {
              setError("Erreur suppression: " + err.message);
              refreshItems(); // Revert in case of error
          }
      }
  };

  return (
    <div className="animate-fade-in max-w-2xl mx-auto pb-12">
        <header className="mb-12 text-center">
            <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-[0_0_20px_rgba(100,100,100,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-slate-200 dark:border-white/10">
                <IconLightbulb className="w-8 h-8 text-secondary" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Idées de génie</h2>
            <p className="text-slate-500 text-sm">Capturez et explorez vos meilleures inspirations.</p>
        </header>

        {error && (
             <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-200 p-4 rounded-xl flex items-center space-x-3 mb-6">
                <IconAlertTriangle className="w-5 h-5 text-red-500" />
                <span>{error}</span>
            </div>
        )}

        <div className="relative mb-12 group">
            <div className="absolute -inset-1 bg-gradient-to-r from-secondary to-primary rounded-2xl opacity-20 group-focus-within:opacity-50 blur transition duration-500"></div>
            <form onSubmit={handleAddIdea} className="relative">
                <input 
                    type="text" 
                    className="w-full bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 rounded-xl py-5 px-6 text-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none shadow-xl dark:shadow-none"
                    placeholder="Quoi de neuf ?"
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                />
                <div className="absolute right-4 top-4 flex gap-2">
                     <button 
                        type="button"
                        onClick={() => handleResearch(ideaText)}
                        disabled={!ideaText || isResearching}
                        className="text-xs font-bold text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-900 bg-cyan-50 dark:bg-cyan-950/30 px-3 py-1.5 rounded-lg hover:bg-cyan-100 dark:hover:bg-cyan-900/50 transition-all disabled:opacity-30"
                     >
                        {isResearching ? 'RECHERCHE...' : 'RECHERCHE GOOGLE'}
                     </button>
                     <button type="submit" className="text-xs font-bold text-slate-500 border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg hover:text-slate-900 dark:hover:text-white transition-all">
                        AJOUTER
                     </button>
                </div>
            </form>
        </div>

        {researchData && (
          <div className="mb-12 p-6 bg-white dark:bg-slate-900/80 border border-cyan-500/30 rounded-2xl animate-slide-up shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-cyan-600 dark:text-cyan-400 font-bold text-sm uppercase flex items-center gap-2">
                <IconSparkles className="w-4 h-4" /> Résultats de recherche
              </h3>
              <button onClick={() => setResearchData(null)} className="text-slate-400 hover:text-slate-900 dark:hover:text-white">✕</button>
            </div>
            <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-6 whitespace-pre-wrap">{researchData.text}</p>
            <div className="flex flex-wrap gap-2">
              {researchData.sources.map((s, idx) => (
                <a key={idx} href={s.uri} target="_blank" rel="noopener noreferrer" className="text-[10px] bg-slate-100 dark:bg-slate-800 text-cyan-600 dark:text-cyan-300 px-2 py-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-white/5 truncate max-w-[200px]">
                  🔗 {s.title}
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
            {items.map((item, idx) => (
                <div key={item.id} className="animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                    <ItemCard 
                        item={item} 
                        onUpdateState={async (id, s) => { await db.updateItem(id, { state: s }); refreshItems(); }}
                        onUpdateDetails={async (id, d) => { await db.updateItem(id, d); refreshItems(); }}
                        onDelete={handleDelete}
                    />
                </div>
            ))}
        </div>
    </div>
  );
};

export default InboxView;
