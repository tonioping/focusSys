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
  
  const [manualUrl, setManualUrl] = useState('');
  const [manualKey, setManualKey] = useState('');

  const verifyConnection = async () => {
    setIsInitializing(true);
    try {
      const supabase = getSupabase();
      
      if (!supabase) {
        setShowConfig(true);
        setIsInitializing(false);
        return;
      }

      // Test de connexion réel avec gestion d'erreur explicite
      const { error, data } = await supabase.from('projects').select('id').limit(1);
      
      if (error) {
        console.error("Connection check error:", error);
        // Si 401, on force la reconfiguration
        if (error.code === '401' || error.message?.toLowerCase().includes('api key') || error.message?.includes('JWT')) {
          resetSupabaseConfig();
          setErrorMsg("Clé API Supabase invalide. Veuillez saisir les bonnes informations.");
          setShowConfig(true);
          setIsInitializing(false);
          return;
        }
        // Pour les autres erreurs (ex: table manquante), on laisse passer car l'auth est valide
      }
      
      setShowConfig(false);
      setErrorMsg(null);
    } catch (e: any) {
      console.error("Verify Connection Exception:", e);
      setShowConfig(true);
      setErrorMsg(e.message || "Erreur de connexion inattendue");
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    verifyConnection();
  }, []);

  const saveManualConfig = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualUrl && manualKey) {
      localStorage.setItem('supabase_url', manualUrl.trim());
      localStorage.setItem('supabase_key', manualKey.trim());
      // On réinitialise l'instance pour qu'elle soit recréée avec les nouvelles clés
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
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        <p className="text-slate-500 font-mono text-xs tracking-widest uppercase">Vérification de la liaison Supabase...</p>
      </div>
    );
  }

  if (showConfig) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-panel p-8 rounded-3xl border border-primary/20 shadow-2xl animate-fade-in">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2 text-center tracking-tight">Clés API Requises</h1>
          
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-[11px] mb-6 text-center">
              {errorMsg}
            </div>
          )}

          <p className="text-slate-400 text-sm mb-6 text-center leading-relaxed">
            Vos clés actuelles sont invalides. Veuillez récupérer vos identifiants dans <b>Project Settings > API</b> sur votre dashboard Supabase.
          </p>
          
          <form onSubmit={saveManualConfig} className="space-y-4">
                Vos clés actuelles sont invalides. Veuillez récupérer vos identifiants dans <b>Project Settings &gt; API</b> sur votre dashboard Supabase.              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 ml-1">Project URL</label>
              <input 
                type="text" 
                placeholder="https://xyz.supabase.co"
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-colors"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1 ml-1">Anon Public Key (anon/public)</label>
              <input 
                type="password" 
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                className="w-full bg-slate-900 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-colors"
                value={manualKey}
                onChange={(e) => setManualKey(e.target.value)}
                required
              />
            </div>
            <button 
              type="submit"
              className="w-full py-3 bg-primary text-white rounded-xl font-bold text-sm hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-primary/20 mt-4"
            >
              Mettre à jour les clés
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
             <button 
                onClick={handleReset}
                className="text-[10px] text-slate-500 hover:text-red-400 transition-colors uppercase font-bold tracking-widest"
             >
               Effacer et recommencer
             </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Layout currentView={currentView === 'PROJECT_DETAIL' ? 'PROJECTS' : (currentView as any)} onNavigate={handleNavigate}>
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
