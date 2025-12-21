
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import AuthView from './components/AuthView';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase, getSupabaseConfig } from './services/supabaseClient';
import { Session } from '@supabase/supabase-js';
import { IconAlertTriangle } from './components/ui/Icons';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [systemError, setSystemError] = useState(false);

  const verifyConnection = async () => {
    try {
      const config = getSupabaseConfig();
      
      // SaaS: Si les variables d'environnement sont absentes, c'est une erreur critique de déploiement
      if (!config.url || !config.key) {
        setSystemError(true);
        setIsInitializing(false);
        return;
      }

      const supabase = getSupabase();
      if (!supabase) {
        setSystemError(true);
        setIsInitializing(false);
        return;
      }

      const { data: { session: currentSession } } = await supabase.auth.getSession();
      setSession(currentSession);

      supabase.auth.onAuthStateChange((_event, session) => {
          setSession(session);
      });
      
    } catch (e) {
      console.error("Auth check failed", e);
      // On ne bloque pas tout sur une erreur réseau temporaire, mais on log
    } finally {
        setIsInitializing(false);
    }
  };

  useEffect(() => {
    verifyConnection();
  }, []);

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
      </div>
    );
  }

  // ÉCRAN D'ERREUR SYSTÈME (Client Facing)
  // S'affiche si l'application est mal configurée (manque les env vars)
  if (systemError) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
             <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
                <IconAlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Service Momentanément Indisponible</h1>
            <p className="text-slate-400 max-w-md mx-auto mb-8">
                Le système Focus rencontre un problème de configuration serveur. Nos équipes ont été notifiées.
            </p>
            <div className="p-4 bg-slate-900 rounded-lg border border-white/5 text-left max-w-sm w-full">
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">Message pour l'administrateur</p>
                <code className="text-xs text-red-300 block font-mono">
                    Erreur: Variables d'environnement Supabase manquantes (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
                </code>
            </div>
        </div>
      );
  }

  if (!session) {
      return <AuthView />;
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
