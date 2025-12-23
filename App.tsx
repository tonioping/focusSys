
import React, { useState, useCallback, useEffect } from 'react';
import Layout from './components/Layout.tsx';
import TodayView from './pages/TodayView.tsx';
import ProjectsView from './pages/ProjectsView.tsx';
import InboxView from './pages/InboxView.tsx';
import ProjectDetailView from './pages/ProjectDetailView.tsx';
import MindMapView from './pages/MindMapView.tsx';
import SettingsView from './pages/SettingsView.tsx';
import PersonalTasksView from './pages/PersonalTasksView.tsx';
import AuthView from './components/AuthView.tsx';
import SetupView from './components/SetupView.tsx';
import { supabase, isConfigured } from './services/supabaseClient.ts';
import { DataProvider } from './context/DataContext.tsx';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP' | 'PERSONAL_TASKS' | 'SETTINGS';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const handleNavigate = useCallback((view: View) => {
    setCurrentView(view);
    setSelectedProjectId(null);
  }, []);

  const handleSelectProject = useCallback((id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  }, []);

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
      {currentView === 'PERSONAL_TASKS' && <PersonalTasksView />}
      {currentView === 'INBOX' && <InboxView />}
      {currentView === 'MINDMAP' && <MindMapView />}
      {currentView === 'SETTINGS' && <SettingsView />}
    </Layout>
  );
};

const App: React.FC = () => {
  const [isSetup, setIsSetup] = useState<boolean>(isConfigured());
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  
  // Gestion de l'authentification et de la session
  useEffect(() => {
    if (!isSetup) {
        setAuthLoading(false);
        return;
    }

    supabase.auth.getSession().then(({ data: { session } }: any) => {
      setSession(session);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: string, session: any) => {
      setSession(session);
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [isSetup]);

  if (authLoading) {
      return (
        <div className="h-screen bg-background flex items-center justify-center flex-col gap-4">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest animate-pulse">Initialisation du système...</p>
        </div>
      );
  }

  if (!isSetup) {
      return <SetupView onConfigured={() => setIsSetup(true)} />;
  }

  if (!session) {
      return <AuthView />;
  }

  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
};

export default App;
