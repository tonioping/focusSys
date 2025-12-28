
import React from 'react';

interface LandingPageProps {
  onLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  return (
    <div className="h-full w-full overflow-y-auto bg-[#0B0F19] text-white font-sans selection:bg-orange-500 selection:text-black scroll-smooth">
      <style>{`
        .text-glow-orange {
            text-shadow: 0 0 20px rgba(249, 115, 22, 0.4);
        }
        .card-glass {
            background: rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.05);
        }
        @keyframes pulse-soft {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
        .animate-pulse-soft {
            animation: pulse-soft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        
        /* Custom Scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #0B0F19; 
        }
        ::-webkit-scrollbar-thumb {
          background: #1e293b; 
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #f97316; 
        }
      `}</style>

      {/* NAVIGATION */}
      <nav className="fixed w-full z-50 bg-[#0B0F19]/80 backdrop-blur-md border-b border-white/5">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center shadow-[0_0_15px_rgba(249,115,22,0.4)]">
                    <span className="text-black font-black text-xs">FS</span>
                </div>
                <span className="font-black uppercase tracking-tighter text-xl italic">Focus<span className="text-orange-500">Sys</span></span>
            </div>
            <div className="hidden md:flex gap-8 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">
                <a href="#features" className="hover:text-orange-500 transition-colors">Focus Engine</a>
                <a href="#comparaison" className="hover:text-orange-500 transition-colors">Performance</a>
                <a href="#analyse" className="hover:text-orange-500 transition-colors">Analyse</a>
            </div>
            <button onClick={onLogin} className="px-5 py-2 border border-orange-500/50 text-orange-500 hover:bg-orange-500 hover:text-black transition-all rounded font-bold uppercase text-[10px] tracking-widest">
                Start Free
            </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-32 pb-20 md:pt-48 md:pb-32">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-orange-500/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-500/5 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="container mx-auto px-6 relative z-10 text-center">
            <div className="inline-flex items-center px-3 py-1 mb-8 rounded-full border border-orange-500/30 bg-orange-500/10">
                <span className="text-[10px] font-bold tracking-[0.2em] text-orange-500 uppercase">Maker Pro Performance System</span>
            </div>

            <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-8 uppercase italic leading-[0.85]">
                Transforme ton focus en <br/>
                <span className="text-orange-500 not-italic text-glow-orange">performance réelle.</span>
            </h1>

            <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-400 mb-12 leading-relaxed">
                Focus-Sys est un <strong className="text-white font-semibold">Focus Engine</strong> conçu pour les makers et solopreneurs qui veulent réduire leur charge mentale et livrer chaque semaine.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                <button onClick={onLogin} className="w-full sm:w-auto px-10 py-5 bg-orange-500 hover:bg-orange-400 text-black font-black rounded transition-all transform hover:scale-105 uppercase tracking-widest text-sm shadow-[0_0_30px_rgba(249,115,22,0.3)]">
                    Activer mon Focus Engine
                </button>
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest italic opacity-60">
                    — No CC. Conçu pour ceux qui produisent.
                </span>
            </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24 bg-[#080B12]">
        <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Charge Mentale */}
                <div className="group p-8 rounded-2xl card-glass hover:border-orange-500/30 transition-all">
                    <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center mb-6 text-orange-500 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    </div>
                    <h3 className="text-lg font-black mb-3 uppercase italic tracking-tight">Charge mentale</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">Maîtrise ton flux en limitant tes priorités. Moins de bruit, plus d'exécution concrète.</p>
                </div>

                {/* Focus Score */}
                <div className="group p-8 rounded-2xl card-glass hover:border-orange-500/30 transition-all">
                    <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center mb-6 text-orange-500 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                    </div>
                    <h3 className="text-lg font-black mb-3 uppercase italic tracking-tight">Focus Score</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">Un algorithme qui mesure ton efficience réelle quotidienne par rapport à ton potentiel.</p>
                </div>

                {/* Mind Map */}
                <div className="group p-8 rounded-2xl card-glass hover:border-orange-500/30 transition-all">
                    <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center mb-6 text-orange-500 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.172-1.172a4 4 0 115.656 5.656L17 13"></path></svg>
                    </div>
                    <h3 className="text-lg font-black mb-3 uppercase italic tracking-tight">Mind Map</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">Connecte tes idées à tes projets pour une architecture de production sans friction.</p>
                </div>

                {/* Analyse */}
                <div id="analyse" className="group p-8 rounded-2xl card-glass hover:border-orange-500/30 transition-all">
                    <div className="w-12 h-12 bg-orange-500/10 rounded-lg flex items-center justify-center mb-6 text-orange-500 group-hover:scale-110 transition-transform">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path></svg>
                    </div>
                    <h3 className="text-lg font-black mb-3 uppercase italic tracking-tight">Analyse</h3>
                    <p className="text-gray-400 text-sm leading-relaxed">Visualise où va ton énergie et ajuste ton système pour une performance continue.</p>
                </div>
            </div>
        </div>
      </section>

      {/* COMPARAISON SECTION */}
      <section id="comparaison" className="py-24 bg-[#0B0F19]">
        <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl md:text-5xl font-black uppercase italic mb-16 leading-tight">
                Arrête d'organiser. <br className="md:hidden"/> <span className="text-orange-500 not-italic">Commence à produire.</span>
            </h2>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-px bg-white/10 border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                {/* Old Way */}
                <div className="bg-[#0D111C] p-10 text-left">
                    <div className="text-gray-600 font-black uppercase tracking-[0.2em] text-[10px] mb-8">Outils Classiques</div>
                    <ul className="space-y-8">
                        <li className="flex flex-col opacity-40">
                            <span className="font-bold text-sm uppercase tracking-wider text-white">Gèrent des listes</span>
                            <span class="text-xs text-gray-500 mt-1">Accumulation infinie de tâches sans direction claire.</span>
                        </li>
                        <li className="flex flex-col opacity-40">
                            <span class="font-bold text-sm uppercase tracking-wider text-white">Encouragent l'empilement</span>
                            <span class="text-xs text-gray-500 mt-1">Sensation constante de surcharge et de retard.</span>
                        </li>
                        <li className="flex flex-col opacity-40">
                            <span class="font-bold text-sm uppercase tracking-wider text-white">Mesurent l'activité</span>
                            <span class="text-xs text-gray-500 mt-1">On se sent occupé, mais on ne livre rien de concret.</span>
                        </li>
                    </ul>
                </div>
                {/* New Way */}
                <div className="bg-[#0F131E] p-10 text-left relative border-t-4 md:border-t-0 md:border-l-4 border-orange-500">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl rounded-full"></div>
                    <div className="text-orange-500 font-black uppercase tracking-[0.2em] text-[10px] mb-8 flex items-center">
                        <span className="w-2 h-2 bg-orange-500 rounded-full mr-2 animate-pulse"></span> Focus-Sys
                    </div>
                    <ul className="space-y-8">
                        <li className="flex flex-col">
                            <span className="font-bold text-sm uppercase tracking-wider text-white italic">Gère ton système cognitif</span>
                            <span class="text-xs text-gray-400 mt-1">Structure tes idées via le Mind Map pour agir sans friction.</span>
                        </li>
                        <li className="flex flex-col">
                            <span className="font-bold text-sm uppercase tracking-wider text-white italic text-glow-orange">Limite la dispersion</span>
                            <span class="text-xs text-gray-400 mt-1 text-orange-500/80 italic font-medium">Le Focus Engine force le flux optimal (Rule of 3).</span>
                        </li>
                        <li className="flex flex-col">
                            <span className="font-bold text-sm uppercase tracking-wider text-white italic">Mesure la performance</span>
                            <span class="text-xs text-gray-400 mt-1">Analyse basée sur l'efficience réelle, pas le temps de présence.</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24">
        <div className="container mx-auto px-6">
            <div className="card-glass rounded-[2rem] p-12 md:p-24 text-center relative overflow-hidden border border-orange-500/20">
                <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-orange-500/10 blur-[100px] rounded-full pointer-events-none"></div>
                <div className="absolute -top-24 -left-24 w-80 h-80 bg-blue-500/5 blur-[100px] rounded-full pointer-events-none"></div>
                
                <h2 className="text-4xl md:text-7xl font-black uppercase italic mb-10 relative z-10 leading-[0.9]">
                    Prêt à activer ton <br/><span class="text-orange-500 not-italic">Focus Engine ?</span>
                </h2>
                
                <div className="relative z-10 flex flex-col items-center gap-8">
                    <button onClick={onLogin} className="w-full sm:w-auto px-12 py-6 bg-orange-500 hover:bg-orange-400 text-black font-black rounded transition-all transform hover:scale-105 uppercase tracking-[0.2em] text-sm shadow-[0_0_50px_rgba(249,115,22,0.2)]">
                        Join the beta — Maker Pro
                    </button>
                    <p className="text-[10px] text-gray-500 uppercase tracking-[0.4em] font-black opacity-60 flex items-center gap-3">
                        <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                        V1.0 INITIAL RELEASE
                        <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                    </p>
                </div>
            </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-16 border-t border-white/5 bg-[#080B12]">
        <div className="container mx-auto px-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-12">
                <div className="text-center md:text-left">
                    <div className="flex items-center gap-3 mb-6 justify-center md:justify-start">
                        <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center">
                            <span className="text-black font-black text-xs">FS</span>
                        </div>
                        <span className="font-black uppercase tracking-tighter text-2xl italic">Focus<span class="text-orange-500">Sys</span></span>
                    </div>
                    <p className="text-[10px] text-gray-600 uppercase tracking-[0.3em] font-black italic">Performance Engine for High-Output Makers.</p>
                </div>

                <div className="flex flex-col items-center md:items-end gap-6">
                    <div className="flex items-center gap-4 px-5 py-2.5 rounded-full border border-white/5 bg-white/5 shadow-inner">
                        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse-soft shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.25em]">Engine Operational</span>
                    </div>
                    <div className="flex gap-8 text-[10px] font-black text-gray-500 uppercase tracking-widest italic">
                        <a href="#" className="hover:text-orange-500 transition-colors">Manifesto</a>
                        <a href="#" className="hover:text-orange-500 transition-colors">Twitter</a>
                        <a href="#" className="hover:text-orange-500 transition-colors">Terms</a>
                    </div>
                </div>
            </div>
            
            <div className="mt-16 pt-8 border-t border-white/5 text-center">
                <p className="text-[9px] text-gray-700 uppercase tracking-[0.5em] font-black">© 2025 Focus-Sys System Infrastructure. All rights reserved.</p>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
