import React, { useState, useCallback, useEffect } from 'react';
import Layout from './components/Layout.tsx';
import TodayView from './pages/TodayView.tsx';
import ProjectsView from './pages/ProjectsView.tsx';
import InboxView from './pages/InboxView.tsx';
import ProjectDetailView from './pages/ProjectDetailView.tsx';
import MindMapView from './pages/MindMapView.tsx';
import SetupView from './components/SetupView.tsx';
import AuthView from './components/AuthView.tsx';
import { isConfigured, supabase } from './services/supabaseClient.ts';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isSetup, setIsSetup] = useState<boolean | null>(null);
  const [session, setSession] = useState<any>(null);

  // Vérification initiale et écouteur de session
  useEffect(() => {
    // 1. Vérifier si l'URL Supabase est configurée
    const configured = isConfigured();
    setIsSetup(configured);

    if (configured) {
        // 2. Récupérer la session actuelle
        supabase.auth.getSession().then(({ data: { session } }) => {
          setSession(session);
        });

        // 3. Écouter les changements (login/logout)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          setSession(session);
        });

        return () => subscription.unsubscribe();
    }
  }, []);

  const handleNavigate = useCallback((view: View) => {
    setCurrentView(view);
    setSelectedProjectId(null);
  }, []);

  const handleSelectProject = useCallback((id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  }, []);

  // Chargement initial
  if (isSetup === null) {
      return null; 
  }

  // Étape 1 : Configurer Supabase si besoin
  if (isSetup === false) {
      return <SetupView onConfigured={() => window.location.reload()} />;
  }

  // Étape 2 : Authentification
  if (!session) {
      return <AuthView />;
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
    </Layout>
  );
};

export default App;