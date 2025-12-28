
import React from 'react';
import { IconSparkles, IconTarget, IconLayout, IconMap, IconCheckCircle, IconX } from '../components/ui/Icons';

interface LandingPageProps {
  onLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  return (
    <div className="h-full w-full overflow-y-auto bg-[#0B1120] text-slate-200 font-sans selection:bg-primary/30 scroll-smooth">
      <style>{`
        /* Custom Scrollbar adaptée au thème original */
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #0B1120; 
        }
        ::-webkit-scrollbar-thumb {
          background: #1e293b; 
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #4f46e5; 
        }
      `}</style>
      
      {/* HEADER */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0B1120]/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="font-bold text-white text-lg">FS</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-white hidden sm:block">Focus System</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#pricing" className="text-sm font-medium text-slate-400 hover:text-white transition-colors hidden md:block">Tarifs</a>
            <button 
              onClick={onLogin}
              className="bg-white text-slate-900 px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-200 transition-all active:scale-95"
            >
              Connexion
            </button>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-40 pb-20 md:pt-52 md:pb-32 px-6 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/20 rounded-full blur-[120px] -z-10 pointer-events-none opacity-50"></div>
        
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8 animate-fade-in">
            <IconSparkles className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">Maker Pro Edition</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight mb-8 leading-[1.1] animate-slide-up">
            Ne gérez plus vos tâches. <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Accomplissez-les.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
            L'OS de productivité radical pour les développeurs et les makers. 
            Combinez Mind Mapping, contraintes WIP et Intelligence Artificielle pour expédier vos projets.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <button 
              onClick={onLogin}
              className="w-full sm:w-auto px-8 py-4 bg-primary text-white text-sm font-black uppercase tracking-widest rounded-2xl shadow-[0_0_30px_rgba(79,70,229,0.4)] hover:scale-105 transition-transform"
            >
              Commencer Gratuitement
            </button>
            <a href="#features" className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 text-white text-sm font-black uppercase tracking-widest rounded-2xl hover:bg-white/10 transition-colors">
              Découvrir le système
            </a>
          </div>
        </div>
      </section>

      {/* UI PREVIEW */}
      <section className="px-4 mb-32">
        <div className="max-w-6xl mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary via-purple-500 to-secondary rounded-[2.5rem] opacity-30 blur-xl group-hover:opacity-50 transition-opacity duration-1000"></div>
            <div className="relative bg-[#0F172A] border border-white/10 rounded-[2rem] overflow-hidden shadow-2xl aspect-[16/9] flex items-center justify-center">
                 {/* Abstract UI representation */}
                 <div className="w-full h-full p-8 grid grid-cols-12 gap-6 opacity-80">
                    <div className="col-span-3 hidden md:flex flex-col gap-4 border-r border-white/5 pr-6">
                        <div className="h-10 w-full bg-white/5 rounded-xl"></div>
                        <div className="h-8 w-3/4 bg-white/5 rounded-lg"></div>
                        <div className="h-8 w-full bg-white/5 rounded-lg"></div>
                        <div className="h-8 w-5/6 bg-white/5 rounded-lg"></div>
                        <div className="mt-auto h-20 w-full bg-gradient-to-br from-amber-500/20 to-orange-600/20 rounded-2xl border border-amber-500/20"></div>
                    </div>
                    <div className="col-span-12 md:col-span-9 flex flex-col gap-6">
                        <div className="flex justify-between items-end">
                            <div className="h-16 w-1/2 bg-white/5 rounded-2xl"></div>
                            <div className="h-24 w-1/3 bg-white/5 rounded-2xl border border-primary/20"></div>
                        </div>
                        <div className="flex-1 bg-white/5 rounded-2xl border border-white/5 p-6 grid grid-cols-3 gap-6">
                             <div className="bg-[#0B1120] rounded-xl border border-white/5"></div>
                             <div className="bg-[#0B1120] rounded-xl border border-primary/30 relative overflow-hidden">
                                <div className="absolute inset-0 bg-primary/5"></div>
                             </div>
                             <div className="bg-[#0B1120] rounded-xl border border-white/5"></div>
                        </div>
                    </div>
                 </div>
                 <div className="absolute inset-0 flex items-center justify-center">
                    <button onClick={onLogin} className="px-8 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white font-bold hover:bg-white/20 transition-all flex items-center gap-2 group-hover:scale-110">
                        <IconLayout className="w-5 h-5" /> Explorer l'interface
                    </button>
                 </div>
            </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
            <div className="text-center mb-20">
                <h2 className="text-3xl md:text-5xl font-black text-white mb-6">Un Workflow <span className="text-primary">Supérieur.</span></h2>
                <p className="text-slate-400 max-w-2xl mx-auto">La plupart des outils vous noient sous les listes. Focus System vous force à prioriser.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <FeatureCard 
                    icon={<IconTarget className="w-8 h-8 text-primary" />}
                    title="Limite WIP Radicale"
                    desc="Vous ne pouvez pas avoir plus de 3 tâches en cours. Finissez avant de commencer autre chose. Le système vous bloque physiquement."
                />
                <FeatureCard 
                    icon={<IconMap className="w-8 h-8 text-secondary" />}
                    title="Atelier Visuel HD"
                    desc="Transformez vos idées en plans d'action avec notre moteur de Mind Mapping infini intégré nativement aux tâches."
                />
                <FeatureCard 
                    icon={<IconSparkles className="w-8 h-8 text-amber-500" />}
                    title="Assistant IA Natif"
                    desc="Utilisez Gemini pour décomposer une tâche complexe en sous-étapes ou obtenir un audit de votre productivité."
                />
            </div>
        </div>
      </section>

      {/* SOCIAL PROOF / STATS */}
      <section className="py-20 border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            <div>
                <div className="text-4xl font-black text-white mb-2">3</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Slots Focus Max</div>
            </div>
            <div>
                <div className="text-4xl font-black text-white mb-2">∞</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Projets (Pro)</div>
            </div>
            <div>
                <div className="text-4xl font-black text-white mb-2">AI</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Powered</div>
            </div>
            <div>
                <div className="text-4xl font-black text-white mb-2">100%</div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Offline Ready</div>
            </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-32 px-6">
        <div className="max-w-5xl mx-auto">
             <div className="text-center mb-16">
                <h2 className="text-3xl md:text-5xl font-black text-white mb-6">Investissez dans votre <span className="text-amber-500">Focus.</span></h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                {/* FREE */}
                <div className="bg-slate-900/50 border border-white/10 rounded-[2.5rem] p-10 hover:border-white/20 transition-all">
                    <h3 className="text-2xl font-bold text-white mb-2">Starter</h3>
                    <div className="text-4xl font-black text-slate-500 mb-6">0€</div>
                    <ul className="space-y-4 mb-8">
                        <li className="flex gap-3 text-slate-300 text-sm"><IconCheckCircle className="w-5 h-5 text-emerald-500" /> 1 Projet Actif</li>
                        <li className="flex gap-3 text-slate-300 text-sm"><IconCheckCircle className="w-5 h-5 text-emerald-500" /> Gestion WIP (Max 3)</li>
                        <li className="flex gap-3 text-slate-300 text-sm"><IconCheckCircle className="w-5 h-5 text-emerald-500" /> 3 Idées en Inbox</li>
                        <li className="flex gap-3 text-slate-500 text-sm"><IconX className="w-5 h-5" /> Pas de Mind Map</li>
                        <li className="flex gap-3 text-slate-500 text-sm"><IconX className="w-5 h-5" /> Pas d'IA</li>
                    </ul>
                    <button onClick={onLogin} className="w-full py-4 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-colors">
                        Créer un compte
                    </button>
                </div>

                {/* PRO */}
                <div className="bg-slate-900 border border-amber-500/30 rounded-[2.5rem] p-12 relative overflow-hidden shadow-2xl shadow-amber-900/20 scale-105">
                    <div className="absolute top-0 right-0 bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-bl-2xl">
                        Populaire
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">Maker Pro</h3>
                    <div className="text-5xl font-black text-white mb-6">4,90€ <span className="text-lg text-slate-500 font-normal">/mois</span></div>
                    <p className="text-amber-500 text-xs font-bold uppercase tracking-widest mb-8">Tout illimité + Intelligence Artificielle</p>
                    
                    <ul className="space-y-4 mb-10">
                        <li className="flex gap-3 text-white text-sm"><IconCheckCircle className="w-5 h-5 text-amber-500" /> Projets Illimités</li>
                        <li className="flex gap-3 text-white text-sm"><IconCheckCircle className="w-5 h-5 text-amber-500" /> Mind Mapping Infini HD</li>
                        <li className="flex gap-3 text-white text-sm"><IconCheckCircle className="w-5 h-5 text-amber-500" /> Assistant IA (Gemini)</li>
                        <li className="flex gap-3 text-white text-sm"><IconCheckCircle className="w-5 h-5 text-amber-500" /> Analytics Avancés</li>
                    </ul>
                    <button onClick={onLogin} className="w-full py-4 rounded-xl bg-amber-500 text-white font-black uppercase tracking-widest shadow-lg shadow-amber-500/20 hover:bg-amber-400 transition-colors">
                        Devenir Pro
                    </button>
                </div>
            </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 border-t border-white/5 text-center px-6">
        <p className="text-slate-500 text-xs">
            © 2025 Focus System. Construit pour les bâtisseurs.
        </p>
      </footer>

    </div>
  );
};

const FeatureCard = ({ icon, title, desc }: any) => (
    <div className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-primary/30 transition-all hover:-translate-y-1">
        <div className="mb-6 bg-[#0B1120] w-16 h-16 rounded-2xl flex items-center justify-center border border-white/10 shadow-lg">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
        <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
    </div>
);

export default LandingPage;
