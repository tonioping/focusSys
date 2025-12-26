
import React, { useState } from 'react';
import { ItemState, ProjectType, FREE_PROJECT_LIMIT } from '../types';
import { IconPlus, IconTrash, IconSparkles } from '../components/ui/Icons';
import { useData } from '../context/DataContext';
import PricingModal from '../components/PricingModal';

interface ProjectsViewProps {
    onSelectProject: (id: string) => void;
}

const ProjectsView: React.FC<ProjectsViewProps> = ({ onSelectProject }) => {
  const { projects, items, addProject, deleteProject, plan } = useData();
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [showPricing, setShowPricing] = useState(false);

  const isLimitReached = plan === 'FREE' && projects.length >= FREE_PROJECT_LIMIT;

  const getProjectProgress = (projectId: string) => {
    const projectItems = items.filter(i => i.projectId === projectId);
    if (projectItems.length === 0) return 0;
    const doneItems = projectItems.filter(i => i.state === ItemState.DONE);
    return Math.round((doneItems.length / projectItems.length) * 100);
  };

  const handleCreateProject = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newProjectName.trim()) return;
      await addProject({
          name: newProjectName,
          objective: 'Nouvel objectif de projet',
          type: ProjectType.PROFESSIONAL,
          status: 'ACTIVE' as any,
      });
      setNewProjectName('');
      setIsCreating(false);
  };

  return (
    <div className="animate-fade-in pb-12">
        {showPricing && <PricingModal onClose={() => setShowPricing(false)} />}
        
         <header className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Vos Projets</h2>
                <p className="text-slate-500 dark:text-slate-400">Gérez vos projets comme des produits.</p>
            </div>
            
            {isLimitReached ? (
                <button 
                    onClick={() => setShowPricing(true)}
                    className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-primary/20 transition-all hover:scale-105">
                    <IconSparkles className="w-4 h-4" />
                    Débloquer les projets
                </button>
            ) : (
                <button 
                    onClick={() => setIsCreating(true)}
                    className="bg-slate-900 dark:bg-white text-white dark:text-black px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg transition-all hover:scale-105">
                    <IconPlus className="w-4 h-4" />
                    Nouveau Projet
                </button>
            )}
        </header>

        {isCreating && (
            <div className="mb-8 glass-panel bg-white dark:bg-slate-900/40 p-6 rounded-3xl animate-slide-up shadow-lg border border-slate-200 dark:border-white/5">
                <form onSubmit={handleCreateProject}>
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Nom du projet</label>
                    <input 
                        autoFocus
                        type="text" 
                        placeholder="Ex: Lancer SaaS v1..." 
                        className="w-full bg-slate-100 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-xl p-3 text-slate-900 dark:text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary mb-4 transition-all"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                    />
                    <div className="flex justify-end gap-3">
                        <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors">Annuler</button>
                        <button type="submit" className="px-4 py-2 text-sm bg-primary text-white font-bold rounded-lg hover:bg-primary/80 transition-colors">Initialiser</button>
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
                        className="group relative bg-white/50 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200 dark:border-white/5 rounded-[2.5rem] p-8 cursor-pointer hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 overflow-hidden shadow-sm"
                        style={{ animationDelay: `${idx * 0.1}s` }}
                    >
                        <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-700"></div>
                        <div className="relative z-10 flex justify-between items-start mb-6">
                            <div>
                                <h3 className="text-xl font-black text-slate-800 dark:text-white group-hover:text-primary transition-colors">{project.name}</h3>
                                <div className="mt-1 flex items-center gap-2">
                                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{project.type}</span>
                                </div>
                            </div>
                            <span className="text-2xl font-mono font-black text-slate-300 dark:text-slate-600 group-hover:text-primary transition-colors">{progress}%</span>
                        </div>
                        <div className="relative w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-1000 ease-out" style={{ width: `${progress}%` }}></div>
                        </div>
                    </div>
                );
            })}

            {isLimitReached && (
                <div 
                    onClick={() => setShowPricing(true)}
                    className="group border border-dashed border-slate-200 dark:border-white/5 rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-primary/[0.02] hover:border-primary/30 transition-all"
                >
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <IconSparkles className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-sm font-bold mb-1">Passer à l'offre Pro</h3>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest">Pour créer des projets illimités</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default ProjectsView;
