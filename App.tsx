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

  // Nettoyage de l'URL si on vient d'une redirection Auth (hash avec access_token)
  const clearAuthHash = useCallback(() => {
    if (window.location.hash && window.location.hash.includes('access_token')) {
        // On remplace l'état de l'historique pour enlever le hash sans recharger la page
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
        console.log("🛡️ Hash d'authentification nettoyé");
    }
  }, []);

  // Vérification initiale et écouteur de session
  useEffect(() => {
    const configured = isConfigured();
    setIsSetup(configured);

    if (configured) {
        // 1. Récupérer la session actuelle (le SDK gère le hash automatiquement)
        supabase.auth.getSession().then(({ data: { session } }) => {
          setSession(session);
          if (session) clearAuthHash();
        });

        // 2. Écouter les changements (login/logout)
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          setSession(session);
          if (session) clearAuthHash();
        });

        return () => subscription.unsubscribe();
    }
  }, [clearAuthHash]);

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