
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import AuthView from './components/AuthView';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase, getSupabaseConfig, saveManualConfig, clearConfig } from './services/supabaseClient';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [needsConfig, setNeedsConfig] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  // Form states
  const [manualUrl, setManualUrl] = useState('');
  const [manualKey, setManualKey] = useState('');

  useEffect(() => {
    const init = async () => {
      try {
        const config = getSupabaseConfig();
        const hasGemini = !!config.geminiKey && config.geminiKey.length > 5;
        const hasSupabase = !!config.url && config.url.startsWith('https://') && !!config.key && config.key.length > 10;

        if (!hasGemini || !hasSupabase) {
          setNeedsConfig(true);
          setIsInitializing(false);
          return;
        }

        const supabase = getSupabase();
        if (!supabase) {
          setNeedsConfig(true);
          setIsInitializing(false);
          return;
        }

        // Tentative de récupération de la session. C'est ici que "Failed to fetch" peut arriver si l'URL est mauvaise.
        const { data, error: sessionError } = await (supabase.auth as any).getSession();
        
        if (sessionError) throw sessionError;
        
        setSession(data.session);

        const { data: { subscription } } = (supabase.auth as any).onAuthStateChange((_event: any, newSession: any) => {
          setSession(newSession);
        });

        setIsInitializing(false);
        return () => subscription.unsubscribe();
      } catch (e: any) {
        console.error("Initialization error:", e);
        
        // Capture spécifique des erreurs réseau
        if (e.message?.includes('fetch') || e.name === 'TypeError') {
          setInitError("Erreur réseau : L'URL Supabase est probablement incorrecte ou inaccessible.");
        } else {
          setInitError(e.message || "Erreur d'initialisation inconnue.");
        }
        
        setNeedsConfig(true);
        setIsInitializing(false);
      }
    };

    init();
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-2 border-slate-800 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 text-[10px] font-mono tracking-widest uppercase">Initialisation du système...</p>
      </div>
    );
  }

  if (needsConfig) {
    const config = getSupabaseConfig();
    const hasGemini = !!config.geminiKey && config.geminiKey.length > 5;

    return (
      <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-slate-900/50 border border-white/10 rounded-[2rem] p-8 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center border border-primary/30">
              <span className="text-2xl">⚡</span>
            </div>
            <div>
              <h1 className="text-xl font-bold">Focus Setup</h1>
              <p className="text-slate-400 text-xs">Configuration de l'environnement.</p>
            </div>
          </div>

          {initError && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-xs flex items-center gap-3 animate-pulse">
              <span className="text-lg">⚠️</span>
              <p>{initError}</p>
            </div>
          )}

          <div className="space-y-6">
            <div className={`p-4 rounded-2xl border ${hasGemini ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-slate-800 bg-slate-800/30'}`}>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">1. IA (Google Gemini)</span>
                <span className={`text-[9px] px-2 py-0.5 rounded-full ${hasGemini ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
                    {hasGemini ? 'PRÊT' : 'MANQUANT'}
                </span>
              </div>
              {!hasGemini && (
                <button 
                  onClick={async () => {
                    if ((window as any).aistudio?.openSelectKey) {
                      await (window as any).aistudio.openSelectKey();
                      window.location.reload();
                    }
                  }}
                  className="w-full py-2.5 bg-primary hover:bg-primary/80 rounded-xl text-xs font-bold transition-all"
                >
                  SÉLECTIONNER CLÉ API
                </button>
              )}
            </div>

            <div className="p-4 rounded-2xl border border-slate-800 bg-slate-800/30">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-3">2. Base de données (Supabase)</span>
              <div className="space-y-3">
                <input 
                  type="text" 
                  placeholder="URL du projet (https://...)" 
                  className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary"
                  value={manualUrl || config.url}
                  onChange={(e) => setManualUrl(e.target.value)}
                />
                <input 
                  type="password" 
                  placeholder="Clé API anon" 
                  className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary"
                  value={manualKey || config.key}
                  onChange={(e) => setManualKey(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={clearConfig}
                className="flex-1 py-4 bg-slate-800 text-slate-400 font-bold rounded-2xl hover:bg-slate-700 transition-all text-[10px] uppercase tracking-wider"
              >
                Reset
              </button>
              <button 
                onClick={() => {
                  const finalUrl = manualUrl || config.url;
                  const finalKey = manualKey || config.key;
                  if (finalUrl && finalKey) {
                    saveManualConfig(finalUrl, finalKey);
                    window.location.reload();
                  }
                }}
                className="flex-[2] py-4 bg-white text-black font-bold rounded-2xl hover:bg-slate-100 transition-all active:scale-95 shadow-xl text-[10px] uppercase tracking-wider"
              >
                Enregistrer & Tester
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return <AuthView />;
  }

  const handleNavigate = (view: View) => {
    setCurrentView(view);
    setSelectedProjectId(null);
  };

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  };

  const layoutView = currentView === 'PROJECT_DETAIL' ? 'PROJECTS' : currentView;

  return (
    <Layout currentView={layoutView as any} onNavigate={handleNavigate}>
      {currentView === 'TODAY' && <TodayView onSelectProject={handleSelectProject} />}
      {currentView === 'PROJECTS' && <ProjectsView onSelectProject={handleSelectProject} />}
      {currentView === 'PROJECT_DETAIL' && selectedProjectId && (
          <ProjectDetailView projectId={selectedProjectId} onBack={() => handleNavigate('PROJECTS')} />
      )}
      {currentView === 'INBOX' && <InboxView />}
      {currentView === 'MINDMAP' && <MindMapView />}
    </Layout>
  );
};

export default App;
