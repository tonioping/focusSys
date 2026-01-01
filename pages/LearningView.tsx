
import React, { useState, useMemo } from 'react';
import { ItemType, ItemState, Item } from '../types';
import { useData } from '../context/DataContext';
import { IconPlus, IconBook, IconTrash, IconCheckCircle, IconTarget, IconX, IconLightbulb } from '../components/ui/Icons';
import ItemCard from '../components/ItemCard';

const LearningView: React.FC = () => {
  const { items, addItem, updateItem, deleteItem, notify } = useData();
  const [newSubject, setNewSubject] = useState('');

  // Filtrer pour obtenir les items de type LEARNING
  const learningItems = useMemo(() => {
    return items.filter(item => item.type === ItemType.LEARNING);
  }, [items]);

  const activeLearnings = learningItems.filter(i => i.state === ItemState.IN_PROGRESS);
  const backlogLearnings = learningItems.filter(i => i.state === ItemState.BACKLOG);
  const masteredLearnings = learningItems.filter(i => i.state === ItemState.DONE);

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;

    await addItem({
      title: newSubject,
      type: ItemType.LEARNING,
      projectId: null,
      priority: 'MEDIUM',
      state: ItemState.BACKLOG
    });

    setNewSubject('');
    notify("Nouveau sujet d'apprentissage ajouté", "success");
  };

  const toggleLearningState = async (item: Item) => {
      let newState = ItemState.IN_PROGRESS;
      if (item.state === ItemState.IN_PROGRESS) newState = ItemState.DONE;
      else if (item.state === ItemState.DONE) newState = ItemState.BACKLOG;
      
      await updateItem(item.id, { state: newState });
  };

  return (
    <div className="animate-fade-in pb-20">
      <header className="mb-12 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-fuchsia-500 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-fuchsia-500/20">
          <IconBook className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Apprentissage Continu</h2>
        <p className="text-slate-500 text-sm">Investissez en vous-même. Chaque jour un peu plus.</p>
      </header>

      <form onSubmit={handleAddSubject} className="mb-12 max-w-xl mx-auto relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-fuchsia-500 to-purple-500 rounded-2xl opacity-10 group-focus-within:opacity-25 blur transition duration-500"></div>
        <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden shadow-sm flex items-center">
            <input 
                type="text" 
                placeholder="Qu'allez-vous apprendre aujourd'hui ?"
                className="flex-1 bg-transparent px-6 py-4 text-slate-900 dark:text-white focus:outline-none placeholder-slate-400"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
            />
            <button 
                type="submit"
                className="p-4 text-fuchsia-500 hover:text-fuchsia-400 transition-colors"
            >
                <IconPlus className="w-6 h-6" />
            </button>
        </div>
      </form>

      <div className="space-y-12">
          {/* EN COURS */}
          <section>
              <h3 className="text-xs font-black uppercase tracking-widest text-fuchsia-500 mb-6 flex items-center gap-2">
                  <span className="w-2 h-2 bg-fuchsia-500 rounded-full animate-pulse"></span> Apprentissage Actif ({activeLearnings.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeLearnings.map(item => (
                      <LearningCard key={item.id} item={item} onDelete={deleteItem} onToggle={() => toggleLearningState(item)} />
                  ))}
                  {activeLearnings.length === 0 && (
                      <div className="col-span-full py-10 border border-dashed border-white/10 rounded-2xl text-center text-slate-500 text-xs italic">
                          Aucun sujet actif. Sélectionnez un sujet dans votre liste d'intérêts.
                      </div>
                  )}
              </div>
          </section>

          {/* LISTE D'INTERETS */}
          <section>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-500 mb-6">Liste d'intérêts ({backlogLearnings.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {backlogLearnings.map(item => (
                      <LearningCard key={item.id} item={item} isCompact onDelete={deleteItem} onToggle={() => toggleLearningState(item)} />
                  ))}
              </div>
          </section>
        
          {/* ACQUIS */}
          {masteredLearnings.length > 0 && (
              <section className="opacity-60 hover:opacity-100 transition-opacity">
                  <h3 className="text-xs font-black uppercase tracking-widest text-emerald-600 mb-6">Connaissances Acquises ({masteredLearnings.length})</h3>
                   <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {masteredLearnings.map(item => (
                          <div key={item.id} className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 flex items-center justify-between">
                              <span className="text-sm font-bold text-emerald-500 line-through">{item.title}</span>
                              <button onClick={() => toggleLearningState(item)} className="text-emerald-500 hover:text-white"><IconTarget className="w-4 h-4" /></button>
                          </div>
                      ))}
                  </div>
              </section>
          )}
      </div>
    </div>
  );
};

const LearningCard: React.FC<{ item: Item, isCompact?: boolean, onDelete: (id: string) => void, onToggle: () => void }> = ({ item, isCompact, onDelete, onToggle }) => {
    return (
        <div className={`group relative bg-surface border border-white/5 rounded-2xl transition-all hover:border-fuchsia-500/30 hover:shadow-lg hover:shadow-fuchsia-500/5 ${isCompact ? 'p-4' : 'p-6'}`}>
            <div className="flex justify-between items-start mb-2">
                <div className={`font-bold text-slate-900 dark:text-white leading-tight ${isCompact ? 'text-sm' : 'text-lg'}`}>{item.title}</div>
                <button onClick={() => onDelete(item.id)} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-500 transition-all">
                    <IconTrash className="w-4 h-4" />
                </button>
            </div>
            
            {!isCompact && (
                <div className="w-full bg-slate-100 dark:bg-white/5 h-1.5 rounded-full mt-4 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-fuchsia-500 to-purple-600 w-1/2 animate-pulse"></div>
                </div>
            )}

            <div className={`flex items-center justify-between ${isCompact ? 'mt-3' : 'mt-6'}`}>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                    {item.state === ItemState.IN_PROGRESS ? 'En cours' : 'À apprendre'}
                </span>
                <button 
                    onClick={onToggle}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                        item.state === ItemState.IN_PROGRESS 
                        ? 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white' 
                        : 'bg-fuchsia-500/10 text-fuchsia-500 hover:bg-fuchsia-500 hover:text-white'
                    }`}
                >
                    {item.state === ItemState.IN_PROGRESS ? 'Marquer Acquis' : 'Démarrer'}
                </button>
            </div>
        </div>
    );
}

export default LearningView;
