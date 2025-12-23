
import React, { useEffect, useState } from 'react';
import { db } from '../services/storage';
import { Item, ItemState, Project, ProjectType } from '../types';
import { IconLayout, IconPlus, IconTrash } from '../components/ui/Icons';

interface ProjectsViewProps {
    onSelectProject: (id: string) => void;
}

const ProjectsView: React.FC<ProjectsViewProps> = ({ onSelectProject }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  // Fix: Await async data loading
  useEffect(() => {
    const fetchData = async () => {
      const p = await db.getProjects();
      const i = await db.getItems();
      setProjects(p);
      setItems(i);
    };
    fetchData();
  }, []);

  const getProjectProgress = (projectId: string) => {
    const projectItems = items.filter(i => i.projectId === projectId);
    if (projectItems.length === 0) return 0;
    const doneItems = projectItems.filter(i => i.state === ItemState.DONE);
    return Math.round((doneItems.length / projectItems.length) * 100);
  };

  // Fix: Await async project creation
  const handleCreateProject = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newProjectName.trim()) return;
      
      const newP = await db.createProject({
          name: newProjectName,
          objective: 'Nouvel objectif de projet',
          type: ProjectType.PROFESSIONAL,
          status: 'ACTIVE' as any,
      });
      
      setProjects([...projects, newP]);
      setNewProjectName('');
      setIsCreating(false);
  };

  const handleDeleteProject = async (e: React.MouseEvent, projectId: string) => {
      e.stopPropagation(); // Empêche l'ouverture du projet
      if (window.confirm("Voulez-vous vraiment supprimer ce projet et toutes ses tâches ? Cette action est irréversible.")) {
          await db.deleteProject(projectId);
          setProjects(prev => prev.filter(p => p.id !== projectId));
          setItems(prev => prev.filter(i => i.projectId !== projectId)); // Clean UI state pour les calculs de progression
      }
  };

  return (
    <div className="animate-fade-in pb-12">
         <header className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Vos Missions</h2>
                <p className="text-slate-500 dark:text-slate-400">Gérez vos projets comme des produits.</p>
            </div>
            <button 
                onClick={() => setIsCreating(true)}
                className="bg-gradient-to-r from-primary to-fuchsia-600 hover:from-primary/80 hover:to-fuchsia-600/80 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-primary/20 transition-all hover:scale-105">
                <IconPlus className="w-4 h-4" />
                Nouveau Projet
            </button>
        </header>

        {isCreating && (
            <div className="mb-8 glass-panel bg-white dark:bg-slate-900/40 p-6 rounded-xl animate-slide-up shadow-lg border border-slate-200 dark:border-white/5">
                <form onSubmit={handleCreateProject}>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Nom de la mission</label>
                    <input 
                        autoFocus
                        type="text" 
                        placeholder="Ex: Lancer SaaS v1..." 
                        className="w-full bg-slate-100 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg p-3 text-slate-900 dark:text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary mb-4 transition-all"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                    />
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors">Annuler</button>
                        <button type="submit" className="px-4 py-2 text-sm bg-slate-900 dark:bg-white text-white dark:text-black font-bold rounded-lg hover:bg-slate-700 dark:hover:bg-slate-200 transition-colors">Initialiser</button>
                    </div>
                </form>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((project, idx) => {
                const progress = getProjectProgress(project.id);
                return (
                    <div 
                        key={project.id} 
                        onClick={() => onSelectProject(project.id)}
                        className="group relative bg-white/50 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200 dark:border-white/5 rounded-2xl p-6 cursor-pointer hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 overflow-hidden shadow-sm dark:shadow-none"
                        style={{ animationDelay: `${idx * 0.1}s` }}
                    >
                        {/* Background Gradient Blob on Hover */}
                        <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 dark:bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/20 dark:group-hover:bg-primary/30 transition-all duration-700"></div>
                        
                        {/* Delete Button - Appears on hover */}
                        <button 
                            onClick={(e) => handleDeleteProject(e, project.id)}
                            className="absolute top-4 right-4 z-20 p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                            title="Supprimer le projet"
                        >
                            <IconTrash className="w-4 h-4" />
                        </button>

                        <div className="relative z-10 flex justify-between items-start mb-6 pr-8">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 dark:text-white group-hover:text-primary transition-colors">{project.name}</h3>
                                <div className="mt-1 flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]"></span>
                                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono uppercase tracking-wider">{project.type}</span>
                                </div>
                            </div>
                            <span className="text-2xl font-mono font-bold text-slate-300 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-white transition-colors">{progress}%</span>
                        </div>
                        
                        <p className="relative z-10 text-sm text-slate-500 dark:text-slate-400 mb-8 h-10 line-clamp-2 leading-relaxed">{project.objective}</p>
                        
                        <div className="relative w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div 
                                className="absolute top-0 left-0 h-full bg-gradient-to-r from-secondary to-primary rounded-full transition-all duration-1000 ease-out group-hover:shadow-[0_0_10px_rgba(6,182,212,0.5)]" 
                                style={{ width: `${progress}%` }}
                            ></div>
                        </div>
                    </div>
                );
            })}
        </div>
    </div>
  );
};

export default ProjectsView;
