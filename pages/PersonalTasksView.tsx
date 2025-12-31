
import React, { useState, useMemo } from 'react';
import { ItemType, ItemState, MAX_IN_PROGRESS } from '../types';
import { useData } from '../context/DataContext';
import { IconPlus, IconListCheck, IconTrash, IconCheckCircle, IconTarget, IconX } from '../components/ui/Icons';
import ItemCard from '../components/ItemCard';

const PersonalTasksView: React.FC = () => {
  const { items, addItem, updateItem, deleteItem, projects, notify } = useData();
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');

  // Filtrer pour obtenir les tâches personnelles
  const personalTasks = useMemo(() => {
    return items.filter(item => !item.projectId && item.type === ItemType.TASK);
  }, [items]);

  const sortedTasks = useMemo(() => {
    return [...personalTasks].sort((a, b) => {
      // Les focus (IN_PROGRESS) d'abord
      if (a.state === ItemState.IN_PROGRESS && b.state !== ItemState.IN_PROGRESS) return -1;
      if (a.state !== ItemState.IN_PROGRESS && b.state === ItemState.IN_PROGRESS) return 1;
      // Les non-terminés ensuite
      if (a.state === ItemState.DONE && b.state !== ItemState.DONE) return 1;
      if (a.state !== ItemState.DONE && b.state === ItemState.DONE) return -1;
      // Puis par date de création
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [personalTasks]);

  const completionRate = useMemo(() => {
    if (personalTasks.length === 0) return 0;
    const done = personalTasks.filter(t => t.state === ItemState.DONE).length;
    return Math.round((done / personalTasks.length) * 100);
  }, [personalTasks]);

  const wipCount = items.filter(i => i.state === ItemState.IN_PROGRESS).length;

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    await addItem({
      title: newTaskTitle,
      type: ItemType.TASK,
      projectId: null,
      priority: newTaskPriority,
      state: ItemState.BACKLOG
    });

    setNewTaskTitle('');
    setNewTaskPriority('MEDIUM');
  };

  const toggleFocus = async (id: string, currentState: ItemState) => {
      if (currentState === ItemState.IN_PROGRESS) {
          // Retirer du focus
          await updateItem(id, { state: ItemState.BACKLOG });
          notify("Tâche retirée du Focus", "info");
      } else {
          // Ajouter au focus
          if (wipCount >= MAX_IN_PROGRESS) {
              notify(`Impossible : Limite de ${MAX_IN_PROGRESS} priorités atteinte sur le Dashboard.`, "error");
              return;
          }
          await updateItem(id, { state: ItemState.IN_PROGRESS });
          notify("Tâche ajoutée aux priorités du Dashboard", "success");
      }
  };

  return (
    <div className="max-w-xl mx-auto animate-fade-in pb-20">
      <header className="mb-12 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <IconListCheck className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Tâches Perso</h2>
        <p className="text-slate-500 text-sm">Libérez votre esprit des petites choses.</p>
        
        {personalTasks.length > 0 && (
          <div className="mt-6 flex flex-col items-center gap-2">
            <div className="w-full bg-slate-100 dark:bg-white/5 h-1 rounded-full overflow-hidden max-w-[150px]">
              <div 
                className="h-full bg-emerald-500 transition-all duration-1000"
                style={{ width: `${completionRate}%` }}
              ></div>
            </div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">{completionRate}% complété</span>
          </div>
        )}
      </header>

      <form onSubmit={handleAddTask} className="mb-10 relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl opacity-10 group-focus-within:opacity-25 blur transition duration-500"></div>
        <div className="relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden shadow-sm">
          <div className="flex items-center">
            <input 
                type="text" 
                placeholder="Nouvelle tâche perso..."
                className="flex-1 bg-transparent px-6 py-4 text-slate-900 dark:text-white focus:outline-none placeholder-slate-400"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
            />
            <button 
                type="submit"
                className="p-4 text-emerald-500 hover:text-emerald-400 transition-colors"
            >
                <IconPlus className="w-6 h-6" />
            </button>
          </div>
          
          <div className="px-6 py-2 border-t border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01] flex items-center gap-3">
            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Priorité:</span>
            <div className="flex gap-1.5">
                {(['LOW', 'MEDIUM', 'HIGH'] as const).map((p) => (
                    <button
                        key={p}
                        type="button"
                        onClick={() => setNewTaskPriority(p)}
                        className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider transition-all ${
                            newTaskPriority === p 
                            ? (p === 'HIGH' ? 'bg-red-500 text-white' : p === 'MEDIUM' ? 'bg-orange-500 text-white' : 'bg-slate-500 text-white')
                            : 'bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                        }`}
                    >
                        {p}
                    </button>
                ))}
            </div>
          </div>
        </div>
      </form>

      <div className="space-y-4">
        {sortedTasks.map((task) => {
            const isFocus = task.state === ItemState.IN_PROGRESS;
            const isDone = task.state === ItemState.DONE;

            return (
              <div key={task.id} className="animate-fade-in relative group/item">
                 {/* Badge Focus */}
                 {isFocus && (
                     <div className="absolute -top-2.5 right-4 z-20 bg-primary text-white text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full shadow-lg border border-white/10 flex items-center gap-1">
                         <IconTarget className="w-3 h-3" /> Sur le Dashboard
                     </div>
                 )}
                 
                 <div className={`transition-all duration-300 ${isFocus ? 'ring-2 ring-primary rounded-2xl shadow-[0_0_15px_rgba(var(--color-primary),0.2)]' : ''}`}>
                    <ItemCard 
                        isCompact={true}
                        item={task}
                        projects={projects}
                        onUpdateState={(id, s) => updateItem(id, { state: s })}
                        onUpdateDetails={(id, d) => updateItem(id, d)}
                        onDelete={deleteItem}
                    />
                 </div>

                 {/* Barre d'action Focus */}
                 {!isDone && (
                     <div className="mt-1 flex justify-end">
                        <button 
                            onClick={() => toggleFocus(task.id, task.state)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                                isFocus 
                                ? 'bg-white/5 text-slate-400 hover:bg-red-500/10 hover:text-red-500' 
                                : 'bg-white/5 text-slate-500 hover:bg-primary/10 hover:text-primary'
                            }`}
                        >
                            {isFocus ? (
                                <>
                                    <IconX className="w-3 h-3" /> Retirer du focus
                                </>
                            ) : (
                                <>
                                    <IconTarget className="w-3 h-3" /> Mettre en priorité
                                </>
                            )}
                        </button>
                     </div>
                 )}
              </div>
            );
        })}

        {personalTasks.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-slate-100 dark:border-white/5 rounded-3xl">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-widest">Aucune tâche en vue.</p>
            <p className="text-slate-500 text-[10px] mt-2 italic">Détendez-vous ou ajoutez une corvée.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PersonalTasksView;
