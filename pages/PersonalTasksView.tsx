
import React, { useState, useMemo } from 'react';
import { ItemType, ItemState } from '../types';
import { useData } from '../context/DataContext';
import { IconPlus, IconListCheck, IconTrash, IconCheckCircle } from '../components/ui/Icons';

const PersonalTasksView: React.FC = () => {
  const { items, addItem, updateItem, deleteItem } = useData();
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Filtrer pour obtenir les tâches personnelles (on utilise le type IDEA ou on peut simplement utiliser des tâches sans projectId)
  // Pour cette vue, on va considérer que les tâches "Perso" sont des tâches qui n'appartiennent à aucun projet
  const personalTasks = useMemo(() => {
    return items.filter(item => !item.projectId && item.type === ItemType.TASK);
  }, [items]);

  const sortedTasks = useMemo(() => {
    return [...personalTasks].sort((a, b) => {
      // Les non-terminés d'abord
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

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    await addItem({
      title: newTaskTitle,
      type: ItemType.TASK,
      projectId: null,
      priority: 'MEDIUM',
      state: ItemState.BACKLOG
    });

    setNewTaskTitle('');
  };

  const toggleTask = (id: string, currentState: ItemState) => {
    updateItem(id, {
      state: currentState === ItemState.DONE ? ItemState.BACKLOG : ItemState.DONE
    });
  };

  return (
    <div className="max-w-xl mx-auto animate-fade-in pb-20">
      <header className="mb-12 text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-emerald-500/20">
          <IconListCheck className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Checklist Perso</h2>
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
        <div className="relative flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl overflow-hidden shadow-sm">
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
      </form>

      <div className="space-y-3">
        {sortedTasks.map((task) => (
          <div 
            key={task.id}
            className={`group flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 ${
              task.state === ItemState.DONE 
              ? 'bg-slate-50/50 dark:bg-white/[0.02] border-transparent opacity-50' 
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/5 hover:border-emerald-500/30 hover:shadow-lg hover:shadow-emerald-500/5'
            }`}
          >
            <button 
              onClick={() => toggleTask(task.id, task.state)}
              className={`w-6 h-6 rounded-lg flex items-center justify-center border-2 transition-all ${
                task.state === ItemState.DONE 
                ? 'bg-emerald-500 border-emerald-500 text-white' 
                : 'border-slate-200 dark:border-white/10 text-transparent hover:border-emerald-500'
              }`}
            >
              <IconCheckCircle className="w-4 h-4" />
            </button>
            
            <span className={`flex-1 text-sm font-medium transition-all ${
              task.state === ItemState.DONE 
              ? 'text-slate-400 line-through' 
              : 'text-slate-800 dark:text-slate-200'
            }`}>
              {task.title}
            </span>

            <button 
              onClick={() => deleteItem(task.id)}
              className="p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
            >
              <IconTrash className="w-4 h-4" />
            </button>
          </div>
        ))}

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
