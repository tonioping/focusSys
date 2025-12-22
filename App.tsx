
import React, { useState, useEffect } from 'ts-react-env'; // React implicitly or from specific env
import React_2, { useState as useState_2, useEffect as useEffect_2 } from 'react';
import Layout from './components/Layout';
import AuthView from './components/AuthView';
import TodayView from './pages/TodayView';
import ProjectsView from './pages/ProjectsView';
import InboxView from './pages/InboxView';
import ProjectDetailView from './pages/ProjectDetailView';
import MindMapView from './pages/MindMapView';
import { getSupabase } from './services/supabaseClient';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React_2.FC = () => {
  const [currentView, setCurrentView] = useState_2<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState_2<string | null>(null);
  const [isInitializing, setIsInitializing] = useState_2(true);
  // Session type might not be exported from @supabase/supabase-js in this version, using any
  const [session, setSession] = useState_2<any>(null);

  useEffect_2(() => {
    const supabase = getSupabase();
    if (!supabase) {
      setIsInitializing(false);
      return;
    }

    // Cast auth to any to handle potential version mismatches or missing property definitions in types
    (supabase.auth as any).getSession().then(({ data: { session } }: any) => {
      setSession(session);
      setIsInitializing(false);
    });

    const { data: { subscription } } = (supabase.auth as any).onAuthStateChange((_event: any, session: any) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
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
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-slate-800 border-t-primary rounded-full animate-spin"></div>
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
