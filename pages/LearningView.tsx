
import React, { useState, useMemo } from 'react';
import { ItemType, ItemState, Item } from '../types';
import { useData } from '../context/DataContext';
import { IconPlus, IconBook, IconTrash, IconCheckCircle, IconTarget, IconX, IconLightbulb, IconEdit, IconSparkles } from '../components/ui/Icons';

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

  // --- LOGIQUE GAMIFICATION ---
  const gamification = useMemo(() => {
      const xpPerMastery = 100;
      const xpPerActive = 20;
      
      const currentXP = (masteredLearnings.length * xpPerMastery) + (activeLearnings.length * xpPerActive);
      const level = Math.floor(currentXP / 500) + 1;
      const nextLevelXP = level * 500;
      const progressToNext = ((currentXP % 500) / 500) * 100;

      return { currentXP, level, nextLevelXP, progressToNext };
  }, [masteredLearnings.length, activeLearnings.length]);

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
      if (item.state === ItemState.IN_PROGRESS) {
          newState = ItemState.DONE;
          notify(`Bravo ! +100 XP. Connaissance "${item.title}" acquise.`, "success");
      }
      else if (item.state === ItemState.DONE) newState = ItemState.BACKLOG;
      else if (item.state === ItemState.BACKLOG) notify("Sujet démarré ! +20 XP", "info");
      
      await updateItem(item.id, { state: newState });
  };

  return (
    <div className="animate-fade-in pb-20">
      <header className="mb-10 text-center relative overflow-hidden p-8 rounded-[3rem] bg-gradient-to-br from-fuchsia-100 to-purple-100 dark:from-fuchsia-900/20 dark:to-purple-900/20 border border-fuchsia-500/20">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-fuchsia-500 to-transparent opacity-50"></div>
        
        <div className="relative z-10 flex flex-col items-center">
            <div className="mb-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-fuchsia-500/10 dark:bg-fuchsia-500/20 border border-fuchsia-500/40 shadow-[0_0_15px_rgba(217,70,239,0.3)]">
                <IconSparkles className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400 animate-pulse" />
                <span className="text-xs font-black uppercase tracking-widest text-fuchsia-800 dark:text-fuchsia-300">Niveau {gamification.level}</span>
            </div>

            <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Cerveau en Expansion</h2>
            <p className="text-slate-700 dark:text-fuchsia-200/60 text-sm mb-6 max-w-lg mx-auto font-medium">Chaque nouvelle compétence débloque de nouvelles opportunités.</p>

            {/* XP BAR */}
            <div className="w-full max-w-md">
                <div className="flex justify-between text-[10px] font-black text-slate-700 dark:text-fuchsia-300/80 mb-2 uppercase tracking-widest">
                    <span>{gamification.currentXP} XP</span>
                    <span>{gamification.nextLevelXP} XP (Niveau Suivant)</span>
                </div>
                <div className="h-3 w-full bg-slate-300 dark:bg-black/40 rounded-full overflow-hidden border border-white/5">
                    <div 
                        className="h-full bg-gradient-to-r from-fuchsia-600 to-purple-500 transition-all duration-1000 ease-out relative"
                        style={{ width: `${gamification.progressToNext}%` }}
                    >
                        <div className="absolute inset-0 bg-white/20 animate-[pulse_2s_infinite]"></div>
                    </div>
                </div>
            </div>
        </div>
      </header>

      <form onSubmit={handleAddSubject} className="mb-12 max-w-xl mx-auto relative group z-20">
        <div className="absolute -inset-1 bg-gradient-to-r from-fuchsia-500 to-purple-500 rounded-2xl opacity-10 group-focus-within:opacity-25 blur transition duration-500"></div>
        <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden shadow-sm flex items-center">
            <input 
                type="text" 
                placeholder="Qu'allez-vous apprendre aujourd'hui ?"
                className="flex-1 bg-transparent px-6 py-4 text-slate-900 dark:text-white focus:outline-none placeholder-slate-400 font-medium"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
            />
            <button 
                type="submit"
                className="p-4 text-fuchsia-600 dark:text-fuchsia-500 hover:text-fuchsia-500 transition-colors"
            >
                <IconPlus className="w-6 h-6" />
            </button>
        </div>
      </form>

      <div className="space-y-12">
          {/* EN COURS */}
          <section>
              <h3 className="text-xs font-black uppercase tracking-widest text-fuchsia-600 dark:text-fuchsia-500 mb-6 flex items-center gap-2">
                  <span className="w-2 h-2 bg-fuchsia-600 dark:bg-fuchsia-500 rounded-full animate-pulse"></span> Apprentissage Actif ({activeLearnings.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {activeLearnings.map(item => (
                      <LearningCard 
                        key={item.id} 
                        item={item} 
                        onDelete={deleteItem} 
                        onToggle={() => toggleLearningState(item)} 
                        onUpdate={updateItem}
                      />
                  ))}
                  {activeLearnings.length === 0 && (
                      <div className="col-span-full py-10 border border-dashed border-slate-300 dark:border-white/10 rounded-2xl text-center text-slate-600 dark:text-slate-500 text-xs italic font-medium">
                          Aucun sujet actif. Sélectionnez un sujet dans votre liste d'intérêts pour gagner des XP.
                      </div>
                  )}
              </div>
          </section>

          {/* LISTE D'INTERETS */}
          <section>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-700 dark:text-slate-500 mb-6">Liste d'intérêts ({backlogLearnings.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {backlogLearnings.map(item => (
                      <LearningCard 
                        key={item.id} 
                        item={item} 
                        isCompact 
                        onDelete={deleteItem} 
                        onToggle={() => toggleLearningState(item)} 
                        onUpdate={updateItem}
                      />
                  ))}
              </div>
          </section>
        
          {/* ACQUIS */}
          {masteredLearnings.length > 0 && (
              <section className="opacity-60 hover:opacity-100 transition-opacity">
                  <h3 className="text-xs font-black uppercase tracking-widest text-emerald-700 dark:text-emerald-600 mb-6">Connaissances Acquises ({masteredLearnings.length})</h3>
                   <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      {masteredLearnings.map(item => (
                          <div key={item.id} className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4 flex items-center justify-between group">
                              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-500 line-through">{item.title}</span>
                              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => toggleLearningState(item)} className="text-emerald-600 hover:text-emerald-800 dark:hover:text-white" title="Relancer l'apprentissage"><IconTarget className="w-4 h-4" /></button>
                                <button onClick={() => deleteItem(item.id)} className="text-emerald-600 hover:text-red-600" title="Supprimer"><IconTrash className="w-4 h-4" /></button>
                              </div>
                          </div>
                      ))}
                  </div>
              </section>
          )}
      </div>
    </div>
  );
};

interface LearningCardProps {
    item: Item;
    isCompact?: boolean;
    onDelete: (id: string) => void;
    onToggle: () => void;
    onUpdate: (id: string, updates: Partial<Item>) => void;
}

const LearningCard: React.FC<LearningCardProps> = ({ item, isCompact, onDelete, onToggle, onUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editTitle, setEditTitle] = useState(item.title);
    const [editDesc, setEditDesc] = useState(item.description || '');

    const handleSave = () => {
        onUpdate(item.id, { title: editTitle, description: editDesc });
        setIsEditing(false);
    };

    if (isEditing) {
        return (
            <div className={`bg-surface border border-fuchsia-500/50 rounded-2xl shadow-xl p-4 relative animate-scale-up z-50`}>
                <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-black uppercase tracking-widest text-fuchsia-600 dark:text-fuchsia-500">Édition</span>
                    <button onClick={() => setIsEditing(false)}><IconX className="w-4 h-4 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white" /></button>
                </div>
                <input 
                    autoFocus
                    className="w-full bg-slate-100 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-lg p-2 text-sm font-bold text-slate-900 dark:text-white mb-2 focus:border-fuchsia-500 outline-none"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                />
                <textarea 
                    className="w-full bg-slate-100 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-lg p-2 text-xs text-slate-800 dark:text-slate-300 mb-3 focus:border-fuchsia-500 outline-none resize-none h-20"
                    placeholder="Notes, ressources, objectifs..."
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                />
                <button 
                    onClick={handleSave}
                    className="w-full bg-fuchsia-600 dark:bg-fuchsia-500 text-white text-xs font-bold py-2 rounded-lg hover:bg-fuchsia-500 dark:hover:bg-fuchsia-400 transition-colors flex items-center justify-center gap-2"
                >
                    <IconCheckCircle className="w-3 h-3" /> Enregistrer
                </button>
            </div>
        );
    }

    return (
        <div className={`group relative bg-surface border border-slate-200 dark:border-white/5 rounded-2xl transition-all hover:border-fuchsia-500/30 hover:shadow-lg hover:shadow-fuchsia-500/5 ${isCompact ? 'p-4' : 'p-6'}`}>
            <div className="flex justify-between items-start mb-2">
                <div className={`font-bold text-slate-900 dark:text-white leading-tight ${isCompact ? 'text-sm' : 'text-lg'}`}>{item.title}</div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                     <button 
                        onClick={() => setIsEditing(true)} 
                        className="p-1.5 text-slate-500 hover:text-fuchsia-600 dark:text-slate-400 dark:hover:text-fuchsia-500 rounded-lg transition-colors"
                    >
                        <IconEdit className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={() => onDelete(item.id)} 
                        className="p-1.5 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-500 rounded-lg transition-colors"
                    >
                        <IconTrash className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {item.description && !isCompact && (
                <p className="text-xs text-slate-700 dark:text-slate-400 mt-2 mb-4 line-clamp-3 leading-relaxed font-medium">{item.description}</p>
            )}
            
            {!isCompact && (
                <div className="w-full bg-slate-100 dark:bg-white/5 h-1.5 rounded-full mt-4 overflow-hidden relative">
                    <div className="h-full bg-gradient-to-r from-fuchsia-600 to-purple-600 dark:from-fuchsia-500 dark:to-purple-600 w-1/2 animate-pulse"></div>
                </div>
            )}

            <div className={`flex items-center justify-between ${isCompact ? 'mt-3' : 'mt-6'}`}>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">
                    {item.state === ItemState.IN_PROGRESS ? 'En cours (+20 XP)' : 'À apprendre'}
                </span>
                <button 
                    onClick={onToggle}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${
                        item.state === ItemState.IN_PROGRESS 
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-500 hover:bg-emerald-500 hover:text-white' 
                        : 'bg-fuchsia-500/10 text-fuchsia-700 dark:text-fuchsia-500 hover:bg-fuchsia-500 hover:text-white'
                    }`}
                >
                    {item.state === ItemState.IN_PROGRESS ? 'Valider (+100 XP)' : 'Démarrer'}
                </button>
            </div>
        </div>
    );
}

export default LearningView;
