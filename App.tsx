
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import AuthView from './components/AuthView';
import SetupView from './components/SetupView';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase, getSupabaseConfig } from './services/supabaseClient';
import { Session } from '@supabase/supabase-js';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);

  const verifyConnection = async () => {
    try {
      const config = getSupabaseConfig();
      
      // Si la config est vide, on affiche l'écran de Setup manuel
      if (!config.url || !config.key) {
        setNeedsSetup(true);
        setIsInitializing(false);
        return;
      }

      const supabase = getSupabase();
      if (!supabase) {
        setNeedsSetup(true);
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
      setNeedsSetup(true);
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

  // Si pas de clés détectées, on affiche le Setup Form
  if (needsSetup) {
      return <SetupView />;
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
