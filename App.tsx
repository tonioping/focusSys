
import React, { useState, useCallback, useEffect } from 'react';
import Layout from './components/Layout.tsx';
import TodayView from './pages/TodayView.tsx';
import ProjectsView from './pages/ProjectsView.tsx';
import InboxView from './pages/InboxView.tsx';
import ProjectDetailView from './pages/ProjectDetailView.tsx';
import MindMapView from './pages/MindMapView.tsx';
import SettingsView from './pages/SettingsView.tsx';
import { supabase } from './services/supabaseClient.ts';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP' | 'SETTINGS';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    // Mode Local : On récupère la session simulée immédiatement
    supabase.auth.getSession().then(({ data: { session } }: any) => {
      setSession(session);
    });
  }, []);

  const handleNavigate = useCallback((view: View) => {
    setCurrentView(view);
    setSelectedProjectId(null);
  }, []);

  const handleSelectProject = useCallback((id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  }, []);

  if (!session) {
      return (
        <div className="h-screen bg-slate-950 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
  }

  return (
    <Layout 
      currentView={(currentView === 'PROJECT_DETAIL' ? 'PROJECTS' : currentView) as any} 
      onNavigate={handleNavigate}
    >
      {currentView === 'TODAY' && <TodayView onSelectProject={handleSelectProject} />}
      {currentView === 'PROJECTS' && <ProjectsView onSelectProject={handleSelectProject} />}
      {currentView === 'PROJECT_DETAIL' && selectedProjectId && (
          <ProjectDetailView projectId={selectedProjectId} onBack={() => handleNavigate('PROJECTS')} />
      )}
      {currentView === 'INBOX' && <InboxView />}
      {currentView === 'MINDMAP' && <MindMapView />}
      {currentView === 'SETTINGS' && <SettingsView />}
    </Layout>
  );
};

export default App;
