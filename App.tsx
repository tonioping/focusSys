
import React, { useState, useCallback, useEffect } from 'react';
import Layout from './components/Layout.tsx';
import TodayView from './pages/TodayView.tsx';
import ProjectsView from './pages/ProjectsView.tsx';
import InboxView from './pages/InboxView.tsx';
import ProjectDetailView from './pages/ProjectDetailView.tsx';
import MindMapView from './pages/MindMapView.tsx';
import SettingsView from './pages/SettingsView.tsx';
import AuthView from './components/AuthView.tsx';
import SetupView from './components/SetupView.tsx';
import { supabase, isConfigured } from './services/supabaseClient.ts';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP' | 'SETTINGS';

const App: React.FC = () => {
  const [isSetup, setIsSetup] = useState<boolean>(isConfigured());
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Gestion de l'authentification et de la session
  useEffect(() => {
    // Si pas configuré (pas d'URL/Key), on arrête le chargement pour afficher SetupView
    if (!isSetup) {
        setLoading(false);
        return;
    }

    // Récupération de la session initiale
    supabase.auth.getSession().then(({ data: { session } }: any) => {
      setSession(session);
      setLoading(false);
    });

    // Abonnement aux changements d'état (Login, Logout, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event: string, session: any) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [isSetup]);

  const handleNavigate = useCallback((view: View) => {
    setCurrentView(view);
    setSelectedProjectId(null);
  }, []);

  const handleSelectProject = useCallback((id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  }, []);

  // 1. Écran de chargement
  if (loading) {
      return (
        <div className="h-screen bg-background flex items-center justify-center flex-col gap-4">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest animate-pulse">Chargement du système...</p>
        </div>
      );
  }

  // 2. Écran de configuration (Si URL/Key manquants)
  if (!isSetup) {
      return <SetupView onConfigured={() => setIsSetup(true)} />;
  }

  // 3. Écran d'authentification (Si configuré mais pas de session)
  if (!session) {
      return <AuthView />;
  }

  // 4. Application Principale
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
