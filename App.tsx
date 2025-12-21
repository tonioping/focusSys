import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase, getSupabaseConfig, resetSupabaseConfig } from './services/supabaseClient';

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

  const maskStr = (str: string) => {
    if (!str || str.length < 10) return str;
    return `${str.substring(0, 6)}...${str.substring(str.length - 4)}`;
  };

  const config = getSupabaseConfig();

  const verifyConnection = async (forceEntry = false) => {
    if (forceEntry) {
      setShowConfig(false);
      return;
    }

    setIsInitializing(true);
    setErrorMsg(null);
    
    try {
      const supabase = getSupabase();
      
      if (!supabase) {
        setShowConfig(true);
        setIsInitializing(false);
        return;
      }

      // Test de lecture simple
      const { error } = await supabase.from('projects').select('id').limit(1);
      
      if (error) {
        console.error("Supabase Connection Check Error:", error);
        
        // On détecte si c'est une erreur fatale de clé
        const isAuthError = ['401', 'PGRST301', '403'].includes(error.code) || 
                          error.message?.toLowerCase().includes('invalid api key') || 
                          error.message?.toLowerCase().includes('jwt');

        if (isAuthError) {
          setErrorMsg(`Supabase rejette la clé : "${error.message}" (Code: ${error.code})`);
          setShowConfig(true);
          setIsInitializing(false);
          return;
        }
      }
      
      // Si on arrive ici, soit c'est OK, soit c'est une erreur mineure (ex: table manquante)
      setShowConfig(false);
    } catch (e: any) {
      setErrorMsg(`Erreur inattendue : ${e.message}`);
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
      // On force le rechargement pour réinstancier le client
      window.location.reload();
    }
  };

  const handleReset = () => {
    if (confirm("Voulez-vous vraiment effacer les clés configurées ?")) {
      resetSupabaseConfig();
      window.location.reload();
    }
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
        <p className="text-slate-500 font-mono text-[10px] tracking-[0.3em] uppercase">Vérification de la connexion...</p>
      </div>
    );
  }

  if (showConfig) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-xl w-full glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl animate-fade-in relative">
          
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                 <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
               </div>
               <h1 className="text-xl font-bold text-white tracking-tight">Configuration Supabase</h1>
            </div>
            <span className="text-[9px] px-2 py-1 bg-white/5 text-slate-500 rounded-full font-mono uppercase tracking-widest">
              Source: {config.source}
            </span>
          </div>

          {/* Diagnostic Panel */}
          <div className="bg-slate-900/50 rounded-2xl p-4 border border-white/5 mb-6">
            <h2 className="text-[10px] font-bold text-slate-500 uppercase mb-3 tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
              Diagnostic des clés actuelles
            </h2>
            <div className="space-y-2 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-500">URL détectée :</span>
                <span className="text-blue-300">{config.url ? maskStr(config.url) : '---'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Clé détectée :</span>
                <span className="text-blue-300">{config.key ? maskStr(config.key) : '---'}</span>
              </div>
            </div>
          </div>
          
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-[11px] mb-6 leading-relaxed flex gap-3">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              <div>
                <p className="font-bold mb-1 uppercase tracking-wider">Erreur de Connexion</p>
                {errorMsg}
              </div>
            </div>
          )}
          
          <form onSubmit={saveManualConfig} className="space-y-4">
            <p className="text-slate-400 text-xs mb-4">
              Si les clés ci-dessus sont incorrectes, saisissez-les manuellement ici pour écraser les paramètres par défaut.
            </p>
            <div className="grid grid-cols-1 gap-4">
              <input 
                type="text" 
                placeholder="Nouvelle URL Supabase"
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                value={manualUrl}
                onChange={(e) => setManualUrl(e.target.value)}
              />
              <input 
                type="password" 
                placeholder="Nouvelle Clé Anon"
                className="w-full bg-slate-900/80 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary transition-all"
                value={manualKey}
                onChange={(e) => setManualKey(e.target.value)}
              />
            </div>
            
            <div className="flex gap-3 pt-2">
              <button 
                type="submit"
                disabled={isTesting}
                className="flex-1 py-3 bg-primary text-white rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all shadow-lg"
              >
                {isTesting ? "Test en cours..." : "Enregistrer et Re-tester"}
              </button>
              
              <button 
                type="button"
                onClick={() => verifyConnection(true)}
                className="px-6 py-3 bg-white/5 text-slate-300 rounded-xl font-bold text-sm hover:bg-white/10 transition-all border border-white/10"
              >
                Forcer l'entrée
              </button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 flex justify-between items-center">
             <button onClick={() => window.location.reload()} className="text-[10px] text-primary hover:underline uppercase font-bold tracking-widest">
                Re-détecter Auto
             </button>
             <button onClick={handleReset} className="text-[10px] text-slate-600 hover:text-red-400 uppercase font-bold tracking-widest transition-colors">
               Réinitialiser tout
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