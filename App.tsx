
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import Layout from './components/Layout.tsx';
import TodayView from './pages/TodayView.tsx';
import ProjectsView from './pages/ProjectsView.tsx';
import InboxView from './pages/InboxView.tsx';
import ProjectDetailView from './pages/ProjectDetailView.tsx';
import MindMapView from './pages/MindMapView.tsx';
import SettingsView from './pages/SettingsView.tsx';
import PersonalTasksView from './pages/PersonalTasksView.tsx';
import AnalyticsView from './pages/AnalyticsView.tsx';
import LegalView from './pages/LegalView.tsx';
import AuthView from './components/AuthView.tsx';
import SetupView from './components/SetupView.tsx';
import CookieBanner from './components/CookieBanner.tsx';
import { supabase, isConfigured, clearAllAuth } from './services/supabaseClient.ts';
import { DataProvider, useData } from './context/DataContext.tsx';

type View = 'TODAY' | 'PROJECTS' | 'INBOX' | 'PROJECT_DETAIL' | 'MINDMAP' | 'PERSONAL_TASKS' | 'SETTINGS' | 'ANALYTICS' | 'LEGAL';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('TODAY');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const { notify, refreshData } = useData();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('success') === 'true') {
        notify("Paiement réussi ! Votre compte est en cours de mise à jour.", "success");
        refreshData();
        window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, [notify, refreshData]);

  const handleNavigate = useCallback((view: View) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentView(view);
      setSelectedProjectId(null);
      setIsTransitioning(false);
    }, 150);
  }, []);

  const handleSelectProject = useCallback((id: string) => {
    setIsTransitioning(true);
    setTimeout(() => {
        setSelectedProjectId(id);
        setCurrentView('PROJECT_DETAIL');
        setIsTransitioning(false);
    }, 150);
  }, []);

  const viewContent = useMemo(() => {
    switch (currentView) {
        case 'TODAY': return <TodayView onSelectProject={handleSelectProject} onNavigate={handleNavigate} />;
        case 'PROJECTS': return <ProjectsView onSelectProject={handleSelectProject} />;
        case 'PROJECT_DETAIL': return selectedProjectId ? <ProjectDetailView projectId={selectedProjectId} onBack={() => handleNavigate('PROJECTS')} /> : null;
        case 'PERSONAL_TASKS': return <PersonalTasksView />;
        case 'INBOX': return <InboxView />;
        case 'MINDMAP': return <MindMapView />;
        case 'ANALYTICS': return <AnalyticsView />;
        case 'SETTINGS': return <SettingsView onNavigateLegal={() => handleNavigate('LEGAL')} />;
        case 'LEGAL': return <LegalView onBack={() => handleNavigate('SETTINGS')} />;
        default: return <TodayView onSelectProject={handleSelectProject} onNavigate={handleNavigate} />;
    }
  }, [currentView, selectedProjectId, handleSelectProject, handleNavigate]);

  return (
    <Layout 
      currentView={(currentView === 'PROJECT_DETAIL' ? 'PROJECTS' : currentView) as any} 
      onNavigate={handleNavigate}
    >
      <div className={`transition-all duration-300 h-full ${isTransitioning ? 'opacity-0 scale-[0.98]' : 'opacity-100 scale-100'}`}>
        {viewContent}
      </div>
      <CookieBanner />
    </Layout>
  );
};

const App: React.FC = () => {
  const [isSetup, setIsSetup] = useState<boolean>(!!isConfigured());
  const [session, setSession] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  
  useEffect(() => {
    if (!isSetup) {
        setAuthLoading(false);
        return;
    }

    const checkSession = async () => {
        try {
            // 1. On récupère la session
            const { data: { session }, error } = await supabase.auth.getSession();
            if (error) throw error;
            
            // 2. Si pas de session, on s'arrête là (utilisateur déconnecté)
            if (!session) {
                setSession(null);
                setAuthLoading(false);
                return;
            }

            // 3. Si session existe, on vérifie la validité avec getUser (pour éviter les faux positifs du cache)
            const { error: userError } = await supabase.auth.getUser();
            if (userError) throw userError;

            setSession(session);
        } catch (err: any) {
            // Gestion silencieuse de l'absence de session
            if (err.message?.includes('Auth session missing')) {
                setSession(null);
                setAuthLoading(false);
                return;
            }

            console.error("Auth Check Error:", err);
            
            // Détection du crash spécifique de session ID
            const isSessionCorrupt = 
                err.status === 403 || 
                err.status === 401 || 
                err.message?.includes('session_id claim') || 
                err.message?.includes('JWT');

            if (isSessionCorrupt) {
                console.warn("Corrupt session detected. Purging...");
                await clearAllAuth();
                window.location.reload();
            }
        } finally {
            setAuthLoading(false);
        }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event: string, newSession: any) => {
      if (event === 'SIGNED_OUT') {
          setSession(null);
      } else {
          setSession(newSession);
      }
      setAuthLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [isSetup]);

  if (authLoading) return (
    <div className="h-screen bg-background flex items-center justify-center flex-col gap-4">
        <div className="loader"></div>
        <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">Initialisation Focus...</p>
    </div>
  );

  if (!isSetup) return <SetupView onConfigured={() => setIsSetup(true)} />;
  if (!session) return <AuthView />;

  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
};

export default App;
