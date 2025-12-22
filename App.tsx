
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [manualUrl, setManualUrl] = useState('');
  const [manualKey, setManualKey] = useState('');

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const config = getSupabaseConfig();
        const supabase = getSupabase();
        
        // Si pas de config Supabase ou si elle est manifestement incomplète
        if (!supabase) {
          if (mounted) {
            setNeedsConfig(true);
            setIsInitializing(false);
            if (config.url || config.key) {
               setErrorMsg("Les clés Supabase fournies semblent invalides ou mal formatées.");
            }
          }
          return;
        }

        // On vérifie la session
        const { data, error: sessionError } = await (supabase.auth as any).getSession();
        
        if (sessionError) throw sessionError;
        
        if (mounted) {
          setSession(data.session);
          setIsInitializing(false);
        }

        // Écouter les changements d'auth
        const { data: { subscription } } = (supabase.auth as any).onAuthStateChange((_event: any, newSession: any) => {
          if (mounted) setSession(newSession);
        });

        return () => subscription.unsubscribe();
      } catch (e: any) {
        console.error("Init Error:", e);
        if (mounted) {
          setErrorMsg(e.message || "Erreur de connexion à Supabase. Vérifiez vos clés.");
          setNeedsConfig(true);
          setIsInitializing(false);
        }
      }
    };

    init();
    return () => { mounted = false; };
  }, []);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-10">
        <div className="w-10 h-10 border-2 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-mono text-[10px] tracking-widest uppercase">Chargement du noyau...</p>
      </div>
    );
  }

  if (needsConfig) {
    const config = getSupabaseConfig();
    return (
      <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-white/10 rounded-[2.5rem] p-8 shadow-2xl animate-fade-in">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center border border-primary/30 text-2xl">⚡</div>
            <div>
              <h1 className="text-xl font-bold">Focus Config</h1>
              <p className="text-slate-400 text-xs tracking-tight">Paramètres Supabase requis pour démarrer.</p>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-xs font-mono">
              {errorMsg}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1 tracking-widest">Supabase Project URL</label>
              <input 
                type="text" 
                placeholder="https://xyz.supabase.co"
                className="w-full bg-black/50 border border-white/5 rounded-xl px-4 py-3 text-sm focus:border-primary outline-none transition-all placeholder-slate-700"
                value={manualUrl || config.url}
                onChange={(e) => setManualUrl(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 mb-1 ml-1 tracking-widest">Anon API Key</label>
              <input 
                type="password" 
                placeholder="eyJhbGciOiJIUzI1..."
                className="w-full bg-black/50 border border-white/5 rounded-xl px-4 py-3 text-sm focus:border-primary outline-none transition-all placeholder-slate-700"
                value={manualKey || config.key}
                onChange={(e) => setManualKey(e.target.value)}
              />
            </div>

            <div className="pt-4 flex gap-3">
              <button 
                onClick={clearConfig}
                className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold rounded-2xl transition-all text-[10px] uppercase tracking-wider"
              >
                Reset
              </button>
              <button 
                onClick={() => {
                  const url = (manualUrl || config.url).trim();
                  const key = (manualKey || config.key).trim();
                  if (url && key) {
                    saveManualConfig(url, key);
                    window.location.reload();
                  }
                }}
                className="flex-[2] py-4 bg-white text-black font-bold rounded-2xl hover:bg-slate-100 transition-all active:scale-95 shadow-xl text-[10px] uppercase tracking-wider"
              >
                Démarrer le Système
              </button>
            </div>
          </div>
          
          <p className="mt-8 text-[9px] text-slate-600 text-center leading-relaxed">
            Trouvez ces clés dans votre tableau de bord Supabase : <br/>
            Project Settings &gt; API.
          </p>
        </div>
      </div>
    );
  }

  if (!session) return <AuthView />;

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
