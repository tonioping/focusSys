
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
      
      // Vérification : Est-ce que les clés sont vides OU contiennent encore le texte par défaut ?
      if (!config.url || !config.key || config.url.includes("REMPLACER")) {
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

  // ÉCRAN D'ERREUR SYSTÈME (Aide à la configuration)
  if (systemError) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
             <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20">
                <IconAlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">Configuration Manquante</h1>
            <p className="text-slate-400 max-w-md mx-auto mb-8">
                Pour faire fonctionner l'application, vous devez ajouter vos clés Supabase.
            </p>
            <div className="p-6 bg-slate-900 rounded-xl border border-white/10 text-left max-w-lg w-full space-y-4">
                <p className="text-sm text-slate-300">
                    1. Ouvrez le fichier <code className="text-primary bg-primary/10 px-1 rounded">services/supabaseClient.ts</code>
                </p>
                <p className="text-sm text-slate-300">
                    2. Cherchez <code className="text-orange-400">MANUAL_URL</code> et <code className="text-orange-400">MANUAL_KEY</code>
                </p>
                <p className="text-sm text-slate-300">
                    3. Remplacez le texte "REMPLACER_PAR..." par vos vraies clés (Project URL et Anon Key).
                </p>
                <div className="mt-4 pt-4 border-t border-white/5 text-center">
                    <button onClick={() => window.location.reload()} className="bg-white text-black font-bold px-6 py-2 rounded-lg hover:bg-slate-200 transition-colors">
                        J'ai mis les clés, recharger !
                    </button>
                </div>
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
