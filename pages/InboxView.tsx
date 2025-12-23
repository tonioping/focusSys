
import React, { useState } from 'react';
import { ItemType, ItemState } from '../types.ts';
import ItemCard from '../components/ItemCard.tsx';
import { IconAlertTriangle, IconLightbulb } from '../components/ui/Icons.tsx';
import { useData } from '../context/DataContext.tsx';

const InboxView: React.FC = () => {
  const { items: allItems, addItem, updateItem, deleteItem, projects, notify } = useData();
  const [error, setError] = useState<string | null>(null);
  const [ideaText, setIdeaText] = useState('');

  const items = allItems.filter(i => !i.projectId && i.type === ItemType.IDEA);

  const handleAddIdea = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!ideaText.trim()) return;
      setError(null);
      
      try {
          await addItem({
              title: ideaText,
              description: '',
              type: ItemType.IDEA,
              projectId: null,
              priority: 'LOW',
              dueDate: null
          });
          setIdeaText('');
      } catch (err: any) {
          console.error(err);
          setError("Impossible d'enregistrer : " + (err.message || "Erreur inconnue"));
      }
  };

  const handleUpdateDetails = async (id: string, details: any) => {
      const wasIdeaWithoutProject = !allItems.find(i => i.id === id)?.projectId;
      await updateItem(id, details);
      
      if (wasIdeaWithoutProject && details.projectId) {
          const projectName = projects.find(p => p.id === details.projectId)?.name;
          notify(`Idée rattachée au projet "${projectName}" et convertie en tâche.`, "success");
      }
  };

  const handleDelete = async (id: string) => {
      if (window.confirm("Voulez-vous vraiment supprimer cette idée ?")) {
          deleteItem(id);
      }
  };

  return (
    <div className="animate-fade-in max-w-2xl mx-auto pb-12">
        <header className="mb-12 text-center">
            <div className="w-16 h-16 bg-white dark:bg-slate-900 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-[0_0_20px_rgba(100,100,100,0.1)] dark:shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-slate-200 dark:border-white/10">
                <IconLightbulb className="w-8 h-8 text-secondary" />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Idées & Inspirations</h2>
            <p className="text-slate-500 text-sm">Capturez vos pensées avant qu'elles ne s'échappent.</p>
        </header>

        {error && (
             <div className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-200 p-4 rounded-xl flex items-center space-x-3 mb-6">
                <IconAlertTriangle className="w-5 h-5 text-red-500" />
                <span>{error}</span>
            </div>
        )}

        <div className="relative mb-12 group">
            <div className="absolute -inset-1 bg-gradient-to-r from-secondary to-primary rounded-2xl opacity-10 group-focus-within:opacity-30 blur transition duration-500"></div>
            <form onSubmit={handleAddIdea} className="relative">
                <input 
                    type="text" 
                    className="w-full bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 rounded-xl py-5 px-6 text-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none shadow-xl dark:shadow-none"
                    placeholder="Une nouvelle idée ?"
                    value={ideaText}
                    onChange={(e) => setIdeaText(e.target.value)}
                />
                <div className="absolute right-4 top-4">
                     <button type="submit" className="text-xs font-bold text-slate-500 border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-lg hover:text-slate-900 dark:hover:text-white transition-all uppercase tracking-widest">
                        Ajouter
                     </button>
                </div>
            </form>
        </div>

        <div className="space-y-4">
            {items.map((item, idx) => (
                <div key={item.id} className="animate-slide-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                    <ItemCard 
                        item={item} 
                        projects={projects}
                        onUpdateState={(id, s) => updateItem(id, { state: s })}
                        onUpdateDetails={handleUpdateDetails}
                        onDelete={handleDelete}
                    />
                </div>
            ))}
            
            {items.length === 0 && (
                <div className="text-center py-12 bg-white/5 dark:bg-slate-900/20 border border-dashed border-slate-200 dark:border-white/5 rounded-3xl">
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-bold">Inbox vide</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default InboxView;
