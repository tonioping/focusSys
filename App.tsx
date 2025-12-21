import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase, resetSupabaseConfig } from './services/supabaseClient';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [showConfig, setShowConfig] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  
  const [manualUrl, setManualUrl] = useState('');
  const [manualKey, setManualKey] = useState('');

  const verifyConnection = async () => {
    setIsInitializing(true);
    setErrorMsg(null);
    
    try {
      const supabase = getSupabase();
      
      if (!supabase) {
        setShowConfig(true);
        setIsInitializing(false);
        return;
      }

      // Test de connexion : on essaie de lire la table projects
      const { data, error } = await supabase.from('projects').select('id').limit(1);
      
      if (error) {
        console.error("Supabase Connection Check Error:", error);
        
        // Erreurs d'authentification réelles (Clés invalides)
        const isAuthError = ['401', 'PGRST301', '403'].includes(error.code) || 
                          error.message?.toLowerCase().includes('api key') || 
                          error.message?.toLowerCase().includes('jwt');

        if (isAuthError) {
          setErrorMsg(`Accès refusé par Supabase : "${error.message}". Vérifiez vos clés dans le dashboard.`);
          setShowConfig(true);
          setIsInitializing(false);
          return;
        }

        // Si l'erreur est "table not found" (PGRST116 ou 404), on laisse passer !
        // L'utilisateur pourra créer les tables ou les données après.
        console.warn("Table access warning, but keys seem valid. Proceeding...");
      }
      
      // Si on arrive ici, c'est que soit ça marche, soit les clés sont OK mais la DB est vide
      setShowConfig(false);
    } catch (e: any) {
      console.error("Unexpected Error during init:", e);
      setErrorMsg(`Erreur système : ${e.message}`);
      setShowConfig(true);
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    verifyConnection();
  }, []);

  const saveManualConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setErrorMsg(null);

    const url = manualUrl.trim();
    const key = manualKey.trim();

    if (url && key) {
      localStorage.setItem('supabase_url', url);
      localStorage.setItem('supabase_key', key);
      // On recharge pour réinitialiser le client avec les nouvelles clés
      window.location.reload();
    }
  };

  const handleReset = () => {
    resetSupabaseConfig();
    window.location.reload();
  };

  const handleNavigate = (view: View) => {
    setCurrentView(view);
    setSelectedProjectId(null);
  };

  const handleSelectProject = (id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  };

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-4 border-slate-800 border-t-primary rounded-full animate-spin"></div>
        <p className="text-slate-500 font-mono text-[10px] tracking-[0.3em] uppercase animate-pulse">Initialisation FocusSys</p>
      </div>
    );
  }

  if (showConfig) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl animate-fade-in relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
              </svg>
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-2 text-center tracking-tight">Liaison Supabase</h1>
            
            {errorMsg ? (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-[11px] mb-6 font-mono leading-relaxed">
                <span className="font-bold block mb-1">DÉTAIL DE L'ERREUR :</span>
                {errorMsg}
              </div>
            ) : (
              <p className="text-slate-400 text-sm mb-6 text-center leading-relaxed">
                Aucune variable d'environnement détectée. Veuillez configurer manuellement vos clés pour démarrer.
              </p>
            )}
            
            <form onSubmit={saveManualConfig} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 ml-1 tracking-widest">Supabase URL</label>
                <input 
                  type="text" 
                  placeholder="https://your-project.supabase.co"
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                  value={manualUrl}
                  onChange={(e) => setManualUrl(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 ml-1 tracking-widest">Anon Key</label>
                <input 
                  type="password" 
                  placeholder="eyJhbGciOiJIUzI1Ni..."
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                  value={manualKey}
                  onChange={(e) => setManualKey(e.target.value)}
                  required
                />
              </div>
              <button 
                type="submit"
                disabled={isTesting}
                className="w-full py-3 bg-white text-slate-950 rounded-xl font-bold text-sm hover:bg-slate-200 active:scale-[0.98] transition-all shadow-xl mt-4"
              >
                {isTesting ? "Connexion..." : "Enregistrer et Entrer"}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/5 flex flex-col gap-3 items-center">
               <button onClick={verifyConnection} className="text-[10px] text-primary hover:underline uppercase font-bold tracking-widest">
                  Réessayer la détection automatique
               </button>
               <button onClick={handleReset} className="text-[10px] text-slate-600 hover:text-red-400 uppercase font-bold tracking-widest transition-colors">
                 Effacer les clés locales
               </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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