
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import AuthView from './components/AuthView';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase } from './services/supabaseClient';
import { Session } from '@supabase/supabase-js';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [session, setSession] = useState<Session | null>(null);

  // SÉCURITÉ : Timeout pour ne jamais bloquer l'utilisateur sur le chargement
  useEffect(() => {
    let timer: any;
    if (isInitializing) {
        timer = setTimeout(() => {
            if (isInitializing) {
                console.warn("Timeout de sécurité déclenché");
                setIsInitializing(false);
            }
        }, 3000); // 3 secondes max
    }
    return () => clearTimeout(timer);
  }, [isInitializing]);

  const verifyConnection = async () => {
    try {
      const supabase = getSupabase();
      
      if (!supabase) {
        setIsInitializing(false);
        return;
      }

      // Vérification rapide de la session
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      setSession(currentSession);

      // Écoute des changements de session (connexion/déconnexion)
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
        <p className="text-slate-500 font-mono text-[10px] tracking-[0.3em] uppercase animate-pulse">
            Chargement...
        </p>
      </div>
    );
  }

  // Si pas de session (ou erreur de config), on affiche AuthView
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
