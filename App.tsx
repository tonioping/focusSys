import React, { useState, useCallback, useEffect } from 'react';
import Layout from './components/Layout.tsx';
import TodayView from './pages/TodayView.tsx';
import ProjectsView from './pages/ProjectsView.tsx';
import InboxView from './pages/InboxView.tsx';
import ProjectDetailView from './pages/ProjectDetailView.tsx';
import MindMapView from './pages/MindMapView.tsx';
import SetupView from './components/SetupView.tsx';
import { isConfigured } from './services/supabaseClient.ts';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isSetup, setIsSetup] = useState<boolean | null>(null); // Null = loading

  // Vérification initiale
  useEffect(() => {
      // On vérifie la configuration. Si elle existe (env, hardcoded, ou storage), on passe direct.
      const configured = isConfigured();
      setIsSetup(configured);
  }, []);

  const handleNavigate = useCallback((view: View) => {
    setCurrentView(view);
    setSelectedProjectId(null);
  }, []);

  const handleSelectProject = useCallback((id: string) => {
    setSelectedProjectId(id);
    setCurrentView('PROJECT_DETAIL');
  }, []);

  // État de chargement initial (évite le flash de l'écran Setup)
  if (isSetup === null) {
      return null; 
  }

  // Si pas configuré, afficher l'écran de configuration
  if (isSetup === false) {
      return <SetupView onConfigured={() => setIsSetup(true)} />;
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