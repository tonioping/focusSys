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
    try {
      const supabase = getSupabase();
      
      if (!supabase) {
        // Pas de clés trouvées du tout
        setShowConfig(true);
        setIsInitializing(false);
        return;
      }

      // On tente un appel simple. 
      // Si la table n'existe pas, c'est une erreur de schéma, pas d'auth.
      const { error } = await supabase.from('projects').select('id').limit(1);
      
      if (error) {
        // Liste des codes d'erreur Supabase qui indiquent un problème de CLÉ/AUTH
        // 401: Unauthorized, P0001: Raise Exception, etc.
        const authErrorCodes = ['401', 'PGRST301', '403'];
        const isAuthError = authErrorCodes.includes(error.code) || 
                          error.message?.toLowerCase().includes('api key') || 
                          error.message?.toLowerCase().includes('jwt');

        if (isAuthError) {
          setErrorMsg(`Accès refusé (${error.code}) : Vos clés sont peut-être mal copiées ou les politiques RLS bloquent l'accès public.`);
          setShowConfig(true);
          setIsInitializing(false);
          return;
        }
        // Si c'est une autre erreur (ex: table manquante), on laisse passer pour que l'utilisateur 
        // puisse voir les messages d'erreur réels dans les vues.
        console.warn("Supabase check warning (non-fatal):", error);
      }
      
      setShowConfig(false);
      setErrorMsg(null);
    } catch (e: any) {
      console.error("Connection check failed:", e);
      setShowConfig(true);
      setErrorMsg(e.message || "Erreur de connexion inattendue");
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    verifyConnection();
  }, []);

  const saveManualConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsTesting(true);

    const url = manualUrl.trim();
    const key = manualKey.trim();

    if (url && key) {
      try {
        // On teste avant de sauvegarder
        const { createClient } = await import('@supabase/supabase-js');
        const testClient = createClient(url, key);
        const { error } = await testClient.from('projects').select('id').limit(1);
        
        if (error && (error.code === '401' || error.message.includes('JWT'))) {
          throw new Error("Ces clés sont rejetées par Supabase. Vérifiez l'URL et la clé Anon.");
        }

        localStorage.setItem('supabase_url', url);
        localStorage.setItem('supabase_key', key);
        window.location.reload();
      } catch (err: any) {
        setErrorMsg(err.message);
        setIsTesting(false);
      }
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
        <div className="w-12 h-12 border-4 border-slate-800 border-t-violet-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-mono text-xs tracking-widest uppercase">Initialisation FocusSys...</p>
      </div>
    );
  }

  if (showConfig) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-panel p-8 rounded-3xl border border-white border-opacity-10 shadow-2xl animate-fade-in">
          <div className="w-16 h-16 bg-white bg-opacity-5 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2 text-center tracking-tight">Configuration Supabase</h1>
          
          {errorMsg && (
            <div className="bg-red-500 bg-opacity-10 border border-red-500 border-opacity-20 text-red-400 p-3 rounded-xl text-[11px] mb-6 text-center leading-relaxed">
              {errorMsg}
            </div>
          )}

          <p className="text-slate-400 text-sm mb-6 text-center leading-relaxed">
            Entrez vos identifiants pour lier votre base de données. Ces informations sont stockées localement dans votre navigateur.
          </p>
          
          <form onSubmit={saveManualConfig} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 ml-1">URL du Projet</label>
              <input 
                type="text" 
                placeholder="https://xyz.supabase.co"
                className="w-full bg-slate-900 border border-white border-opacity-10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-colors"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 ml-1">Clé Anon Publique</label>
              <input 
                type="password" 
                placeholder="eyJhbGciOiJIUzI1..."
                className="w-full bg-slate-900 border border-white border-opacity-10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-colors"
                value={manualKey}
                onChange={(e) => setManualKey(e.target.value)}
                required
              />
            </div>
            <button 
              type="submit"
              disabled={isTesting}
              className={`w-full py-3 bg-primary text-white rounded-xl font-bold text-sm hover:opacity-90 active:scale-95 transition-all shadow-lg mt-4 flex items-center justify-center gap-2 ${isTesting ? 'opacity-50 cursor-wait' : ''}`}
            >
              {isTesting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Test de connexion...
                </>
              ) : "Valider et Connecter"}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white border-opacity-5 text-center">
             <button 
                onClick={handleReset}
                className="text-[10px] text-slate-500 hover:text-red-400 transition-colors uppercase font-bold tracking-widest"
             >
               Réinitialiser les données locales
             </button>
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