
import React from 'react';
import { IconSparkles, IconTarget, IconLayout, IconMap, IconCheckCircle, IconX, IconLightbulb, IconAlertTriangle } from '../components/ui/Icons';

interface LandingPageProps {
  onLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  return (
    <div className="h-full w-full overflow-y-auto bg-[#0B1120] text-slate-200 font-sans selection:bg-primary/30 scroll-smooth">
      <style>{`
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: #0B1120; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #4f46e5; }
        .glass-panel {
            background: rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.05);
        }
        .glow-text {
            text-shadow: 0 0 20px rgba(245, 158, 11, 0.3);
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
            <a href="#comparison" className="text-sm font-medium text-slate-400 hover:text-white transition-colors hidden md:block">Méthode</a>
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

      {/* IMAGE INTERFACE & FONCTIONNALITES */}
      <section className="px-4 mb-32 -mt-10 relative z-10">
        <div className="max-w-7xl mx-auto">
            {/* L'IMAGE (Simulation Interface) */}
            <div className="relative rounded-[2rem] bg-[#0F172A] border border-white/10 shadow-2xl shadow-primary/10 overflow-hidden mb-24 group transform hover:scale-[1.01] transition-transform duration-700">
                 {/* Browser Header */}
                 <div className="h-12 bg-slate-900 border-b border-white/5 flex items-center px-6 gap-2">
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500/20"></div>
                        <div className="w-3 h-3 rounded-full bg-amber-500/20"></div>
                        <div className="w-3 h-3 rounded-full bg-emerald-500/20"></div>
                    </div>
                    <div className="ml-4 px-4 py-1.5 bg-black/20 rounded-md text-[10px] text-slate-500 font-mono w-64 border border-white/5 flex items-center justify-center">focus-system.app/dashboard</div>
                 </div>

                 {/* App Content Mockup */}
                 <div className="aspect-[16/9] md:aspect-[21/9] bg-[#0B1120] relative p-6 flex">
                    {/* Mock Sidebar */}
                    <div className="w-64 hidden md:flex flex-col gap-4 border-r border-white/5 pr-6 h-full">
                        <div className="h-10 w-full bg-gradient-to-r from-primary/20 to-secondary/20 rounded-xl mb-4"></div>
                        <div className="space-y-2">
                             <div className="h-8 w-full bg-white/5 rounded-lg"></div>
                             <div className="h-8 w-3/4 bg-white/5 rounded-lg"></div>
                             <div className="h-8 w-5/6 bg-white/5 rounded-lg opacity-60"></div>
                        </div>
                        <div className="mt-auto p-4 bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-amber-500/20 rounded-2xl">
                             <div className="h-2 w-12 bg-amber-500/20 rounded mb-2"></div>
                             <div className="h-4 w-20 bg-amber-500/20 rounded"></div>
                        </div>
                    </div>

                    {/* Mock Board */}
                    <div className="flex-1 pl-6 grid grid-cols-3 gap-6 h-full overflow-hidden">
                        <div className="bg-slate-900/50 rounded-2xl border border-white/5 p-4 flex flex-col gap-3">
                             <div className="flex justify-between items-center mb-2">
                                <div className="h-4 w-20 bg-white/10 rounded"></div>
                                <div className="h-4 w-6 bg-white/10 rounded-full"></div>
                             </div>
                             <div className="h-24 bg-[#0B1120] rounded-xl border border-white/5 p-3 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                             </div>
                             <div className="h-24 bg-[#0B1120] rounded-xl border border-white/5 p-3 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                             </div>
                        </div>
                        <div className="bg-blue-900/10 rounded-2xl border border-blue-500/20 p-4 flex flex-col gap-3 relative">
                             <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-500 text-[9px] font-bold px-2 py-0.5 rounded text-white">FOCUS MODE</div>
                             <div className="flex justify-between items-center mb-2">
                                <div className="h-4 w-24 bg-blue-500/20 rounded"></div>
                             </div>
                             <div className="h-32 bg-[#0B1120] rounded-xl border border-blue-500/30 p-4 shadow-lg shadow-blue-500/10">
                                <div className="h-4 w-3/4 bg-white/20 rounded mb-3"></div>
                                <div className="h-2 w-full bg-white/5 rounded mb-1"></div>
                                <div className="h-2 w-5/6 bg-white/5 rounded"></div>
                                <div className="mt-4 flex gap-2">
                                    <div className="h-6 w-16 bg-blue-500/20 rounded"></div>
                                </div>
                             </div>
                        </div>
                        <div className="bg-slate-900/50 rounded-2xl border border-white/5 p-4 flex flex-col gap-3 opacity-60">
                             <div className="flex justify-between items-center mb-2">
                                <div className="h-4 w-20 bg-white/10 rounded"></div>
                             </div>
                             <div className="h-24 bg-[#0B1120] rounded-xl border border-white/5 grayscale"></div>
                        </div>
                    </div>
                 </div>
                 
                 {/* Overlay Gradient */}
                 <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-transparent to-transparent pointer-events-none"></div>
            </div>

            {/* FEATURES GRID */}
            <div id="features" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Charge Mentale */}
                <div className="glass-panel p-8 rounded-3xl hover:border-primary/40 transition-all group">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                        <IconLayout className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-black mb-3 text-white uppercase tracking-tight">Charge mentale</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">Maîtrise ton flux en limitant tes priorités. Moins de bruit, plus d'exécution concrète.</p>
                </div>

                {/* Focus Score */}
                <div className="glass-panel p-8 rounded-3xl hover:border-emerald-500/40 transition-all group">
                    <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center mb-6 text-emerald-500 group-hover:scale-110 transition-transform">
                        <IconTarget className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-black mb-3 text-white uppercase tracking-tight">Focus Score</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">Un algorithme qui mesure ton efficience réelle quotidienne par rapport à ton potentiel.</p>
                </div>

                {/* Mind Map */}
                <div className="glass-panel p-8 rounded-3xl hover:border-fuchsia-500/40 transition-all group">
                    <div className="w-12 h-12 bg-fuchsia-500/10 rounded-xl flex items-center justify-center mb-6 text-fuchsia-500 group-hover:scale-110 transition-transform">
                        <IconMap className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-black mb-3 text-white uppercase tracking-tight">Mind Map</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">Connecte tes idées à tes projets pour une architecture de production sans friction.</p>
                </div>

                {/* Analyse */}
                <div className="glass-panel p-8 rounded-3xl hover:border-amber-500/40 transition-all group">
                    <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center mb-6 text-amber-500 group-hover:scale-110 transition-transform">
                        <IconSparkles className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-black mb-3 text-white uppercase tracking-tight">Analyse</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">Visualise où va ton énergie et ajuste ton système pour une performance continue.</p>
                </div>

            </div>
        </div>
      </section>

      {/* COMPARISON SECTION */}
      <section id="comparison" className="py-24 px-6 relative bg-[#080B14] border-y border-white/5">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none opacity-40"></div>
         
         <div className="max-w-7xl mx-auto relative z-10">
            <div className="text-center mb-20">
                <h2 className="text-3xl md:text-5xl font-black text-white mb-6 uppercase italic tracking-tight leading-[0.9]">
                    Arrête d'organiser. <br className="hidden md:block"/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500 not-italic glow-text">Commence à produire.</span>
                </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/10 border border-white/10 rounded-[2.5rem] overflow-hidden shadow-2xl">
                {/* OLD WAY */}
                <div className="bg-[#0F172A] p-10 md:p-16 flex flex-col justify-center">
                    <div className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-10 flex items-center gap-2">
                        <IconX className="w-4 h-4" /> Outils Classiques
                    </div>
                    <ul className="space-y-10">
                        <li className="group opacity-60 hover:opacity-100 transition-opacity">
                            <h4 className="text-white font-bold text-lg mb-2">Gèrent des listes</h4>
                            <p className="text-slate-500 text-sm leading-relaxed">Accumulation infinie de tâches sans direction claire.</p>
                        </li>
                        <li className="group opacity-60 hover:opacity-100 transition-opacity">
                            <h4 className="text-white font-bold text-lg mb-2">Encouragent l'empilement</h4>
                            <p className="text-slate-500 text-sm leading-relaxed">Sensation constante de surcharge et de retard.</p>
                        </li>
                        <li className="group opacity-60 hover:opacity-100 transition-opacity">
                            <h4 className="text-white font-bold text-lg mb-2">Mesurent l'activité</h4>
                            <p className="text-slate-500 text-sm leading-relaxed">On se sent occupé, mais on ne livre rien de concret.</p>
                        </li>
                    </ul>
                </div>

                {/* NEW WAY */}
                <div className="bg-[#111827] p-10 md:p-16 relative overflow-hidden flex flex-col justify-center">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[80px] rounded-full pointer-events-none"></div>
                    
                    <div className="text-xs font-black uppercase tracking-[0.2em] text-amber-500 mb-10 flex items-center gap-2 relative z-10">
                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div> Focus-Sys
                    </div>
                    
                    <ul className="space-y-10 relative z-10">
                        <li>
                            <h4 className="text-white font-black text-xl mb-2 italic">Gère ton système cognitif</h4>
                            <p className="text-slate-400 text-sm leading-relaxed">Structure tes idées via le <span className="text-white font-bold">Mind Map</span> pour agir sans friction.</p>
                        </li>
                        <li>
                            <h4 className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500 font-black text-xl mb-2 italic glow-text">Limite la dispersion</h4>
                            <p className="text-amber-500/80 text-sm leading-relaxed font-medium">Le Focus Engine force le flux optimal (Rule of 3).</p>
                        </li>
                        <li>
                            <h4 className="text-white font-black text-xl mb-2 italic">Mesure la performance</h4>
                            <p className="text-slate-400 text-sm leading-relaxed">Analyse basée sur l'<span className="text-white font-bold">efficience réelle</span>, pas le temps de présence.</p>
                        </li>
                    </ul>
                </div>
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

export default LandingPage;
