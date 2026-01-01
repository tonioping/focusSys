
import React from 'react';
import { IconTarget, IconLayout, IconLightbulb, IconMap, IconBook, IconListCheck, IconSparkles, IconX, IconCheckCircle } from '../components/ui/Icons';

interface HelpViewProps {
  onBack: () => void;
}

const HelpView: React.FC<HelpViewProps> = ({ onBack }) => {
  const sections = [
    {
      title: "Focus (Dashboard)",
      icon: <IconTarget className="w-5 h-5 text-primary" />,
      desc: "Votre tableau de bord quotidien. Il applique la règle des 3 priorités : vous ne pouvez pas avoir plus de 3 tâches 'En Cours' simultanément pour garantir votre efficacité.",
      tips: "Utilisez le minuteur Pomodoro intégré sur chaque carte active pour suivre votre temps."
    },
    {
      title: "Projets (Kanban)",
      icon: <IconLayout className="w-5 h-5 text-blue-500" />,
      desc: "Gérez vos projets professionnels. Glissez-déposez les tâches entre les colonnes. La colonne 'En Cours' est synchronisée avec votre Dashboard Focus.",
      tips: "Glissez une tâche sur une date du calendrier (en haut) pour la planifier."
    },
    {
      title: "Apprendre (Gamification)",
      icon: <IconBook className="w-5 h-5 text-fuchsia-500" />,
      desc: "Suivez votre montée en compétence. Chaque sujet terminé rapporte 100 XP, chaque sujet en cours rapporte 20 XP. Montez de niveau pour rester motivé.",
      tips: "Le mode édition (crayon) vous permet de prendre des notes directement dans la carte."
    },
    {
      title: "Idées (Inbox)",
      icon: <IconLightbulb className="w-5 h-5 text-amber-500" />,
      desc: "Zone de décharge mentale. Capturez tout ce qui vous passe par la tête rapidement. Vous pourrez plus tard convertir ces idées en tâches concrètes dans un projet.",
      tips: "Assignez une priorité dès la création pour trier vos idées plus tard."
    },
    {
      title: "Mind Map (Atelier Visuel)",
      icon: <IconMap className="w-5 h-5 text-purple-500" />,
      desc: "Espace infini pour brainstormer. Créez des nœuds, liez-les entre eux. Idéal pour structurer un projet complexe avant de créer les tâches.",
      tips: "Double-cliquez n'importe où pour créer un nœud. Maintenez le clic sur un nœud pour faire apparaître les outils."
    },
    {
      title: "Tâches Perso",
      icon: <IconListCheck className="w-5 h-5 text-emerald-500" />,
      desc: "Une liste simple pour tout ce qui n'est pas lié au travail (courses, rendez-vous, etc.). Ces tâches n'impactent pas vos statistiques de productivité pro.",
      tips: "Vous pouvez 'épingler' une tâche perso sur le Dashboard principal pour ne pas l'oublier."
    },
    {
      title: "Analyse (Stats)",
      icon: <IconSparkles className="w-5 h-5 text-orange-500" />,
      desc: "Comprenez comment vous travaillez. Le 'Focus Score' calcule votre discipline (respect du WIP) et votre productivité (tâches finies).",
      tips: "Visez un score > 80 pour être considéré comme un 'Maker Pro'."
    }
  ];

  return (
    <div className="animate-fade-in max-w-4xl mx-auto pb-20 px-4 pt-6">
      <button 
        onClick={onBack} 
        className="mb-8 flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors text-xs font-black uppercase tracking-widest group"
      >
        <IconX className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Retour aux paramètres
      </button>

      <header className="mb-12">
        <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Guide du Système</h2>
        <p className="text-slate-500 text-sm font-medium">Comment tirer le meilleur parti de votre OS de productivité.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((section, idx) => (
          <div 
            key={idx} 
            className="bg-surface border border-slate-200 dark:border-white/5 rounded-[2rem] p-6 hover:border-primary/20 transition-all duration-300 hover:shadow-lg dark:hover:shadow-white/5"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                {section.icon}
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{section.title}</h3>
            </div>
            
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6 font-medium">
              {section.desc}
            </p>

            <div className="bg-slate-100 dark:bg-slate-900/50 rounded-xl p-4 border border-slate-200 dark:border-white/5 flex gap-3">
              <IconCheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Pro Tip</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 italic">"{section.tips}"</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center p-8 rounded-[2.5rem] bg-gradient-to-br from-primary/10 to-transparent border border-primary/20">
        <h3 className="text-lg font-bold text-primary mb-2">Besoin d'aide supplémentaire ?</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">Notre équipe support est disponible pour les membres Maker Pro.</p>
        <a href="mailto:support@focus.system" className="inline-flex items-center justify-center px-6 py-3 bg-primary text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
          Contacter le support
        </a>
      </div>
    </div>
  );
};

export default HelpView;
